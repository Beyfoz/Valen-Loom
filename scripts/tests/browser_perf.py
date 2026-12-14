"""Measure cold opening and first scene on two simulated network/CPU profiles."""

from argparse import ArgumentParser
import json
import os
from pathlib import Path
from time import perf_counter
from playwright.sync_api import sync_playwright
from browser_art import serve

PROFILES = {
    "loopback": (1366, 768, 0, -1, -1, 1),
    "mobile-slow": (390, 844, 150, 200_000, 88_000, 4),
}


def time_point(origin):
    return round((perf_counter() - origin) * 1000)


def run(browser, url, profile, world, repetition):
    w, h, latency, down, up, slowdown = PROFILES[profile]
    context = browser.new_context(viewport={"width": w, "height": h}, service_workers="block",
                                  device_scale_factor=1, reduced_motion="reduce")
    try:
        page = context.new_page()
        page.set_default_timeout(30_000)
        session = context.new_cdp_session(page)
        session.send("Network.enable")
        session.send("Network.setCacheDisabled", {"cacheDisabled": True})
        if latency:
            session.send("Network.emulateNetworkConditions", {
                "offline": False, "latency": latency, "downloadThroughput": down,
                "uploadThroughput": up, "connectionType": "cellular3g",
            })
            session.send("Emulation.setCPUThrottlingRate", {"rate": slowdown})
        session.send("Performance.enable")
        entered = perf_counter()
        page.goto(url, wait_until="domcontentloaded")
        page.locator(".loom-catalogue").wait_for()
        catalogue_ms = time_point(entered)
        page.locator(f'[data-world-id="{world}"]').click()
        selection_ms = time_point(entered)
        page.wait_for_function(
            """world => [...document.querySelectorAll('.loom-catalogue-plate img')].some(i =>
                i.complete && !!i.naturalWidth && i.src.includes('cover_' + world))""", arg={
                "vaelen": "vaelen", "vespera": "vespera", "astral": "astral",
            }[world])
        cover_ms = time_point(entered)
        entering = perf_counter()
        page.locator('[data-action=start-world]').click()
        page.locator(".loom-catalogue").wait_for(state="hidden")
        reader_ms = time_point(entering)
        metrics = {m["name"]: m["value"] for m in session.send("Performance.getMetrics")["metrics"]}
        return {"profile": profile, "world": world, "repetition": repetition,
                "catalogue_ms": catalogue_ms, "selected_at_ms": selection_ms,
                "cover_at_ms": cover_ms, "start_click_to_reader_ms": reader_ms,
                "reader_heap_mib": round(metrics.get("JSHeapUsedSize", 0) / 2**20, 2),
                "reader_dom_nodes": metrics.get("Nodes")}
    finally:
        context.close()


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    parser.add_argument("--repeat", type=int, default=2)
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    records = []
    with serve(args.dist.resolve()) as (url, _, _, _), sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,
                                    args=["--disable-gpu", "--disable-background-networking"])
        try:
            for profile in PROFILES:
                for world in ("vaelen", "vespera", "astral"):
                    for i in range(args.repeat):
                        record = run(browser, url, profile, world, i + 1)
                        records.append(record)
                        print(json.dumps(record), flush=True)
                        args.out.write_text(json.dumps(records, indent=2) + "\n")
        finally:
            browser.close()


if __name__ == "__main__":
    main()
