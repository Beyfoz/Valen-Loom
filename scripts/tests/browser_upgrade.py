"""Install an old offline build, update to dist on the same origin and verify the save.
Usage: CHROMIUM_PATH=/path/to/chromium python3 scripts/tests/browser_upgrade.py /path/to/old-windows-bat.zip
"""
from argparse import ArgumentParser
import os
from pathlib import Path
import re
from time import monotonic
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright
from browser_art import serve

parser = ArgumentParser(description=__doc__)
parser.add_argument("old_zip", type=Path)
parser.add_argument("--dist", type=Path, default=Path("dist"))
parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
args = parser.parse_args()
new = args.dist.resolve()
key = "vaelen_loom_save_vaelen"
worker_revision = re.compile(r'^const CACHE = CACHE_PREFIX \+ "([0-9a-f]+)";$', re.M)

def revision(sw):
    return worker_revision.search(sw.read_text()).group(1)

def wait_async(page, expression, *, variant=None, timeout=30):
    end = monotonic() + timeout
    while monotonic() < end:
        if page.evaluate(expression, variant):
            return
        page.wait_for_timeout(100)
    raise AssertionError(f"Browser condition never passed: {expression}")

with TemporaryDirectory(prefix="vaelen-upgrade-") as work, ZipFile(args.old_zip) as previous:
    temp = Path(work)
    old = temp / "dist"
    for entry in previous.namelist():
        if not entry.startswith("dist/"):
            continue
        path = (temp / entry).resolve()
        if path.is_file() or entry.endswith("/") or not path.is_relative_to(old):
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(previous.read(entry))
    old_rev, new_rev = revision(old / "sw.js"), revision(new / "sw.js")
    assert old_rev != new_rev, "Use an actual previous build"
    live = temp / "live"
    live.symlink_to(old, target_is_directory=True)
    with serve(live) as (origin, _, writes, _), sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,
            args=["--disable-gpu", "--disable-background-networking", "--disable-dev-shm-usage"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        page = ctx.new_page()
        page.goto(origin)
        page.wait_for_function("navigator.serviceWorker.controller")
        page.locator('[data-action="start-world"]').click()
        page.wait_for_function("key => JSON.parse(localStorage.getItem(key) || '{}').currentSceneId === 'v_prologue_salt_vault'", arg=key)
        saved = page.evaluate("key => localStorage.getItem(key)", key)
        assert page.evaluate("rev => caches.has('vaelen-offline-' + rev)", old_rev)
        next_path = temp / "new"
        next_path.symlink_to(new, target_is_directory=True)
        next_path.replace(live)
        # Explicitly ask for the browser's normal update check to remove timing jitter.
        # The installed next worker must wait while a tab uses the old shell.
        page.evaluate("async () => { const r = await navigator.serviceWorker.ready; await r.update(); }")
        wait_async(page, "async () => Boolean((await navigator.serviceWorker.ready).waiting)")
        assert page.evaluate("rev => caches.has('vaelen-offline-' + rev)", new_rev), (new_rev, page.evaluate("() => caches.keys()"))
        page.close()
        page = ctx.new_page()
        page.goto(origin)
        wait_async(page, "async rev => !(await caches.has('vaelen-offline-' + rev))", variant=old_rev)
        ctx.set_offline(True)
        page.reload(wait_until="networkidle")
        page.wait_for_function("document.querySelector('[data-scene=v_prologue_salt_vault]')")
        assert page.evaluate("key => localStorage.getItem(key)", key) == saved
        assert page.evaluate("rev => caches.has('vaelen-offline-' + rev)", new_rev), (new_rev, page.evaluate("() => caches.keys()"))
        assert not writes, writes
        browser.close()
        print(f"PASS upgrade {old_rev} -> {new_rev}, stage before activation, same slot with no Wi-Fi or backend")
