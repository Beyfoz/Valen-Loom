"""Replay story milestones and 14 non-defeat endings through the production UI.

Prerequisites: see browser_smoke.py. Python 3.10+; from the project root:
  python scripts/tests/browser_endings.py
  python scripts/tests/browser_endings.py --worlds vaelen --size 390x844
  python scripts/tests/browser_endings.py --defeat
  python scripts/tests/browser_endings.py --zero-hour
  python scripts/tests/browser_endings.py --check-plates

A normal playthrough reaches the final fork in each world. Subsequent branches
start in fresh contexts with a copy of that browser's actual saved slot; the
suite never creates a save, sets flags or jumps through the debug panel.
"""
import argparse
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

from browser_smoke import Playthrough, URL, check

# These fixed witnesses remain intentionally independent of the current validator.
# (choice ID, expected scene ID[, d20]) — the engine must reach each destination.
ROUTES = {
    "vaelen": [
        ("c_vault_ask_brother", "v_prologue_crossing"),
        ("c_crossing_talk_rules", "v_causeway_entrance"),
        ("c_causeway_explore_cloisters", "v_weeping_cloisters"),
        ("c_cloisters_pray", "v_sluice_antechamber"),
        ("c_sluice_to_chapel", "v_salt_chapel"),
        ("c_chapel_to_isolde", "v_chapel_isolde"),
        ("c_isolde_sing_lullaby", "v_scriptorium_entry"),
        ("c_script_deep_vaults", "v_drowned_scriptorium_depths"),
        ("c_depths_to_crypt", "v_forgotten_crypt", 1),
        ("c_crypt_oath_shard", "v_scriptorium_archives"),
        ("c_archives_to_crypt", "v_forgotten_crypt"),
        ("c_crypt_leave_respect", "v_abyssal_chasm"),
        ("c_chasm_call_eirik_name", "v_sentinel_recall"),
        ("c_recall_to_resolution", "v_sentinel_defeated"),
        ("c_defeated_take_shard_name", "v_inner_sanctum_approach"),
        ("c_sanctum_to_prima", "v_throne_prima"),
        ("c_prima_sway", "v_astrolabe_dais", 1),
    ],
    "vespera": [
        ("c_vesp_inspect_body", "vesp_corpse_clues"),
        ("c_take_whistle_catacombs", "vesp_catacombs_entry"),
        ("c_catacomb_stealth", "vesp_steam_valve_puzzle"),
        ("c_valve_synchronized", "vesp_inquisitor_chamber"),
        ("c_boss_combat_shoot", "vesp_inquisitor_combat"),
        ("c_combat_boss_victory", "vesp_cathedral_dais"),
    ],
    "astral": [
        ("c_harbor_toast_father", "astral_prologue_crew"),
        ("c_crew_choose_tavi", "astral_deck_scene"),
        ("c_astral_upper_current", "astral_whale_graveyard"),
        ("c_graveyard_follow_song", "astral_whale_song"),
        ("c_song_sing_until_dawn", "astral_lotus_arrival"),
        ("c_lotus_accept_hospitality", "astral_lotus_feast"),
        ("c_feast_drink_dew", "astral_lotus_dream"),
        ("c_dream_break_vision", "astral_siren_strait"),
        ("c_siren_hold_orion", "astral_admiral_ambush"),
        ("c_ambush_parley", "astral_spire_approach"),
        ("c_spire_align_mirrors", "astral_spire_aligned"),
        ("c_spire_to_selestia_garden", "astral_selestia_garden"),
        ("c_garden_read_all_names", "astral_observatory_truth"),
        ("c_truth_confront_orion", "astral_orion_confession"),
        ("c_confession_forgive", "astral_gates_leviathan"),
        ("c_gates_leviathan_truth", "astral_leviathan_truth"),
        ("c_truth_commune_proceed", "astral_gates_beyond"),
        ("c_beyond_direct_ascent", "astral_beacon_ascent"),
    ],
}
BRANCHES = {
    "vaelen": [
        [("c_dais_consult_king", "v_king_echo"), ("c_king_heard", "v_astrolabe_dais"),
         ("c_dais_true_return", "v_ending_return")],
        [("c_dais_vance_watch", "v_ending_new_sentinel")],
        [("c_ending_ascend", "v_ending_tide_lord")],
        [("c_ending_shatter", "v_ending_dam_break")],
        [("c_ending_seal", "v_ending_seal_ward")],
    ],
    "vespera": [
        [("c_vesp_ending_justice", "vesp_ending_justice")],
        [("c_vesp_ending_architect", "vesp_ending_architect")],
        [("c_vesp_ending_sabotage", "vesp_ending_sabotage")],
    ],
    "astral": [
        [("c_end_return_song", "astral_ending_return")],
        [("c_end_fleet_pact", "astral_ending_fleet")],
        [("c_end_free_sky", "astral_ending_free_sky")],
        [("c_end_beacon_ignite", "astral_ending_beacon")],
        [("c_end_merge_song", "astral_ending_merge")],
        [("c_end_constellations_rebirth", "astral_ending_constellations")],
    ],
}

