"""Browser save recovery, stale-tab protection, backtracking and data transfer.

From the project root after npm run build, with Python Playwright/Chromium:
  python scripts/tests/browser_storage.py
Every case runs in a throwaway context, never the player's browser profile.
"""
import argparse
import json
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

from browser_smoke import Playthrough, START, SLOT, URL, check

KEY = SLOT + "vaelen"
VAULT = START["vaelen"]
BOAT = "v_prologue_crossing"
PAUSED = re.compile("Автосохранение приостановлено", re.I)


def fixture(raw):
    return {"cookies": [], "origins": [{"origin": URL.rstrip("/"),
                                       "localStorage": [{"name": KEY, "value": raw}]}]}


def saves(game):
    game.activate(game.button("Сохранения"))
    game.button("Экспорт (.json)").wait_for()


def download(game, button):
    with game.page.expect_download() as pending:
        game.activate(game.button(button))
    return pending.value.path().read_bytes()


def recovery(game, raw):
    page = game.page
    page.goto(URL)
    game.activate(game.control("start-world"))
    game.control("start-world").wait_for(state="hidden")
    page.wait_for_timeout(300)
    game.dismiss_chapter()
    check(page.evaluate("k => localStorage.getItem(k)", KEY) == raw, "unreadable slot overwritten")
    page.get_by_role("button", name=PAUSED).click()
    check(download(game, "Скачать оригинал") == raw.encode(), "download changed original bytes")
    game.activate(game.button("Архивировать и сохранить текущую игру"))
    page.wait_for_function("""raw => Object.keys(localStorage).some(k =>
        k.startsWith('vaelen_loom_recovery_vaelen_') && localStorage[k] === raw)""", arg=raw)
    check(game.save()["currentSceneId"] == VAULT, "replacement slot not saved")
    game.reload(VAULT)
    check(not page.get_by_role("button", name=PAUSED).is_visible(), "autosave still paused")
    game.report["checks"].append("original downloaded unchanged and archived")


def legacy_and_transfer(game, _):
    page = game.page
    page.goto(URL)
    game.scene(VAULT)
    game.advance()
    game.choose("c_vault_ask_brother")
    state = game.scene(BOAT)
    check(state["schemaVersion"] == 3 and state["stats"]["health"] == 69, "legacy progress lost")
    saves(game)
    exported = download(game, "Экспорт (.json)")
    check(json.loads(exported)["currentSceneId"] == BOAT, "wrong export scene")
    page.keyboard.press("Escape")
    game.advance()
    game.choose("c_crossing_talk_rules")
    game.scene("v_causeway_entrance")
    saves(game)
    page.locator('input[type="file"]').set_input_files({
        "name": "progress.json", "mimeType": "application/json", "buffer": exported,
    })
    restored = game.scene(BOAT)
    check(state["flags"] == restored["flags"] and state["stats"] == restored["stats"],
          "import diverged from downloaded data")
    game.reload(BOAT)
    game.report["checks"].append("v2 to v3, download + file import")


def stale_tab(game, _):
    game.open()
    other = game.context.new_page()
    other.set_default_timeout(5000)
    other.on("pageerror", lambda exc: game.error(str(exc)))
    other.on("console", game.console)
    other.goto(URL)
    other.locator(f'[data-scene="{VAULT}"]').wait_for()
    game.advance()
    game.choose("c_vault_ask_brother")
    first = game.scene(BOAT)
    other.bring_to_front()
    # Read the original (older) tab with the real controls, without altering
    # storage or refreshing it. A different first decision must not win.
    for _ in range(24):
        target = other.locator('[data-choice-id="c_vault_trust_silent"]')
        if target.is_visible():
            break
        other.keyboard.press("Space")
        other.wait_for_timeout(240)
    target.click()
    other.locator(f'[data-scene="{BOAT}"]').wait_for()
    other.get_by_role("button", name=PAUSED).click()
    other.get_by_text(re.compile("в другой вкладке", re.I)).first.wait_for()
    check(game.save() == first, "stale tab overwrote the latest progress")
    other.close()
    game.reload(BOAT)
    game.report["checks"].append("two active pages, stale save refused")


def rollback(game, _):
    game.open()
    game.advance()
    game.choose("c_vault_ask_brother")
    game.scene(BOAT)
    game.inspect("hotspot-crossing-wreck", 20)
    game.advance()
    game.rowing(retry=False, roll=1)
    original = game.save()

    def chronicle():
        saves(game)
        game.page.get_by_role("button", name=re.compile("Хроника и возврат", re.I)).click()

    chronicle()
    game.page.get_by_role("button", name=re.compile("Вернуться к началу", re.I)).click()
    game.button("Да, вернуться к главе").click()
    reset = game.scene(VAULT)
    check(reset["choiceRolls"] == original["choiceRolls"], "rollback erased rolls")
    check(not reset["flags"].get("found_pilgrim_letter"), "rollback preserved the reward")
    chronicle()
    game.button("Восстановить").click()
    game.button("Подтвердить").click()
    restored = game.scene("v_causeway_entrance")
    for key in ["stats", "flags", "history", "inventory", "hotspotsStatus", "choiceRolls"]:
        check(original[key] == restored[key], f"slot before rollback lost {key}")
    game.reload("v_causeway_entrance")
    game.report["checks"].append("chapter rollback and restoration of pre-rollback slot")


