"""Check actual title cards on the lower route and measured positions of workshop clues.

Run after npm run build: python scripts/tests/browser_branches.py
The measured offsets are CSS pixels from the authored percentages of the
uncropped artwork. Inspect screenshots to check the depicted objects too.
"""
import argparse
import json
import os
from pathlib import Path

from browser_smoke import Playthrough, check, sync_playwright


class Route(Playthrough):
    def dismiss_chapter(self):
        heading = self.page.locator('h1:visible').first
        if heading.is_visible():
            self.report.setdefault("titles", []).append(heading.text_content())
            if "Нижний ход" in heading.text_content():
                self.snapshot("night-2")
        super().dismiss_chapter()


def lower(game):
    game.open("astral")
    steps = [
        ("c_harbor_toast_father", "astral_prologue_crew"),
        ("c_crew_choose_kryazh", "astral_deck_scene"),
        ("c_astral_dive_current", "astral_plasma_dive"),
        ("c_plasma_repaired", "astral_spire_approach"),
        ("c_spire_align_mirrors", "astral_spire_aligned"),
        ("c_spire_sail_gates", "astral_gates_leviathan"),
        ("c_gates_audacious_ram", "astral_gates_beyond"),
        ("c_beyond_direct_ascent", "astral_beacon_ascent"),
        ("c_end_beacon_ignite", "astral_ending_beacon"),
    ]
    for choice, destination in steps:
        game.advance()
        game.choose(choice)
        state = game.scene(destination, "astral")
        if destination == "astral_plasma_dive":
            check(state["chapterSnapshots"]["astral_night2"]["sceneId"] == destination, "wrong night 2")
            game.snapshot("lower-route")
    titles = game.report.get("titles", [])
    check("Ночь вторая: Нижний ход" in titles, f"missing chapter card {titles}")
    check("Ночь пятая: Зеркала Селестии" in titles, f"missing fifth night {titles}")
    check("Ночь шестая: Врата Эфира" in titles and "Ночь седьмая: Один огонь" in titles,
          f"missing later cards {titles}")
    check(not any("Ночь третья" in t or "Ночь четвёртая" in t for t in titles), "phantom chapter")
    game.advance(ending=True)
    game.reload(destination, "astral")
    snapshots = game.save("astral")["chapterSnapshots"]
    game.report["snapshots"] = {k: v["sceneId"] for k, v in snapshots.items()}
    check(set(snapshots) == {"astral_night" + n for n in "12567"}, "wrong chapter history")
    check(snapshots["astral_night2"]["sceneId"] == "astral_plasma_dive", "lost alternate entry")


def workshop(game):
    game.open("vespera")
    page = game.page
    game.control("explore").wait_for()
    game.activate(game.control("explore"))
    page.wait_for_function("""() => {
        const image = document.querySelector('.loom-explore-plate > img');
        return image?.src.includes('/scenes/vesp_workshop_scene.webp') &&
               image.complete && image.naturalWidth > 0;
    }""")
    targets = [("vesp_watch_glass", 59.3, 52.2, "clue_moved_watch"),
               ("vesp_safe_key", 24.5, 25, "clue_safe_opened_by_key")]
    game.report["offsetPx"] = {}
    for key, x, y, flag in targets:
        target = page.locator(f'[data-hotspot-id="{key}"]')
        game.activate(target)
        game.snapshot(key)
        check(target.get_attribute("aria-pressed") == "true", f"marker not selected: {key}")
        delta = target.evaluate("""(button, [x, y]) => {
          const image = document.querySelector('.loom-explore-plate > img').getBoundingClientRect();
          const b = button.getBoundingClientRect();
          return [b.x + b.width/2 - image.x - image.width*x/100,
                  b.y + b.height/2 - image.y - image.height*y/100];
        }""", [x, y])
        game.report["offsetPx"][key] = delta
        check(max(map(abs, delta)) < 1, f"wrong position {key}: {delta}")
        game.roll(20)
        game.activate(game.control("inspect"))
        page.wait_for_timeout(240)
        state = game.save("vespera")
        check(state["flags"].get(flag) and state["hotspotsStatus"].get(key) == "found",
              f"missed clue {key}")
    if game.control("close-explorer").is_visible():
        page.keyboard.press("Escape")
    game.reload("vesp_workshop_scene", "vespera")
    check(not game.control("explore").is_visible(), "workshop can be looted twice")

    # Esc must close the nested detail first, not its parent inventory.
    game.activate(game.button("Инвентарь"))
    tube = game.button("Выбрать Тубус Алистера Стерлинга")
    detail = game.button("Закрыть осмотр")
    game.activate(tube)
    detail.wait_for()
    page.wait_for_function("""() => [...document.images].some(i =>
        i.src.includes('/items/item-father-tube.webp') && i.complete && i.naturalWidth > 0)""")
    page.keyboard.press("Escape")
    detail.wait_for(state="hidden")
    check(tube.is_visible(), "first Escape also closed the inventory")
    page.keyboard.press("Escape")
    tube.wait_for(state="hidden")
    game.report["checks"].append("Esc: opened tube detail -> inventory -> workshop")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/branches"))
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    args = parser.parse_args()
    if not (args.dist / "index.html").is_file():
        parser.error("build the app first (npm run build) or specify --dist")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
            args=["--disable-background-networking", "--disable-dev-shm-usage", "--disable-gpu"])
        summary = dict(chromium=browser.version, runs=[])
        for run, size in [(workshop, "844x390"), (workshop, "390x844"),
                          (workshop, "1366x768"), (lower, "1366x768")]:
            game = Route(browser, args, size, reduced=True)
            game.report["case"] = run.__name__ + "-" + size
            try:
                run(game)
            except Exception as exc:
                game.error(f"{type(exc).__name__}: {exc}")
                print(game.page.locator("body").inner_text()[-250:], flush=True)
                game.snapshot(run.__name__ + "-failure")
            finally:
                game.context.close()
                summary["runs"].append(game.report)
                print(game.report["case"], game.report.get("offsetPx", game.report.get("titles")),
                      game.report["errors"] or "OK", flush=True)
                (args.out / "report.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False),
                                                      encoding="utf-8")
        browser.close()
        if any(run["errors"] for run in summary["runs"]):
            raise SystemExit(1)


if __name__ == "__main__":
    main()
