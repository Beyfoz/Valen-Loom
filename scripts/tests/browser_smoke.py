"""Vaelen Loom, deterministic end-to-end checks for the built web app.

After npm run build, from the project root (Python 3.10+):
  python -m pip install playwright
  python -m playwright install chromium
  python scripts/tests/browser_smoke.py
  python scripts/tests/browser_smoke.py --sizes 390x844 --chromium /path/to/chrome

Uses fresh browser contexts, the built files from disk, clicks/taps and keys.
No dev panel or engine imports. Origin requests are intercepted by Playwright:
nothing goes out to the network. This tests the UI, not Express or the SW.
"""
import argparse
import json
import os
import re
from mimetypes import guess_type
from pathlib import Path
from time import perf_counter
from urllib.parse import unquote, urlsplit

from playwright.sync_api import TimeoutError as BrowserTimeout, sync_playwright

URL = "http://localhost:4999/"
START = {
    "vaelen": "v_prologue_salt_vault",
    "vespera": "vesp_workshop_scene",
    "astral": "astral_prologue_harbor",
}
SIZES = ["1366x768", "390x844", "844x390", "1280x720", "1920x1080", "2560x1440"]
SLOT = "vaelen_loom_save_"
WRECK = "hotspot-crossing-wreck"
ROW = "c_crossing_row_hard"
ROW_KEY = f"v_prologue_crossing::{ROW}"


def check(ok, message):
    if not ok:
        raise AssertionError(message)