def unavailable(game, _):
    """Only this disposable browser profile sees the simulated storage denial."""
    page = game.page
    if game.report["case"] == "quota":
        page.add_init_script("""
          const append = Storage.prototype.setItem;
          Storage.prototype.setItem = function(key, value) {
            if (key.startsWith("vaelen_loom_save_")) {
              throw new DOMException("Test quota reached", "QuotaExceededError");
            }
            return append.call(this, key, value);
          };
        """)
    else:
        page.add_init_script("""
          Object.defineProperty(window, "localStorage", {
            configurable: true,
            get() { throw new DOMException("Test storage denial", "SecurityError") }
          });
        """)
    page.goto(URL)
    game.activate(game.control("start-world"))
    page.locator(f'[data-scene="{VAULT}"]').wait_for()
    page.wait_for_timeout(300)
    game.dismiss_chapter()
    game.advance()
    game.choose("c_vault_ask_brother")
    page.locator(f'[data-scene="{BOAT}"]').wait_for()
    page.wait_for_timeout(260)
    game.dismiss_chapter()
    page.get_by_role("button", name=PAUSED).click()
    page.get_by_text("Запись в браузере недоступна.", exact=False).wait_for()
    latest = json.loads(download(game, "Экспорт (.json)"))
    check(latest["currentSceneId"] == BOAT and latest["flags"].get("asked_about_eirik")
          and latest["stats"]["sanity"] == 97, "could not export the in-memory slot")
    game.report["checks"].append("could play and export actual progress without persistent storage")


def backup_denied(game, _):
    game.page.add_init_script("""
      const originalSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key.startsWith("vaelen_loom_before_rollback_")) {
          throw new DOMException("Test cannot write a backup", "QuotaExceededError");
        }
        return originalSet.call(this, key, value);
      };
    """)
    game.open()
    game.advance()
    game.choose("c_vault_ask_brother")
    before = game.scene(BOAT)
    # Clear the ordinary six-second discovery notice. Otherwise the rollback
    # error queues behind an unrelated, intentionally paused Codex card.
    for _ in range(5):
        if not game.page.locator(".loom-toast").is_visible():
            break
        game.page.keyboard.press("Escape")
        game.page.wait_for_timeout(120)
    saves(game)
    game.page.get_by_role("button", name=re.compile("Хроника и возврат", re.I)).click()
    game.page.get_by_role("button", name=re.compile("Вернуться к началу", re.I)).click()
    game.button("Да, вернуться к главе").click()
    game.page.get_by_text(re.compile("не удалось сохранить копию до отката", re.I)).first.wait_for()
    game.snapshot("backup-refused")
    check(before == game.save(), "rollback without a recoverable backup changed the slot")
    game.reload(BOAT)
    game.report["checks"].append("backup denied: rollback refused, original progress retained")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/storage"))
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    parser.add_argument("--unavailable", action="store_true", help="run the storage denial fixtures")
    args = parser.parse_args()
    if not (args.dist / "index.html").is_file():
        parser.error("build the app first (npm run build) or specify --dist")
    cases = [
        ("corrupt", recovery, '{"worldId":"vaelen",'),
        ("future", recovery, json.dumps(dict(currentSceneId=VAULT, schemaVersion=99))),
        ("legacy", legacy_and_transfer, json.dumps(dict(currentSceneId=VAULT, schemaVersion=2,
                                                       worldId="vaelen", stats=dict(health=69)))),
        ("tabs", stale_tab, None),
        ("rollback", rollback, None),
    ]
    if args.unavailable:
        cases = [("quota", unavailable, None), ("blocked", unavailable, None),
                 ("backup-denied", backup_denied, None)]
        if args.out == Path("test-results/storage"):
            args.out = Path("test-results/storage-denied")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
                                     args=["--disable-background-networking", "--disable-dev-shm-usage", "--disable-gpu"])
        summary = dict(chromium=browser.version, runs=[])
        for name, run, raw in cases:
            game = Playthrough(browser, args, "1366x768", reduced=True,
                               storage_state=fixture(raw) if raw else None)
            game.report["case"] = name
            try:
                run(game, raw)
            except Exception as exc:
                game.error(f"{type(exc).__name__}: {exc}")
                print(game.page.locator("body").inner_text()[-440:], flush=True)
                game.snapshot(name + "-failed")
            finally:
                game.context.close()
                print(name, game.report["errors"] or "OK", flush=True)
                summary["runs"].append(game.report)
                (args.out / "report.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False),
                                                      encoding="utf-8")
        browser.close()
        if any(run["errors"] for run in summary["runs"]):
            raise SystemExit(1)


if __name__ == "__main__":
    main()