# A separate fresh run. Returning to the depths is intentional: the second
# trip must keep the original d20 even when the new RNG input is the opposite.
HEALTH_DEFEAT = [
    ("c_vault_ask_brother", "v_prologue_crossing"),
    ("c_crossing_row_hard", "v_causeway_entrance", 20),
    ("c_causeway_stealth", "v_parapet_ambush", 1),
    ("c_parapet_strike", "v_sluice_antechamber"),
    ("c_sluice_coral_mine", "v_coral_catacombs"),
    ("c_coral_to_mine_shaft", "v_salt_mine_shaft", 1),
    ("c_mine_ride_cart", "v_scriptorium_entry"),
    ("c_script_deep_vaults", "v_drowned_scriptorium_depths"),
    ("c_depths_to_crypt", "v_forgotten_crypt", 1),
    ("c_crypt_oath_shard", "v_scriptorium_archives"),
    ("c_archives_to_depths", "v_drowned_scriptorium_depths"),
    ("c_depths_to_crypt", "v_forgotten_crypt", 1),
    ("c_crypt_leave_respect", "v_abyssal_chasm"),
    ("c_approach_sentinel_fight", "v_sentinel_combat"),
    ("c_boss_strike_neck", "v_ending_defeat_hp", 1),
]
DEFEATS = {
    "vaelen": [HEALTH_DEFEAT],
    "vespera": [
        ROUTES["vespera"][:2] + [
            ("c_catacomb_shoot_guards", "vesp_guards_firefight"),
            ("c_vesp_stand_surety", "vesp_steam_valve_puzzle"),
            ("c_valve_brute", "vesp_inquisitor_chamber"),
            ("c_boss_combat_shoot", "vesp_ending_defeat_hp"),
        ],
        ROUTES["vespera"][:2] + [
            ("c_catacomb_overload_pipe", "vesp_steam_valve_puzzle"),
            ("c_vesp_bridge_list", "vesp_inquisitor_chamber", 1),
            ("c_boss_bargain_sacrifice", "vesp_ending_defeat_sanity"),
        ],
    ],
}
ZERO_HOUR = {"vespera": [[("c_vesp_ending_zero_hour", "vesp_ending_sabotage")]]}


