"""Browser/infrastructure smoke test for the two local launch modes.
Linux CI: build the portable Go launcher for the host, then run
  CHROMIUM_PATH=/path/to/chromium python3 tests/launcher_smoke.py /path/to/launcher
This exercises the Python server and the shared Go server, not Windows UI/shell.
"""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import signal
import socket
import subprocess
import sys
import time
from urllib.request import Request, urlopen
from playwright.sync_api import sync_playwright

def stop(process, address):
    process.send_signal(signal.SIGINT)
    assert process.wait(timeout=10) == 0
    try:
        urlopen(address, timeout=1)
    except OSError:
        return
    raise AssertionError("Server still serves requests after shutdown")

def start(command, address):
    process = subprocess.Popen(command)
    for _ in range(60):
        try:
            with urlopen(address + "api/capabilities", timeout=1) as r:
                assert json.load(r) == {"online": False, "devArt": False}
            return process
        except OSError:
            time.sleep(.15)
    process.kill()
    raise AssertionError("Launcher did not start")

with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = str(sock.getsockname()[1])
address = f"http://127.0.0.1:{port}/"
launcher = str(Path(sys.argv[1]).resolve())

def current_worker(address):
    # A previous archive can have a newer disk timestamp after extraction.
    # A missing future date must not cause a stale game shell to survive update.
    request = Request(address + "sw.js", headers={"If-Modified-Since": "Fri, 01 Jan 2100 00:00:00 GMT"})
    with urlopen(request, timeout=1) as response:
        assert response.status == 200 and response.headers["Cache-Control"] == "no-store"
        return response.read()

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM_PATH"),
        args=["--disable-gpu", "--disable-background-networking", "--disable-dev-shm-usage"],
    )
    context = browser.new_context(service_workers="block", accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    server = start([sys.executable, "scripts/preview_build.py", "--port", port], address)
    try:
        with urlopen(address + "__vaelen_preview", timeout=1) as marker_response:
            marker = marker_response.read()
        worker = current_worker(address)
        assert marker.startswith(b"vaelen-loom-offline-v2:") and len(marker.split(b":")[1]) == 64
        existing = subprocess.run(
            [sys.executable, "scripts/preview_build.py", "--port", port],
            timeout=10, capture_output=True, text=True,
        )
        assert existing.returncode == 0 and "already running" in existing.stdout, existing
        with TemporaryDirectory() as old:
            old = Path(old)
            (old / "index.html").write_text("another release")
            (old / "sw.js").write_text("// another release")
            mismatch = subprocess.run(
                [sys.executable, "scripts/preview_build.py", "--port", port, "--dist", str(old)],
                timeout=10, capture_output=True, text=True,
            )
            assert mismatch.returncode != 0 and "previous version" in mismatch.stderr, mismatch
        page.goto(address, wait_until="networkidle")
        page.locator('[data-action="start-world"]').click()
        page.wait_for_function(
            "JSON.parse(localStorage.getItem('vaelen_loom_save_vaelen') || '{}').currentSceneId === 'v_prologue_salt_vault'"
        )
        saved = page.evaluate("localStorage.getItem('vaelen_loom_save_vaelen')")
        assert saved
    finally:
        stop(server, address)

    server = start([launcher, "-headless", "-port", port], address)
    try:
        with urlopen(address + "__vaelen_preview", timeout=1) as marker_response:
            assert marker_response.read() == marker, "Both launchers must embed the exact same build"
        assert current_worker(address) == worker, "The service worker must update and match the current build"
        page.reload(wait_until="networkidle")
        page.wait_for_function(
            "document.querySelector('[data-action=start-world]') === null && document.querySelector('#root')?.textContent?.trim().length > 20"
        )
        assert page.evaluate("localStorage.getItem('vaelen_loom_save_vaelen')") == saved
        assert not errors, errors
    finally:
        stop(server, address)
    browser.close()

print("PASS Python and embedded Go start/stop, exact build identity, reject a second revision on occupied port, preserve save across launchers")
