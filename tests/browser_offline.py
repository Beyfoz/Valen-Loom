"""Smoke-check the real production server and the installed offline build (no API key).
Prerequisites: npm run build, Python Playwright, Chromium (CHROMIUM_PATH optional).
Run from repo root: python3 tests/browser_offline.py
"""
import json
import os
import signal
import socket
import subprocess
import time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
env = dict(os.environ, PORT=str(port), HOST="127.0.0.1",
           VAELEN_ENABLE_ONLINE="0", GEMINI_API_KEY="", DEV_ART="0")
server = subprocess.Popen(["node", "--import", "tsx", "server.ts"], env=env, start_new_session=True)
try:
    for _ in range(60):
        try:
            with urlopen(base + "/api/capabilities", timeout=1) as response:
                assert json.load(response) == {"online": False, "devArt": False}
            break
        except OSError:
            time.sleep(.15)
    else:
        raise AssertionError("Production server never became ready.")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH"),
            args=["--disable-gpu", "--disable-background-networking", "--disable-dev-shm-usage"],
        )
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        page = ctx.new_page()
        statuses = {}
        page.on("response", lambda res: statuses.update({res.url: res.status}))
        writes = []
        page.on("request", lambda req: writes.append(req.url) if req.method == "POST" else None)
        page.goto(base, wait_until="networkidle")
        page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller")
        assert "Vaelen" in page.title()
        expected = page.locator("h1").first.inner_text()
        assert expected.strip(), "The game menu did not render."
        ctx.set_offline(True)
        page.reload(wait_until="networkidle")
        page.wait_for_function("document.querySelector('#root')?.textContent?.trim().length > 20")
        assert page.locator("h1").first.inner_text() == expected
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.locator('[data-action="start-world"]').click()
        page.wait_for_function(
            "JSON.parse(localStorage.getItem('vaelen_loom_save_vaelen') || '{}').currentSceneId === 'v_prologue_salt_vault'"
        )
        page.reload(wait_until="networkidle")
        page.wait_for_function("document.querySelector('[data-action=start-world]') === null && document.querySelector('#root')?.textContent?.trim().length > 20")
        assert not writes, writes
        browser.close()
        print("PASS standalone production, installed offline build, new game and save/reload on 390×844, zero POST calls")
finally:
    try:
        os.killpg(server.pid, signal.SIGTERM)
    except ProcessLookupError:
        pass
    server.wait()