def walk(game, world, steps):
    for choice, destination, *die in steps:
        game.advance()
        if choice == "c_crypt_leave_respect":
            check(not game.page.locator('[data-choice-id="c_crypt_take_blade"]').is_visible(),
                  "the blade is available after choosing the oath")
        if die:
            before = game.save(world)
            key = before["currentSceneId"] + "::" + choice
            prior = before.get("choiceRolls", {}).get(key)
            game.roll(21 - die[0] if prior is not None else die[0])
        game.choose(choice)
        if die:
            modal = game.page.get_by_role("dialog", name="Проверка характеристики")
            game.activate(modal.get_by_role("button", name="Продолжить", exact=True))
        state = game.scene(destination, world)
        if die:
            check(state["choiceRolls"].get(key) == die[0], f"wrong committed roll: {key}")
            game.report["checks"].append(f"{key}: d20={die[0]}, prior={prior}, HP={state['stats']['health']}")
        if destination.endswith("_defeat_hp"):
            check(state["stats"]["health"] == 0, "HP defeat without zero HP")
        if destination.endswith("_defeat_sanity"):
            check(state["stats"]["sanity"] == 0, "sanity defeat without zero sanity")
        if destination == "vesp_ending_sabotage":
            alternative = choice == "c_vesp_ending_zero_hour"
            check(bool(state["flags"].get("vesp_zero_hour")) == alternative and
                  bool(state["flags"].get("vesp_emergency_stop")) != alternative,
                  "Vespera's two resolutions are not distinguished")
        if destination == "v_sentinel_defeated":
            check(state["flags"].get("eirik_at_peace") and game.control("explore").is_visible(),
                  "peaceful resolution should unlock the Marshal's badge")


def check_hidden_hall(game):
    page = game.page
    settings = game.button("Настройки")
    if not settings.is_visible():
        game.activate(game.button("Дополнительное меню"))
    game.activate(settings)
    game.activate(game.button("Все концовки"))
    hall = page.get_by_role("dialog", name="Зал Судеб и Концовок:", exact=False)
    close = hall.get_by_role("button", name="Закрыть зал концовок")
    assert close.evaluate("(button) => document.activeElement === button")
    assert hall.locator("p").count() == 1, "An unexplored ending exposed a route hint"
    assert hall.locator("img").count() == 0, "An unexplored ending displayed art"
    page.keyboard.press("Tab")
    region = hall.get_by_role("region", name="Список концовок")
    assert region.evaluate("(panel) => document.activeElement === panel")
    page.keyboard.press("Shift+Tab")
    assert close.evaluate("(button) => document.activeElement === button")
    page.keyboard.press("Escape")
    hall.wait_for(state="hidden")
    all_endings = game.button("Все концовки")
    if all_endings.is_visible():
        page.keyboard.press("Escape")
        all_endings.wait_for(state="hidden")
    game.report["checks"].append("Locked ending hall: no art or hints, keyboard stays in dialog, Esc returns")


