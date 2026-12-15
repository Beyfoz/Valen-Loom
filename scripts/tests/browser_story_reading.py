"""Read the actual production UI in player order and check the League-badge beat."""
from argparse import ArgumentParser
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_smoke import Playthrough, check

BADGE = "/story-art/vespera-league-badge.webp"
WORKSHOP = "/scenes/vesp_workshop_scene.webp"
WORLDS = {
    "vaelen": [
        ("v_prologue_salt_vault", "c_vault_ask_brother"),
        ("v_prologue_crossing", "c_crossing_talk_rules"),
        ("v_causeway_entrance", None),
    ],
    "vespera": [
        ("vesp_workshop_scene", "c_vesp_inspect_body"),
        ("vesp_corpse_clues", "c_take_whistle_catacombs"),
        ("vesp_catacombs_entry", None),
    ],
    "astral": [
        ("astral_prologue_harbor", "c_harbor_toast_father"),
        ("astral_prologue_crew", "c_crew_choose_tavi"),
        ("astral_deck_scene", None),
    ],
}


def play(game, world, baseline):
    game.open(world)
    page = game.page
    log = []
    touched = False
    for scene, choice in WORLDS[world]:
        game.scene(scene, world)
        frames = []
        visible_button = page.locator("[data-choice-id]:visible")
        for _ in range(32):
            prose = page.locator(".loom-prose [aria-live] > p:visible")
            prose.or_(visible_button.first).first.wait_for()
            if visible_button.count():
                break
            prose.wait_for()
            line = " ".join((prose.text_content() or "").split())
            # The pin must only become visible when the gesture is narrated.
            gesture = ("значок" in line.casefold()
                       and ("ворот" in line.casefold() or "указывает" in line.casefold()))
            if world == "vespera" and scene == "vesp_workshop_scene" and gesture and not touched:
                if not baseline:
                    plate = page.locator(f'.loom-page-art[data-ready=true] > button > img[src="{BADGE}"]')
                    plate.wait_for()
                    page.wait_for_function(
                        "url => [...document.images].some(i => i.getAttribute('src')===url && i.naturalWidth)",
                        arg=BADGE)
                game.snapshot("gesture")
                if not baseline:
                    game.activate(plate)
                    page.locator(".loom-art-viewer[open]").wait_for()
                    game.activate(page.get_by_role("button", name="Вернуться к чтению"))
                    page.locator(".loom-art-viewer[open]").wait_for(state="hidden")
                    game.activate(game.control("explore"))
                    page.wait_for_function(
                        "url => document.querySelector('.loom-explore-plate > img')?.src.includes(url)",
                        arg=WORKSHOP)
                    check(page.locator('[data-hotspot-id="vesp_safe_key"]:visible').count() == 1, "Safe marker missing")
                    game.snapshot("exploration")
                    game.activate(game.control("close-explorer"))
                    plate.wait_for()
                touched = True
            if world == "vespera" and scene == "vesp_workshop_scene" and not touched and not baseline:
                check(BADGE not in game.report["assets"], "Badge requested before the beat")
            if (not baseline and world == "vespera" and scene == "vesp_workshop_scene" and touched
                    and not gesture and "мы из лиги свободных стрелок" not in line.casefold()):
                check(page.locator(".loom-page-art").count() == 0, "Badge outlasted the reveal")
            speaker = page.locator(".loom-speaker:visible")
            frames.append({"line": line, "speaker": speaker.first.inner_text() if speaker.count() else ""})
            game.activate(game.control("advance"))
            page.wait_for_timeout(240)
        else:
            raise AssertionError(f"{scene}: too many pages")
        check(bool(frames), f"{scene}: no player-visible text")
        options = visible_button.all_inner_texts()
        check(bool(options), f"{scene}: no visible choices")
        log.append({"scene": scene, "pages": frames, "options": options})
        if scene == "vesp_workshop_scene":
            check(touched, "Badge gesture not found")

        if choice:
            game.choose(choice)
    return log


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--chromium", required=True)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--baseline", action="store_true")
    parser.add_argument("--badge-only", action="store_true")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
            args=["--disable-dev-shm-usage", "--disable-gpu"])
        cases = ([("vespera", "1366x768"), ("vespera", "390x844"), ("vespera", "844x390")]
                 if args.badge_only else [(w, "1366x768") for w in WORLDS])
        for world, size in cases:
            game = Playthrough(browser, args, size, reduced=True)
            try:
                result = play(game, world, args.baseline)
                check(not game.report["errors"], repr(game.report["errors"]))
                (args.out / f"{world}-{size}.json").write_text(json.dumps(result, ensure_ascii=False, indent=2))
                print(f"{world} {size} OK", flush=True)
            finally:
                game.context.close()
        browser.close()
