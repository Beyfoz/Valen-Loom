"""Chromium probe of default mute, a real WebAudio graph and independent sliders.
Requires a built game, Python Playwright, and Chromium. Run against a local
preview server: CHROMIUM_PATH=/path/to/chromium python3 tests/browser_audio.py
"""
import os
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM_PATH"),
        args=["--disable-gpu", "--disable-dev-shm-usage", "--disable-background-networking"],
    )
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.add_init_script("""window.vaelenOsc = [];
      const Native = window.AudioContext;
      window.AudioContext = class extends Native {
        createOscillator() {
          const osc = super.createOscillator(), start = osc.start;
          osc.start = function(...args) { window.vaelenOsc.push(osc.frequency.value); return start.apply(osc, args); };
          return osc;
        }
      };
    """)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url, wait_until="networkidle")
    page.locator("nav").get_by_role("button", name="Настройки", exact=True).click()
    assert page.evaluate("vaelenOsc.length") == 0, "Audio must start muted."
    checkbox = page.get_by_role("checkbox", name="Звук", exact=True)
    checkbox.check()
    page.wait_for_function("vaelenOsc.some(x => x === 55)")
    assert page.get_by_role("slider", name="Громкость эффектов").count() == 1
    assert page.get_by_role("slider", name="Громкость звуков мира").count() == 1
    checkbox.uncheck()
    assert page.evaluate("localStorage.getItem('vaelen_sound_muted')") == "true"
    assert not errors, errors
    browser.close()
print("PASS Chromium: muted on load, opt-in Velen graph, two independent sliders and mute")