def check_earned_hall_plate(game, expected):
    page = game.page
    settings = game.button("Настройки")
    if not settings.is_visible():
        game.activate(game.button("Дополнительное меню"))
    game.activate(settings)
    game.activate(game.button("Все концовки"))
    hall = page.get_by_role("dialog", name="Зал Судеб и Концовок:", exact=False)
    images = hall.locator("img")
    check(images.count() == 1, "The hall must display only the earned plate")
    images.first.scroll_into_view_if_needed()
    page.wait_for_function(
        """([expected]) => {
          const image = document.querySelector('[aria-labelledby=ending-hall-title] img');
          return image?.complete && image.naturalWidth > 0 && new URL(image.src).pathname === expected;
        }""", arg=[expected])
    page.keyboard.press("Escape")
    hall.wait_for(state="hidden")
    game.report["checks"].append({"hallArt": expected})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/endings"))
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    parser.add_argument("--worlds", nargs="+", choices=list(ROUTES))
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--defeat", action="store_true", help="only the separate defeat routes")
    mode.add_argument("--zero-hour", action="store_true", help="Vespera's alternate sabotage resolution")
    parser.add_argument("--size", default="1366x768")
    parser.add_argument("--only", nargs="+", help="limit to exact ending IDs within the selected mode")
    parser.add_argument("--check-plates", action="store_true",
                        help="check ending illustrations only load after the matching ending (worker blocked)")
    args = parser.parse_args()
    branches = DEFEATS if args.defeat else ZERO_HOUR if args.zero_hour else BRANCHES
    worlds = args.worlds or list(branches)
    if not set(worlds).issubset(branches):
        parser.error(f"this mode supports only: {', '.join(branches)}")
    if args.only:
        available = {branch[-1][1] for world in worlds for branch in branches[world]}
        unknown = set(args.only) - available
        if unknown:
            parser.error(f"ending IDs not in selected worlds or mode: {sorted(unknown)}")
    if args.out == Path("test-results/endings"):
        if args.defeat:
            args.out = Path("test-results/defeat")
        if args.zero_hour:
            args.out = Path("test-results/zero-hour")
    if not (args.dist / "index.html").is_file():
        parser.error("build the app first (npm run build) or specify --dist")
    illustrations = {}
    if args.check_plates:
        manifest = args.dist / "scenes" / "manifest.json"
        illustrations = {
            sid: f"/scenes/{sid}.webp"
            for sid in json.loads(manifest.read_text(encoding="utf-8"))["scenes"]
            if "_ending_" in sid
        }
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
                                     args=["--disable-background-networking", "--disable-dev-shm-usage", "--disable-gpu"])
        summary = dict(chromium=browser.version, runs=[])
        for world in worlds:
            checkpoint = None
            for branch in branches[world]:
                ending = branch[-1][1]
                if args.only and ending not in args.only:
                    continue
                game = Playthrough(browser, args, args.size, reduced=True, storage_state=checkpoint)
                game.report.update(world=world, expected=ending, fromCheckpoint=bool(checkpoint))
                try:
                    if checkpoint is None:
                        game.open(world=world)
                        game.snapshot(world + "-intro")
                        if not args.defeat:
                            if args.check_plates:
                                check_hidden_hall(game)
                            walk(game, world, ROUTES[world])
                            checkpoint = game.context.storage_state()
                    else:
                        game.page.goto(URL, wait_until="load")
                        game.scene(ROUTES[world][-1][1], world)
                    if args.check_plates:
                        premature = set(illustrations.values()) & set(game.report["assets"])
                        check(not premature, f"unselected ending plates requested before choice: {sorted(premature)}")
                    walk(game, world, branch)
                    game.advance(ending=True)
                    check(game.save(world)["unlockedEndings"].count(ending) == 1, f"not unlocked: {ending}")
                    if ending in illustrations:
                        game.page.wait_for_function(
                            """(src) => [...document.querySelectorAll('.loom-backdrop img')]
                             .some(img => new URL(img.src).pathname === src && img.complete && img.naturalWidth > 0)""",
                            arg=illustrations[ending],
                        )
                    if args.check_plates:
                        loaded = set(illustrations.values()) & set(game.report["assets"])
                        expected = {illustrations[ending]} if ending in illustrations else set()
                        check(loaded == expected, f"ending art isolation: loaded {sorted(loaded)}, expected {sorted(expected)}")
                        game.report["checks"].append({"endingArt": sorted(loaded), "unselectedPrefetch": False})
                    game.snapshot(ending)
                    if args.check_plates and ending in illustrations:
                        check_earned_hall_plate(game, illustrations[ending])
                    game.reload(ending, world)
                    check(ending in game.save(world)["unlockedEndings"], f"ending lost: {ending}")
                except Exception as exc:
                    game.error(f"{type(exc).__name__}: {exc}")
                    print(game.page.locator("body").inner_text()[-520:], flush=True)
                    game.snapshot(ending + "-failed")
                finally:
                    game.context.close()
                    print(ending, game.report["errors"] or "OK", flush=True)
                    summary["runs"].append(game.report)
                    (args.out / "report.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False),
                                                          encoding="utf-8")
                if checkpoint is None and not args.defeat:
                    break  # underlying common path failed; don't duplicate the same error
        browser.close()
        if any(run["errors"] for run in summary["runs"]):
            raise SystemExit(1)


if __name__ == "__main__":
    main()
