"""Normal Velen route → earned epilogue → NG+ → gallery in an untouched world.
Use a real Chromium and build, same prerequisites as browser_endings.py.
"""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright
from browser_smoke import Playthrough, check
from browser_endings import ROUTES, BRANCHES, walk

WORLD = "vaelen"
ENDING = "v_ending_return"
PLATE = f"/scenes/{ENDING}.webp"

def gallery(game, wid, expected):
    menu = game.page.locator('.loom-catalogue')
    game.activate(menu.locator(f'[data-world-id="{wid}"]'))
    opener = menu.locator('.loom-masthead').get_by_role('button', name='Галерея')
    game.activate(opener)
    hall = game.page.get_by_role('dialog', name='Галерея иллюстраций')
    count = int(re.search(r'/\s*(\d+)', hall.locator('footer').inner_text()).group(1))
    images = []
    for nth in range(count):
        img = hall.locator('.loom-gallery-image img')
        img.wait_for()
        images.append(img.get_attribute('src'))
        if nth < count - 1:
            game.activate(hall.get_by_role('button', name='Следующая иллюстрация'))
    check(sum(PLATE in img for img in images) == int(expected), f"wrong world or lost/duplicate ending art: {wid}: {images}")
    game.page.keyboard.press("Escape")
    hall.wait_for(state='hidden')
    game.page.wait_for_function("() => document.activeElement?.getAttribute('aria-label') === 'Галерея'")
    return count

def run(game):
    game.open(world=WORLD)
    walk(game, WORLD, ROUTES[WORLD])
    walk(game, WORLD, BRANCHES[WORLD][0])
    game.advance(ending=True)
    state = game.save(WORLD)
    check(state["unlockedEndings"] == [ENDING], "long route did not earn exactly its ending")
    opener = game.button("Новая игра+ (наследие)")
    game.activate(opener)
    dlg = game.page.get_by_role('dialog', name='Новая игра+ · Наследие Реликвий')
    dlg.wait_for()
    game.page.keyboard.press("Escape")
    dlg.wait_for(state='hidden')
    check(game.save(WORLD) == state, "canceling NG+ changed the run")
    game.activate(opener)
    dlg.wait_for()
    selected = dlg.locator('button[aria-pressed=true]')
    check(selected.count() == 1, "there is no selected keepsake")
    choices = dlg.locator('button[aria-pressed]')
    if choices.count() > 1:
        choices.last.focus()
        game.page.keyboard.press("Enter")
        check(choices.last.get_attribute("aria-pressed") == "true", "Enter must choose the focused item")
        check(game.save(WORLD) == state, "Enter on an item started NG+ without confirmation")
    confirm = dlg.get_by_role('button', name='Начать Новый Цикл', exact=False)
    confirm.scroll_into_view_if_needed()
    game.activate(confirm)
    dlg.wait_for(state='hidden')
    fresh = game.scene('v_prologue_salt_vault', WORLD)
    item = fresh.get("newGamePlusRelicId")
    check(bool(item) and any(x["id"] == item for x in fresh["inventory"]), "keepsake missing")
    check(fresh["unlockedEndings"] == [ENDING], "NG+ lost the earned ending")
    game.reload('v_prologue_salt_vault', WORLD)
    check(game.save(WORLD).get("newGamePlusRelicId") == item, "reload lost the keepsake")
    if not game.button('Сменить мир').is_visible():
        game.activate(game.button('Дополнительное меню'))
    game.activate(game.button('Сменить мир'))
    check(gallery(game, WORLD, True) > 1, "gallery lost the earned ending after NG+")
    for other in ['vespera', 'astral']:
        check(gallery(game, other, False) == 1, f"unplayed world leaked art: {other}")
    game.snapshot("after-legacy")
    game.report["checks"].append({"newCycleScene": fresh["currentSceneId"], "keepsake": item,
                                  "earnedEnding": ENDING, "otherWorldsStillLocked": True})

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/legacy"))
    parser.add_argument("--size", default="390x844")
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,
            args=["--disable-gpu", "--disable-background-networking", "--disable-dev-shm-usage"])
        game = Playthrough(browser, args, args.size, reduced=True)
        try:
            run(game)
        except Exception as error:
            game.error(f"{type(error).__name__}: {error}")
            game.snapshot("failed")
        finally:
            (args.out / args.size / "report.json").write_text(json.dumps(game.report, ensure_ascii=False, indent=2))
            browser.close()
        if game.report["errors"]:
            raise SystemExit(game.report["errors"])
        print("PASS actual route, cancel, NG+ with a keepsake, reload and gallery across worlds:", args.size)

if __name__ == "__main__":
    main()
