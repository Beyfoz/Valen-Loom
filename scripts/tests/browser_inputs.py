"""Regression: modal input isolation, Codex discovery and item consumption.

Run after npm run build: python scripts/tests/browser_inputs.py
Uses Playthrough from browser_smoke.py, not a game API or prepared saves.
"""
import argparse
import json
import os
import re
from pathlib import Path

from browser_smoke import Playthrough, SIZES, check, sync_playwright


def codex(game, expected, query, result):
    page = game.page
    game.activate(game.button("Кодекс тайн"))
    modal = page.locator('[aria-label="Кодекс мира"]')
    modal.wait_for()
    articles = modal.locator('[id^="codex-item-"]')
    titles = lambda: [s.splitlines()[0] for s in articles.all_inner_texts()]
    check(titles() == expected, f"unexpected Codex articles: {titles()}")
    search = modal.get_by_role("searchbox")
    search.fill(query)
    check(titles() == result, f"incorrect search for {query}: {titles()}")
    search.fill("")
    check(titles() == expected, "search reset lost available articles")
    if len(expected) > 1:
        game.snapshot("codex")
    page.keyboard.press("Escape")
    modal.wait_for(state="hidden")
    game.report["checks"].append(f"Codex: {expected}, query {query} -> {result}")


def use(game, item, action):
    page = game.page
    game.activate(game.button("Инвентарь"))
    game.activate(page.get_by_role("button", name=re.compile("Выбрать .*" + item, re.I)).first)
    game.button("Закрыть осмотр").wait_for()
    game.snapshot("inspect-" + item)
    game.activate(page.get_by_role("button", name=action, exact=True).last)
    page.wait_for_timeout(240)
    page.keyboard.press("Escape")
    game.button("Закрыть осмотр").wait_for(state="hidden")


def count(game, item):
    current = next(i for i in game.save()["inventory"] if i["id"] == item)
    return current.get("charges", current["quantity"])


def verify(game):
    page = game.page
    game.open()
    codex(game, ["Кейлен Вэнс"], "Страж", [])
    game.advance()
    game.choose("c_vault_ask_brother")
    game.scene("v_prologue_crossing")
    check(game.save()["stats"]["sanity"] == 97, "unexpected brother consequence")
    text = page.locator(".loom-prose p").first
    before = text.text_content()
    check(before.strip(), "empty prose before exploration")
    auto = game.button("Автопрокрутка")
    game.activate(auto)
    check(auto.get_attribute("aria-pressed") == "true", "autoplay not enabled")
    game.activate(game.control("explore"))
    page.keyboard.press("Space")
    page.keyboard.press("1")
    # Longer than the current 38 ms/character reading delay, including the minimum.
    delay = max(2200, len(before) * 38) + 850
    page.wait_for_timeout(delay)
    check(text.text_content() == before and game.save()["currentSceneId"] == "v_prologue_crossing",
          "keyboard or autoplay advanced while exploring")
    game.activate(game.control("close-explorer"))
    page.wait_for_function(
        "before => document.querySelector('.loom-prose p')?.textContent !== before",
        arg=before, timeout=delay + 2400)
    game.activate(auto)
    check(auto.get_attribute("aria-pressed") == "false", "autoplay did not stop")
    game.report["checks"].append("exploration blocked Space, 1, autoplay; playback resumed on close")
    codex(game, ["Кейлен Вэнс", "Сера Никс"], "Сера", ["Сера Никс"])
    check({"cx_vance", "cx_sera"}.issubset(game.save()["readCodexEntryIds"]), "Codex read state")
    flask, lamp = "item-salt-distillate", "relic-lantern"
    check(count(game, flask) == 2, "wrong initial flask count")
    use(game, "флакон", "Осушить флакон")
    check(count(game, flask) == 1 and game.save()["stats"]["sanity"] == 100,
          "flask was not spent exactly once with capped healing")
    game.report["checks"].append("flask: 2 -> 1, sanity 97 -> 100")
    game.advance()
    game.choose("c_crossing_recon_citadel")
    game.scene("v_causeway_entrance")
    check(count(game, lamp) == 3, "unexpected lamp charge")
    use(game, "фонарь", "Зажечь приливное пламя")
    check(count(game, lamp) == 3, "ineffective direct action cost a lamp charge")
    game.report["checks"].append("no charge spent at full sanity, despite contextual lamp choice")
    game.reload("v_causeway_entrance")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/inputs"))
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    parser.add_argument("--sizes", nargs="+", default=SIZES[:3], metavar="WIDTHxHEIGHT")
    args = parser.parse_args()
    if not (args.dist / "index.html").is_file():
        parser.error("build the app first (npm run build) or specify --dist")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
                                     args=["--disable-background-networking", "--disable-dev-shm-usage", "--disable-gpu"])
        summary = dict(chromium=browser.version, runs=[])
        for size in args.sizes:
            game = Playthrough(browser, args, size, reduced=True)
            try:
                verify(game)
            except Exception as exc:
                game.error(f"{type(exc).__name__}: {exc}")
                game.snapshot("failure")
            finally:
                game.context.close()
                summary["runs"].append(game.report)
                print(size, game.report["errors"] or "OK", flush=True)
                (args.out / "report.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False),
                                                      encoding="utf-8")
        browser.close()
        if any(run["errors"] for run in summary["runs"]):
            raise SystemExit(1)


if __name__ == "__main__":
    main()
