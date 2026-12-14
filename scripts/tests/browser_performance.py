"""Reproducible, offline Chromium probe. No external API or real server.

The slow profile adds latency to each request and serializes transfer-time
delays for local uncompressed files. This is a deterministic stress profile,
not a real cellular network. Heap and DOM counters are diagnostics, not a
memory-leak verdict. See docs/production/QA.md for interpretation.
"""
import argparse
import asyncio
import json
import os
from mimetypes import guess_type
from pathlib import Path
from statistics import median
from time import perf_counter
from urllib.parse import unquote, urlsplit

from playwright.async_api import async_playwright

from browser_smoke import URL, check


async def run(browser, args, slow):
    root, lane = args.dist.resolve(), asyncio.Lock()
    latency, kbps = (0.120, 512) if slow else (0, 0)
    context = await browser.new_context(viewport={"width": 1366, "height": 768},
                                        locale="ru-RU", reduced_motion="reduce",
                                        service_workers="block")
    result = dict(profile="delayed" if slow else "local", latencyMs=int(latency * 1000),
                  sharedKiBPerSecond=kbps, requests=[], errors=[], samples=[])
    fail = result["errors"].append

    async def route(request_route):
        req = request_route.request
        url = urlsplit(req.url)
        path = unquote(url.path)
        if req.method != "GET" or url.netloc != urlsplit(URL).netloc:
            fail(f"unexpected request: {req.method} {url.hostname}{path}")
            return await request_route.abort()
        if req.url == URL + "api/capabilities":
            content = b'{"online":false,"devArt":false}'
            mime = "application/json"
        else:
            local = (root / (path.lstrip("/") or "index.html")).resolve()
            if path.startswith("/api/") or not local.is_relative_to(root) or not local.is_file():
                fail(f"missing or forbidden: {path}")
                return await request_route.fulfill(status=404, body="missing")
            content = local.read_bytes()
            mime = guess_type(local)[0] or "application/octet-stream"
        result["requests"].append(dict(path=path, bytes=len(content)))
        if slow:
            await asyncio.sleep(latency)
            async with lane:
                await asyncio.sleep(len(content) / (1024 * kbps))
        await request_route.fulfill(body=content, content_type=mime)

    await context.route("**/*", route)
    page = await context.new_page()
    page.set_default_timeout(45000 if slow else 10000)
    page.on("pageerror", lambda exc: fail(str(exc)))
    page.on("console", lambda m: fail(m.text) if m.type == "error" else None)
    page.on("requestfailed", lambda r: fail(f"{r.failure} {urlsplit(r.url).path}"))
    await page.add_init_script("""
        localStorage.setItem('vaelen_typewriter_speed_ms', '0');
        window.__qa = {longTasks: 0, longestMs: 0, mutations: 0};
        const q = window.__qa;
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) {
            q.longTasks++;
            q.longestMs = Math.max(q.longestMs, Math.round(e.duration));
          }
        }).observe({type:'longtask', buffered:true});
        new MutationObserver(list => { q.mutations += list.length; })
          .observe(document, {subtree:true, childList:true, characterData:true, attributes:true});
    """)
    devtools = await context.new_cdp_session(page)
    await devtools.send("Performance.enable")

    async def sample(label):
        await page.wait_for_timeout(300)
        for _ in range(2):
            await devtools.send("HeapProfiler.collectGarbage")
        raw = await devtools.send("Performance.getMetrics")
        counters = {v["name"]: int(v["value"]) for v in raw["metrics"] if v["name"] in (
            "JSHeapUsedSize", "Nodes", "Documents", "JSEventListeners", "LayoutCount", "RecalcStyleCount")}
        counters.update(await page.evaluate("""() => ({
            ...window.__qa, liveElements: document.querySelectorAll("*").length,
            documentWidth: document.documentElement.scrollWidth,
            loadedImages: [...document.images].filter(i => i.complete && !!i.naturalWidth).length
        })"""))
        result["samples"].append(dict(label=label, **counters, requestCount=len(result["requests"])))
        check(counters["documentWidth"] <= 1367, "unexpected horizontal overflow")

    async def ready():
        await page.evaluate("document.fonts.ready")
        await page.wait_for_function(
            "() => [...document.images].filter(i => i.loading !== 'lazy').every(i => i.complete)")
        broken = await page.evaluate("""() => [...document.images]
          .filter(i => i.complete && !i.naturalWidth).map(i => i.getAttribute('src'))""")
        check(not broken, f"images failed: {broken}")

    async def cycle():
        for label, marker in [("Кодекс тайн", '[aria-label="Кодекс мира"]'),
                              ("Инвентарь", '[role="dialog"] [aria-label^="Выбрать "]')]:
            # Return only coordinates and booleans across the CDP boundary.
            # Keeping element handles for detached modals contaminates GC samples.
            handle = await page.wait_for_function("""label => {
              for (const btn of document.querySelectorAll('button[aria-label]')) {
                if (btn.getAttribute('aria-label') !== label || !btn.offsetHeight) continue;
                const r = btn.getBoundingClientRect();
                const x = r.x + r.width / 2, y = r.y + r.height / 2;
                if (btn.contains(document.elementFromPoint(x, y))) return [x, y];
              }
              return false;
            }""", arg=label, timeout=6000)
            point = await handle.json_value()
            await handle.dispose()
            await page.mouse.click(*point)
            await page.wait_for_function("s => !!document.querySelector(s)", arg=marker, timeout=6000)
            await page.keyboard.press("Escape")
            await page.wait_for_function("s => !document.querySelector(s)", arg=marker, timeout=6000)

    started = perf_counter()
    elapsed = lambda: round((perf_counter() - started) * 1000)
    try:
        await page.goto(URL, wait_until="commit")
        start = page.locator('[data-action="start-world"]')
        await start.wait_for()
        result["menuVisibleMs"] = elapsed()
        await ready()
        result["menuReadyMs"] = elapsed()
        await start.click()
        await page.locator('[data-scene="v_prologue_salt_vault"]').wait_for()
        await ready()
        await page.locator(".loom-prose p").first.wait_for()
        result["sceneReadyMs"] = elapsed()
        result["paintMs"] = await page.evaluate("""() =>
          Object.fromEntries(performance.getEntriesByType('paint').map(e => [e.name,Math.round(e.startTime)]))""")
        heading = page.locator("h1").first
        if await heading.is_visible():
            await page.keyboard.press("Space")
            await heading.wait_for(state="hidden", timeout=6000)
        await sample("scene")
        await cycle()  # pay one-time font, icon, component and Codex read-state costs
        await sample("warm")
        timings = []
        for n in range(1, args.cycles + 1):
            t = perf_counter()
            await cycle()
            timings.append(round((perf_counter() - t) * 1000))
            if n in (args.cycles // 2, args.cycles):
                await sample(f"cycles-{n}")
        result.update(cycles=args.cycles, medianCycleMs=median(timings),
                      totalResponseBytes=sum(r["bytes"] for r in result["requests"]))
        check(await start.count() == 0, "unexpected menu reset")
        check(await page.locator('[data-scene="v_prologue_salt_vault"]').is_visible(),
              "scene lost during interface cycles")
    except Exception as exc:
        fail(f"{type(exc).__name__}: {exc}")
    finally:
        await context.close()
    return result


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path, default=Path("test-results/performance"))
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_PATH"))
    parser.add_argument("--cycles", type=int, default=10)
    args = parser.parse_args()
    if args.cycles < 2 or not (args.dist / "index.html").is_file():
        parser.error("build the app first (npm run build) and choose at least two cycles")
    args.out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=args.chromium,
                                          args=["--disable-background-networking", "--disable-dev-shm-usage", "--disable-gpu"])
        summary = dict(chromium=browser.version, runs=[])
        for slow in [False, True]:
            result = await run(browser, args, slow)
            summary["runs"].append(result)
            print(result["profile"], "menu", result.get("menuVisibleMs"), "scene", result.get("sceneReadyMs"),
                  "median cycle", result.get("medianCycleMs"), "ms", result["errors"] or "OK", flush=True)
            (args.out / "report.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
        await browser.close()
        if any(run["errors"] for run in summary["runs"]):
            raise SystemExit(1)


if __name__ == "__main__":
    asyncio.run(main())