class Playthrough:
    def __init__(self, browser, args, size, reduced, storage_state=None):
        width, height = map(int, size.split("x"))
        self.touch = width < 960
        self.dist = args.dist.resolve()
        self.out = args.out / size
        self.out.mkdir(parents=True, exist_ok=True)
        self.report = dict(viewport=size, touch=self.touch, reducedMotion=reduced,
                           errors=[], warnings=[], assets=[], checks=[], captures=[])
        self.context = browser.new_context(
            viewport=dict(width=width, height=height), locale="ru-RU",
            reduced_motion="reduce" if reduced else "no-preference",
            is_mobile=self.touch, has_touch=self.touch, service_workers="block",
            storage_state=storage_state)
        self.context.route("**/*", self.route)
        self.page = page = self.context.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror", lambda exc: self.error(str(exc)))
        page.on("requestfailed", lambda req: self.error(f"{req.failure}: {urlsplit(req.url).path}"))
        page.on("console", self.console)
        # A supported preference, not a save. Avoid timing each letter of a page.
        page.add_init_script('try {localStorage.setItem("vaelen_typewriter_speed_ms","0")} catch {}')

    def error(self, text):
        self.report["errors"].append(text)

    def console(self, msg):
        if msg.type == "error":
            self.error(msg.text)
        if msg.type == "warning":
            self.report["warnings"].append(msg.text)

    def route(self, route):
        url = urlsplit(route.request.url)
        path = unquote(url.path)
        if route.request.method == "GET" and route.request.url == URL + "api/capabilities":
            self.report["assets"].append(path)
            route.fulfill(json={"online": False, "devArt": False})
            return
        if (route.request.method != "GET" or url.netloc != urlsplit(URL).netloc
                or path.startswith("/api/")):
            self.error(f"unexpected request: {url.hostname}{path}")
            route.abort()
            return
        asset = (self.dist / (path.lstrip("/") or "index.html")).resolve()
        if not asset.is_relative_to(self.dist) or not asset.is_file():
            self.error(f"missing asset: {path}")
            route.fulfill(status=404, body="missing")
            return
        self.report["assets"].append(path)
        route.fulfill(path=asset, content_type=guess_type(asset)[0] or "application/octet-stream")

    def snapshot(self, name):
        page = self.page
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(240)
        metrics = page.evaluate("""() => ({
            w: window.innerWidth, h: window.innerHeight,
            scrollWidth: document.documentElement.scrollWidth,
            broken: [...document.images].filter(i => i.complete && !i.naturalWidth)
                .map(i => i.getAttribute('src')),
            scene: document.querySelector('[data-scene]')?.dataset.scene,
            art: [...document.querySelectorAll('.loom-backdrop img, .loom-catalogue-plate img')]
                .map(i => i.getAttribute('src'))
        })""")
        # Capturing a 1440p backdrop with software compositing can take
        # appreciably longer than the 5 s actionability timeout for buttons.
        page.screenshot(path=self.out / f"{name}.png", timeout=30000)
        self.report["captures"].append(dict(name=name, **metrics))
        if metrics["scrollWidth"] > metrics["w"] + 1 or metrics["broken"]:
            self.error(f"{name}: horizontal overflow or broken image: {metrics}")

    def activate(self, locator):
        if self.touch:
            locator.tap()
        else:
            locator.click()

    def control(self, action):
        return self.page.locator(f'[data-action="{action}"]')

    def button(self, label):
        return self.page.get_by_role("button", name=label, exact=True)

    def save(self, world="vaelen"):
        return self.page.evaluate("k => JSON.parse(localStorage.getItem(k))", SLOT + world)

    def roll(self, value):
        # Only the RNG input is fixed. The game must commit & resolve it itself.
        self.page.evaluate("d => {Math.random = () => (d - 0.5) / 20}", value)

    def dismiss_chapter(self):
        heading = self.page.locator("h1").filter(
            has_text=re.compile(r"Глава|Пролог|Эпилог|Ночь|Финал|Поражение", re.I))
        if heading.first.is_visible():
            if self.touch:
                try:
                    heading.first.tap(timeout=1300)
                except BrowserTimeout:
                    # The game's timer can remove the title while Playwright
                    # is preparing the tap. A still-open title is a failure.
                    if heading.first.is_visible():
                        raise
            else:
                self.page.keyboard.press("Space")
            heading.first.wait_for(state="hidden")

    def scene(self, scene_id, world="vaelen"):
        page = self.page
        page.locator(f'[data-scene="{scene_id}"]').wait_for()
        page.wait_for_function(
            "([key, id]) => JSON.parse(localStorage.getItem(key))?.currentSceneId === id",
            arg=[SLOT + world, scene_id])
        page.wait_for_timeout(170)
        badge = page.get_by_text("Ключевая сцена разблокирована", exact=True)
        if badge.is_visible():
            page.keyboard.press("Escape")
            badge.wait_for(state="hidden")
        self.dismiss_chapter()
        self.report["checks"].append(scene_id)
        return self.save(world)

    def open(self, world="vaelen", show_menu=False):
        start = perf_counter()
        self.page.goto(URL, wait_until="load")
        self.control("start-world").wait_for()
        self.report["menuMs"] = round((perf_counter() - start) * 1000)
        if show_menu:
            check(self.page.locator("[data-world-id]").count() == 3, "missing world")
            self.snapshot("menu")
            for label in ["Сохранения", "Галерея", "Настройки"]:
                self.activate(self.page.locator("nav").get_by_role("button", name=label, exact=True))
                close = self.page.locator('[title="Закрыть"]:visible, [role="dialog"]:visible').first
                close.wait_for()
                self.snapshot(label)
                self.page.keyboard.press("Escape")
                close.wait_for(state="hidden")
            self.report["checks"].append("menu: slots, gallery, settings, Esc")
        for wid in (["vespera", "astral", world] if show_menu else [world]):
            thumb = self.page.locator(f'[data-world-id="{wid}"]')
            self.activate(thumb)
            check(thumb.get_attribute("aria-pressed") == "true", f"world not selected: {wid}")
        self.activate(self.control("start-world"))
        self.control("start-world").wait_for(state="hidden")
        self.scene(START[world], world)

    def advance(self, ending=False):
        destination = (self.button("Выбрать другой мир") if ending
                       else self.page.locator("[data-choice-id]").first)
        for _ in range(32):
            # Closing the inspection panel can briefly unmount both controls
            # while the legitimate list is filtered (e.g. Oyvin's gate law).
            self.control("advance").or_(destination).first.wait_for()
            if destination.is_visible():
                return
            if self.touch:
                self.activate(self.control("advance"))
            else:
                self.page.keyboard.press("Space")
            self.page.wait_for_timeout(230)  # paced input, outside the game's double-press guard
        raise AssertionError("action screen not reached within 32 pages")

    def choose(self, choice, digit=None):
        target = self.page.locator(f'[data-choice-id="{choice}"]')
        target.wait_for()
        check(target.is_enabled(), f"disabled choice: {choice}")
        if digit and not self.touch:
            self.page.keyboard.press(str(digit))
        else:
            self.activate(target)
        self.report["checks"].append(choice)

    def inspect(self, marker, roll, capture=False):
        self.activate(self.control("explore"))
        self.activate(self.page.locator(f'[data-hotspot-id="{marker}"]'))
        if capture:
            self.snapshot("hotspot")
        self.roll(roll)
        self.activate(self.control("inspect"))
        self.page.wait_for_timeout(180)
        status = "found" if roll == 20 else "failed"
        check(self.save()["hotspotsStatus"].get(marker) == status, f"{marker} not {status}")
        if self.control("inspect").is_visible():
            check(self.control("inspect").is_disabled(), f"repeat inspection allowed: {marker}")
        if self.control("close-explorer").is_visible():
            if self.touch:
                self.activate(self.control("close-explorer"))
            else:
                self.page.keyboard.press("Escape")
        self.control("close-explorer").wait_for(state="hidden")
        self.report["checks"].append(f"{marker}: {status}")

    def reload(self, scene, world="vaelen"):
        before = self.save(world)
        self.page.reload(wait_until="load")
        after = self.scene(scene, world)
        for key in ["stats", "flags", "inventory", "hotspotsStatus", "choiceRolls",
                    "companionRelationship", "quests", "history", "unlockedCGs",
                    "readCodexEntryIds", "unlockedEndings"]:
            check(before.get(key) == after.get(key), f"reload changed {key} in {scene}")
        self.report["checks"].append(f"reload {world}: {scene}")

    def rowing(self, retry, roll):
        page = self.page
        modal = page.get_by_role("dialog", name="Проверка характеристики")
        confirm = modal.get_by_role("button", name="Продолжить", exact=True)
        for attempt in (["escape", "reload", "confirm"] if retry else ["confirm"]):
            self.roll(roll if attempt == "escape" or not retry else 21 - roll)
            self.choose(ROW)
            confirm.wait_for()
            check(self.save()["choiceRolls"].get(ROW_KEY) == roll, "roll changed on retry")
            check(modal.get_by_text(str(roll), exact=True).first.is_visible(), "wrong d20 in UI")
            if attempt == "escape":
                self.snapshot("d20")
                page.keyboard.press("Escape")
                modal.wait_for(state="hidden")
            elif attempt == "reload":
                self.reload("v_prologue_crossing")
                self.advance()
            else:
                self.activate(confirm)
        state = self.scene("v_causeway_entrance")
        expect = (95, 97) if roll == 1 else (100, 100)
        check((state["stats"]["health"], state["stats"]["sanity"]) == expect,
              f"row d20={roll} did not yield HP/sanity {expect}: {state['stats']}")
        self.report["checks"].append(f"d20={roll}, retry={retry}, HP/sanity={expect}")

    def vaelen(self, extended):
        self.open(show_menu=extended)
        check(not self.control("explore").is_visible(), "empty exploration on vault")
        self.snapshot("intro")
        self.advance()
        self.snapshot("choices")
        self.choose("c_vault_ask_brother", 1)
        state = self.scene("v_prologue_crossing")
        check(state["flags"].get("asked_about_eirik") and state["stats"]["sanity"] == 97,
              "opening choice did not change flag and sanity")
        self.snapshot("crossing")
        self.inspect(WRECK, 1 if self.touch else 20, capture=True)
        check(bool(self.save()["flags"].get("found_pilgrim_letter")) != self.touch,
              "wrong letter reward")
        check(not self.control("explore").is_visible(), "exhausted exploration still visible")
        self.reload("v_prologue_crossing")
        check(not self.control("explore").is_visible(), "exploration reset after reload")
        self.advance()
        self.rowing(retry=extended, roll=1 if extended else 20)
        if extended:
            self.inspect("hotspot-v1", 20)
            self.inspect("hotspot-v2", 20)
            self.reload("v_causeway_entrance")
            check(not self.control("explore").is_visible(), "causeway can be looted twice")
            for item in ["item-salt-bandage", "relic-ocean-talisman"]:
                count = sum(i["quantity"] for i in self.save()["inventory"] if i["id"] == item)
                check(count == 1, f"expected one {item}, found {count}")
        self.advance()
        self.snapshot("causeway")
        if extended:
            self.choose("c_causeway_shout_oyvin")
            self.scene("v_gate_echo_oyvin")
            self.advance()
            law = self.page.locator('[data-choice-id="c_oyvin_show_seal"]')
            check(not law.is_visible(), "exemption visible before reading the gate law")
            if self.touch:
                self.inspect("hotspot-oyvin-grille", 20)
                self.advance()
                law.wait_for()
            self.snapshot("oyvin")
            self.choose("c_oyvin_show_seal" if self.touch else "c_oyvin_give_apples")
            flag = "gate_opened_key" if self.touch else "mem_apples_given"
        else:
            self.choose("c_causeway_open_seal")
            flag = "gate_opened_key"
        state = self.scene("v_sluice_antechamber")
        check(state["flags"].get(flag), f"missing flag: {flag}")
        check(any(sub["id"] == "sub-causeway" and sub["status"] == "completed"
                  for quest in state["quests"] for sub in quest["subQuests"]),
              "causeway goal left unfinished")
        self.reload("v_sluice_antechamber")
        self.snapshot("sluice")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/browser"))
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"),
                        help="optional system browser executable")
    parser.add_argument("--sizes", nargs="+", default=SIZES, metavar="WIDTHxHEIGHT")
    args = parser.parse_args()
    if not (args.dist / "index.html").is_file():
        parser.error("build the app first (npm run build) or specify --dist")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
                                     args=["--disable-background-networking", "--disable-dev-shm-usage", "--disable-gpu"])
        summary = dict(chromium=browser.version, runs=[])
        for size in args.sizes:
            extended = size in SIZES[:3]
            run = Playthrough(browser, args, size, reduced=size in ("390x844", "1280x720"))
            try:
                run.vaelen(extended)
            except Exception as exc:
                run.error(f"{type(exc).__name__}: {exc}")
                print(run.page.locator("body").inner_text()[-520:], flush=True)
                run.snapshot("failure")
            finally:
                run.context.close()
                summary["runs"].append(run.report)
                print(size, len(run.report["checks"]), "steps", run.report["errors"] or "OK", flush=True)
                (args.out / "report.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False),
                                                      encoding="utf-8")
        browser.close()
        if any(run["errors"] for run in summary["runs"]):
            raise SystemExit(1)


if __name__ == "__main__":
    main()
