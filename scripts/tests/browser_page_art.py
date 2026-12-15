"""Regression cases for the production reader, using real controls and no APIs.
Run after npm run build: python scripts/tests/browser_page_art.py [--chromium PATH]
"""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_smoke import Playthrough, check

BADGE = '/story-art/vespera-league-badge.webp'
WORKSHOP = 'vesp_workshop_scene'


def through(game, first, last):
    for index in range(first, last):
        game.page.locator(f'.loom-frame[data-page=n{index}]').wait_for()
        game.page.wait_for_timeout(225)  # double-click guard
        game.activate(game.control('advance'))
    game.page.locator(f'.loom-frame[data-page=n{last}]').wait_for()


def verify_reader(game, scenario):
    page = game.page
    delayed = []
    attempts = []

    def intercept(route):
        attempts.append(route.request.url)
        if scenario == 'broken':
            route.fulfill(status=200, body=b'not a WebP', content_type='image/webp')
        elif scenario == 'slow':
            delayed.append(route)
        else:
            route.fallback()

    page.route('**' + BADGE, intercept)
    game.open('vespera')
    initial = game.save('vespera')
    through(game, 0, 7)
    check(not attempts and not page.locator('.loom-page-art').count(), 'Premature reveal')
    through(game, 7, 8)
    page.wait_for_timeout(130)
    check(len(attempts) == 1, 'Expected one request at the gesture')
    if scenario == 'normal':
        img = page.locator('.loom-page-art[data-ready=true] > button > img')
        img.wait_for()
        check(not page.locator('.loom-backdrop').is_visible(), 'Visible competing plate')
        game.activate(img)
        page.locator('.loom-art-viewer[open]').wait_for()
        page.keyboard.press('Escape')
        page.locator('.loom-art-viewer[open]').wait_for(state='hidden')
        check(page.locator('.loom-frame').get_attribute('data-page') == 'n8', 'Escape advanced story')
        before = img.element_handle()
        through(game, 8, 9)
        check(img.evaluate('(i,p) => i === p', before), 'Continued beat remounted')
        check(game.save('vespera') == initial, 'Presentation wrote player state')
        check(page.evaluate("!JSON.stringify(localStorage).includes('/story-art/')"), 'Persisted an insert')
        game.reload(WORKSHOP, 'vespera')
        page.locator('.loom-frame[data-page=n0]').wait_for()
        check(not page.locator('.loom-page-art').count(), 'Previous beat leaked on reload')
        check(len(attempts) == 1, 'Reload requested a future insert')
    else:
        page.locator('.loom-backdrop > img[src*="vesp_workshop_scene.webp"]').last.wait_for()
        if scenario == 'broken':
            page.locator('.loom-page-art').wait_for(state='detached')
        through(game, 8, 10)
        if scenario == 'slow':
            check(len(delayed) == 1, 'Expected one pending plate')
            delayed[0].fulfill(path=game.dist / BADGE.lstrip('/'), content_type='image/webp')
            page.wait_for_timeout(180)
        check(not page.locator('.loom-page-art').count(), 'Late frame after cut')
        check(len(attempts) == 1, 'Unexpected retry')
        check(game.save('vespera') == initial, 'Failure changed game state')
        page.locator('.loom-backdrop > img[src*="vesp_workshop_scene.webp"]').last.wait_for()
    check(not game.report['errors'], repr(game.report['errors']))


def verify_cost(game):
    game.open('vaelen')
    game.advance()
    btn = game.page.locator('[data-choice-id=c_vault_ask_brother]')
    price = btn.locator('[data-cost=sanity]')
    check(price.is_visible() and price.inner_text() == '−3 рассудка', 'Unclear sanity price')
    check(btn.evaluate('b => b.scrollWidth <= b.clientWidth + 1'), 'Overflow at choice price')
    game.snapshot('choice-price')
    before = game.save()['stats']['sanity']
    game.activate(btn)
    after = game.scene('v_prologue_crossing')['stats']['sanity']
    check(after == before - 3, 'Visible cost and player state differ')
    check(not game.report['errors'], repr(game.report['errors']))


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--chromium')
    parser.add_argument('--dist', type=Path, default=Path('dist'))
    parser.add_argument('--out', type=Path, default=Path('test-results/page-art'))
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,
                                    args=['--disable-gpu', '--disable-dev-shm-usage'])
        for scenario in ['normal', 'broken', 'slow']:
            game = Playthrough(browser, args, '1366x768', reduced=True)
            try:
                verify_reader(game, scenario)
                print(f'PASS reader: {scenario}', flush=True)
            finally:
                game.context.close()
        for size in ['320x568', '390x844', '844x390', '1366x768']:
            game = Playthrough(browser, args, size, reduced=True)
            try:
                verify_cost(game)
                print(f'PASS price and effect: {size}', flush=True)
            finally:
                game.context.close()
        browser.close()
