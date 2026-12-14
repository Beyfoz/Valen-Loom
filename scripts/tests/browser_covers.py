"""Check actual installed title illustrations and one-click menu navigation.
Usage: CHROMIUM_PATH=/path/to/chromium python3 scripts/tests/browser_covers.py
"""
from argparse import ArgumentParser
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright
from browser_smoke import Playthrough, URL, check

COVERS = {
    "vaelen": "/images/cover_vaelen.webp",
    "vespera": "/images/cover_vespera.webp",
    "astral": "/images/cover_astral.webp",
}
SIZES = ["320x568", "390x844", "568x320", "844x390", "1280x720", "1366x768", "1920x1080", "2560x1440"]

def run(game, release):
    page = game.page
    page.goto(URL)
    width, height = map(int, game.report["viewport"].split("x"))
    compact = width <= 620 or (width <= 960 and height <= 480)
    for world, path in COVERS.items():
        tab = page.locator(f'[data-world-id="{world}"]')
        game.activate(tab)
        page.wait_for_function(
            """({src, width}) => [...document.querySelectorAll('.loom-catalogue-plate img')].some(i =>
                i.complete && !!i.alt && i.naturalWidth >= width && new URL(i.currentSrc).pathname === src)""",
            arg={"src": path.replace("/images/", "/images/previews/") if compact else path,
                 "width": 800 if compact else 1600},
        )
        check(tab.get_attribute('aria-pressed') == 'true', 'the wrong world is highlighted')
        button = game.control('start-world')
        check(button.is_enabled(), f'{world} cannot be started')
        game.snapshot(f'cover-{world}')
        if game.report["viewport"] == "390x844":
            game.activate(page.locator('.loom-masthead').get_by_role('button', name='Галерея'))
            page.wait_for_function(
                """src => [...document.querySelectorAll('.loom-gallery-image img')].some(i =>
                    i.complete && i.naturalWidth >= 1600 && new URL(i.currentSrc).pathname === src)""",
                arg=path,
            )
            page.keyboard.press('Escape')
            page.locator('.loom-gallery').wait_for(state='hidden')
    # Keyboard switches from the third to the second book without launching it.
    page.keyboard.press('ArrowLeft')
    check(page.locator('[data-world-id="vespera"]').get_attribute('aria-pressed') == 'true',
          'left arrow did not select Vespera')
    check(page.locator('.loom-catalogue').is_visible(), 'left arrow started a game')
    if release:
        game.activate(page.locator('.loom-masthead').get_by_role('button', name='Настройки'))
        version = page.locator('[data-game-release]')
        version.wait_for(state='visible')
        check(version.get_attribute('data-game-release') == release, 'the wrong release opened')
        page.keyboard.press('Escape')
        version.wait_for(state='hidden')
    if game.report['viewport'] in ('320x568', '568x320'):
        game.activate(page.locator('[data-world-id="astral"]'))
        game.activate(game.control('start-world'))
        game.scene('astral_prologue_harbor', 'astral')
        change = game.button('Сменить мир')
        if not change.is_visible():
            game.activate(game.button('Дополнительное меню'))
        game.activate(change)
        game.control('start-world').wait_for()
        check('Продолжить' in game.control('start-world').inner_text(), 'the saved world cannot be resumed')
        restart = page.locator('.loom-enter').get_by_role('button', name='Начать заново')
        check(restart.is_visible() and restart.is_enabled(), 'the restart button disappeared with a save')
        # Restore the top after checking the buttons; an intentionally scrollable
        # very short menu is not an overflow bug as long as the controls work.
        game.snapshot('cover-astral-with-save')
        game.activate(game.control('start-world'))
        game.scene('astral_prologue_harbor', 'astral')

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/covers"))
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    parser.add_argument("--sizes", nargs="+", default=SIZES)
    parser.add_argument("--release", help="expected version shown in Settings")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    records = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,
            args=["--disable-gpu", "--disable-background-networking", "--disable-dev-shm-usage"])
        for size in args.sizes:
            game = Playthrough(browser, args, size, reduced=True)
            try:
                run(game, args.release)
            except Exception as error:
                game.error(f"{type(error).__name__}: {error}")
                game.snapshot("cover-failed")
            finally:
                records.append(game.report)
                game.context.close()
                print(size, game.report["errors"] or "OK", flush=True)
        browser.close()
    (args.out / "report.json").write_text(json.dumps(records, ensure_ascii=False, indent=2))
    if any(record["errors"] for record in records):
        raise SystemExit(1)

if __name__ == "__main__":
    main()
