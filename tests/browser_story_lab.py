"""Reproducible, offline-only dev lab smoke test.
Run from the repo root: python3 tests/browser_story_lab.py
Requires Python Playwright and Chromium (CHROMIUM_PATH optional).
Set LAB_SCREENSHOTS to an output directory for desktop, phone and graph captures.
"""
import json
import os
from pathlib import Path
import socket
import subprocess
import tempfile
import time
from urllib.parse import urlparse
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
env = dict(os.environ, PORT=str(port), HOST="127.0.0.1",
           VAELEN_ENABLE_ONLINE="0", GEMINI_API_KEY="", DEV_ART="0")
server = subprocess.Popen(["node", "--import", "tsx", "server.ts", "--dev"], env=env)
captures = os.environ.get("LAB_SCREENSHOTS")
try:
    for _ in range(90):
        try:
            with urlopen(base + "/api/capabilities", timeout=1) as response:
                assert json.load(response) == {"online": False, "devArt": False}
            break
        except OSError:
            time.sleep(.15)
    else:
        raise AssertionError("Dev server did not start")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH"),
            args=["--disable-gpu", "--disable-background-networking", "--disable-dev-shm-usage"])
        context = browser.new_context(viewport={"width":1440, "height":920}, locale="ru-RU", service_workers="block")
        page = context.new_page()
        page.set_default_timeout(10000)
        console, forbidden, reads = [], [], []
        page.on("pageerror", lambda e: console.append(str(e)))
        page.on("console", lambda m: console.append(m.text[:300]) if m.type == "error" else None)
        page.expose_function("reportAccess", lambda method, key: reads.append((method, key)))
        page.add_init_script("""
          for (const prefix of ["vaelen_loom_save_", "vaelen_loom_before_rollback_"])
            for (const id of ["vaelen","vespera","astral"])
              if (!localStorage.getItem(prefix + id)) localStorage.setItem(prefix + id, "PLAYER-SENTINEL");
          for (const method of ["getItem", "setItem", "removeItem", "clear"]) {
            const original = Storage.prototype[method];
            Storage.prototype[method] = function(...args) {
              window.reportAccess(method, String(args[0]));
              return original.apply(this, args);
            }
          }
        """)
        def intercept(route):
            request = route.request
            url = urlparse(request.url)
            if (url.hostname != "127.0.0.1" or request.method != "GET" or
                    url.path.startswith(("/api/", "/src/store/", "/src/App."))):
                forbidden.append((request.method, url.path))
                route.abort()
            else:
                route.continue_()
        context.route("**/*", intercept)
        def snap(name):
            if captures:
                output = Path(captures)
                output.mkdir(exist_ok=True, parents=True)
                page.evaluate("document.fonts.ready")
                page.screenshot(path=str(output / (name + ".png")))
        def btn(name):
            return page.get_by_role("button", name=name, exact=True)
        def panel(name):
            return page.locator(".lab-center nav").get_by_role("button", name=name, exact=True)
        def inspector(name):
            return page.locator(".lab-inspector nav").get_by_role("button", name=name, exact=True)
        def choose(scene_id):
            page.locator(f'.lab-list [data-scene="{scene_id}"]').click()
        def resolved():
            page.wait_for_function("document.querySelector('.lab-status')?.textContent?.includes('состояний:')", timeout=20000)
            print(page.locator(".lab-status").text_content(), flush=True)
        def active():
            return page.locator(".lab-inspector > code").text_content()
        def width_check(width, height):
            page.set_viewport_size({"width":width, "height":height})
            expect(page.locator(".lab-header")).to_be_visible()
            assert page.locator(".lab-header").bounding_box()["height"] < 125
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert page.locator(".lab-detail").bounding_box()["height"] >= 120
            assert page.get_by_test_id("mode").bounding_box()["height"] < 56
        mode = page.get_by_test_id("mode")
        hp = page.get_by_label("Здоровье", exact=True)
        worlds = page.get_by_label("Мир", exact=True)
        page.goto(base + "/?debug=1")
        resolved()
        expect(page.locator(".lab-art")).to_be_visible()
        page.wait_for_function("document.querySelector('.lab-art')?.naturalWidth > 100")
        assert active() == "v_prologue_salt_vault"
        snap("01-lab-desktop")
        page.keyboard.press("/")
        page.keyboard.type("v_prologue_crossing")
        expect(page.locator(".lab-scroll button")).to_have_count(1)
        choose("v_prologue_crossing")
        assert active() == "v_prologue_salt_vault"
        btn("Сбросить фильтры").click()
        panel("Граф").click()
        assert page.locator(".lab-node").count() >= 40
        btn("Только соседи").click()
        assert 1 < page.locator(".lab-node").count() < 15
        btn("Увеличить").click()
        expect(btn("Масштаб 100 %")).to_contain_text("100%")
        page.locator('.lab-node[data-scene="v_causeway_entrance"]').click()
        expect(page.locator(".lab-heading code")).to_have_text("v_causeway_entrance")
        btn("Уменьшить").click()
        snap("02-lab-graph")
        choose("v_prologue_crossing")
        page.locator(".lab-primary").click()
        assert active() == "v_prologue_crossing"
        expect(mode).to_have_text("Маршрут от начала")
        check = page.locator('[data-choice="c_crossing_row_hard"]')
        check.get_by_role("button", name="Провал · 1", exact=True).click()
        fail = page.locator(".lab-footer > span").text_content()
        btn("Шаг назад").click()
        assert active() == "v_prologue_crossing"
        check.get_by_role("button", name="Успех · 20", exact=True).click()
        assert fail != page.locator(".lab-footer > span").text_content()
        assert active() == "v_causeway_entrance"
        btn("Шаг назад").click()
        btn("Шаг вперёд").click()
        assert active() == "v_causeway_entrance"
        print("Graph, search, preview, legal replay, two d20 outcomes and undo/redo passed.", flush=True)
        choose("v_gate_echo_oyvin")
        page.locator(".lab-primary").click()
        gate = page.locator('[data-choice="c_oyvin_show_seal"]')
        expect(gate.locator(".lab-why")).to_contain_text("read_gate_law")
        btn("К действиям ↓").click()
        page.get_by_label("Тип сцены").select_option("unavailable")
        choose("v_ending_defeat_sanity")
        expect(page.locator(".lab-detail .lab-warn").first).to_contain_text("не опускается ниже")
        btn("Сбросить фильтры").click()
        choose("v_ending_defeat_hp")
        page.locator(".lab-primary").click()
        expect(mode).to_have_text("Маршрут от начала")
        assert active() == "v_ending_defeat_hp"
        expect(hp).to_have_value("0")
        panel("История и слоты").click()
        page.get_by_label("Тестовый слот").select_option("B")
        btn("Записать").click()
        btn("Сброс").click()
        panel("История и слоты").click()
        page.get_by_label("Тестовый слот").select_option("B")
        btn("Загрузить").click()
        assert active() == "v_ending_defeat_hp"
        expect(hp).to_have_value("0")
        btn("Шаг назад").click()
        assert active() != "v_ending_defeat_hp" and int(hp.input_value()) > 0
        btn("Шаг вперёд").click()
        assert active() == "v_ending_defeat_hp"
        btn("Сброс").click()
        print("Flag diagnostics, unreachable defeat bound, HP defeat and lab slot B passed.", flush=True)
        choose("v_throne_prima")
        btn("Напрямую · искусственно").click()
        reactive = page.locator("details").filter(has=page.get_by_text("Условные реплики", exact=False)).last
        reactive.locator(":scope > summary").click()
        expect(reactive.get_by_text("Не выставлен флаг: knows_archive_plan", exact=True)).to_be_visible()
        panel("Граф").click()
        panel("Сцена").click()
        expect(reactive.get_by_text("Не выставлен флаг: knows_archive_plan", exact=True)).to_be_visible()
        inspector("Флаги").click()
        page.get_by_label("knows_archive_plan", exact=True).check()
        expect(reactive.get_by_text("Уже выставлен флаг: knows_archive_plan", exact=True)).to_be_visible()
        print("Reactive-page blockers, flag change and disclosure persistence passed.", flush=True)
        inspector("Герой").click()
        btn("Сброс").click()
        choose("v_prologue_crossing")
        page.locator(".lab-primary").click()
        choose("v_ending_new_sentinel")
        page.get_by_text("Условия финала · служебная подсказка", exact=True).click()
        expect(page.get_by_text("Помоги брату вспомнить себя на мосту", exact=False)).to_be_visible()
        btn("Напрямую · искусственно").click()
        expect(mode).to_have_text("Искусственное состояние")
        assert active() == "v_ending_new_sentinel"
        hp.fill("17")
        hp.press("Enter")
        expect(hp).to_have_value("17")
        inspector("Флаги").click()
        first = page.locator(".lab-check input").first
        old = first.is_checked()
        first.click()
        assert first.is_checked() != old
        inspector("Предметы").click()
        old = first.is_checked()
        first.click()
        assert first.is_checked() != old
        inspector("Задания").click()
        page.locator(".lab-quest select").first.select_option("failed")
        inspector("Кодекс").click()
        assert page.locator(".lab-inspector details").count() >= 1
        inspector("Финалы").click()
        assert page.locator(".lab-ending").count() >= 2
        panel("История и слоты").click()
        btn("Записать").click()
        expect(page.locator(".lab-notice")).to_contain_text("Сохранено в тестовом слоте A")
        with page.expect_download() as download:
            btn("Экспорт JSON").click()
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / "route.json"
            download.value.save_as(target)
            exported = json.loads(target.read_text())
            assert set(exported) == {"format","world","trace"}
            assert set(s["kind"] for s in exported["trace"]) >= {"choice","jump","flag","stat","inventory","quest"}
            btn("Сброс").click()
            assert active() == "v_prologue_salt_vault"
            panel("История и слоты").click()
            btn("Загрузить").click()
            assert active() == "v_ending_new_sentinel"
            upload = page.locator(".lab-upload input")
            upload.set_input_files(dict(name="forged.json", mimeType="application/json", buffer=b'{"worldId":"vaelen"}'))
            expect(page.locator(".lab-notice")).to_contain_text("Нужен экспорт пульта")
            assert active() == "v_ending_new_sentinel"
            btn("Сброс").click()
            panel("История и слоты").click()
            upload.set_input_files(target)
            expect(page.locator(".lab-notice")).to_contain_text("Тестовый сеанс загружен")
            assert active() == "v_ending_new_sentinel"
        page.reload()
        resolved()
        expect(mode).to_have_text("Искусственное состояние")
        expect(hp).to_have_value("17")
        print("Manual edits, slot A, valid/invalid import, JSON download and reload passed.", flush=True)
        page.locator(".lab-primary").click()
        expect(mode).to_have_text("Маршрут от начала")
        inspector("Финалы").click()
        assert page.locator(".lab-ending small").all_text_contents().count("Открыто") == 1
        for world in ("vespera","astral","vaelen"):
            worlds.select_option(world)
            expect(page.locator(".lab")).to_have_attribute("data-world",world)
            resolved()
            if world == "vespera":
                choose("vesp_workshop_scene")
                cut = page.locator(".lab-cut").filter(has_text="латунную стрелку")
                cut.locator("summary").click()
                expect(cut.locator("img")).to_be_visible()
                page.wait_for_function("document.querySelector('.lab-cut img')?.naturalWidth > 100")
                expect(page.locator(".lab-prose")).to_contain_text("Кадр продолжается")
                expect(page.locator(".lab-prose")).to_contain_text("Возврат к общему плану")
                snap("04-lab-gesture")
            if world != "vaelen":
                assert active() != "v_ending_new_sentinel"
                page.get_by_label("Тип сцены").select_option("ending")
                page.locator(".lab-scroll button").filter(has_text=" ш.").first.click()
                page.locator(".lab-primary").click()
                expect(mode).to_have_text("Маршрут от начала")
                inspector("Финалы").click()
                assert "Открыто" in page.locator(".lab-ending small").all_text_contents()
            else:
                assert active() == "v_ending_new_sentinel"
        btn("Сброс").click()
        for size in [(1280,720), (844,390), (640,360), (320,640), (375,812)]:
            width_check(*size)
        btn("Убрать сообщение").click()
        snap("03-lab-mobile")
        btn("Список").click()
        choose("v_prologue_crossing")
        btn("Напрямую · искусственно").click()
        width_check(375,812)
        btn("Состояние").click()
        expect(hp).to_be_visible()
        page.locator(".lab-mobile").get_by_role("button",name="Сцена",exact=True).click()
        panel("Граф").click()
        expect(page.locator(".lab-viewport")).to_be_visible()
        assert not forbidden, forbidden
        assert not console, console[:5]
        player = page.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('vaelen_loom_'))")
        assert len(player)==6 and all(v=="PLAYER-SENTINEL" for _,v in player)
        touched = [entry for entry in reads if entry[1].startswith("vaelen_") or entry[0] == "clear"]
        assert not touched, touched
        assert any(method=="setItem" and key.startswith("vaelen-lab:1:") for method,key in reads)
        print("Three worlds, ending unlocks, layout and player storage isolation passed. No external/API/game store loads.", flush=True)
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
