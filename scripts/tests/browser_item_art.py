"""Verify an installed painting in a real reader even with the legacy SVG saved."""
from argparse import ArgumentParser
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_smoke import Playthrough, SLOT, check

OLD = 'data:image/svg+xml;utf8,%3Csvg%2F%3E'
ID = 'relic-comet-shard'
ART = '/items/item-comet-shard.webp'

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--dist', type=Path, default=Path('dist'))
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--chromium', default=os.environ.get('CHROMIUM_PATH'))
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,
                                    args=['--disable-gpu', '--disable-background-networking'])
        game = Playthrough(browser, args, '390x844', True)
        try:
            page = game.page
            game.open(world='astral')
            before = game.save('astral')
            original = next(o for o in before['inventory'] if o['id'] == ID)
            check(original['quantity'] == 1, 'initial item is missing')
            page.evaluate("""([k,id,old])=>{
                const save=JSON.parse(localStorage.getItem(k));
                save.inventory.find(i=>i.id===id).illustrationUrl=old;
                localStorage.setItem(k,JSON.stringify(save));
            }""", arg=[SLOT+'astral', ID, OLD])
            game.reload('astral_prologue_harbor', 'astral')
            inventory = page.get_by_role('button', name='Инвентарь', exact=True).first
            if not inventory.is_visible():
                game.activate(game.button('Дополнительное меню'))
            game.activate(inventory)
            page.wait_for_function(
                """src=>[...document.querySelectorAll('img')].some(i=>i.getBoundingClientRect().width>0
                    && new URL(i.currentSrc).pathname===src&&i.complete&&i.naturalWidth===480)""", arg=ART)
            game.snapshot('item-old-save-new-painting')
            after = game.save('astral')
            item = next(o for o in after['inventory'] if o['id'] == ID)
            check(item['quantity'] == original['quantity'], 'unexpected inventory change')
            check(item.get('charges') == original.get('charges'), 'unexpected charges change')
            check(item['illustrationUrl'] == OLD, 'presentation unexpectedly rewrote the save')
            check(not game.report['errors'], str(game.report['errors']))
            print('PASS 390x844: canonical 480px painting overrides legacy saved SVG; item quantity and saved SVG unchanged, no external traffic')
        finally:
            game.context.close()
            browser.close()

if __name__ == '__main__':
    main()
