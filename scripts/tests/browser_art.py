"""Visual-state acceptance: a real Chromium, packaged worker, no external traffic.

npm run build
python3 scripts/tests/browser_art.py [--chromium /path/to/chromium] [--dist dist]
"""
from argparse import ArgumentParser
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


STARTS = {'vaelen': 'v_prologue_salt_vault', 'vespera': 'vesp_workshop_scene',
          'astral': 'astral_prologue_harbor'}


@contextmanager
def serve(root):
    """Serve only a local build, with a controllable manifest and no generation."""
    release = threading.Event()
    release.set()
    writes = []
    missing = set()

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root), **kwargs)

        def log_message(self, *_):
            pass

        def send_head(self):
            if urlsplit(self.path).path == '/sw.js':
                del self.headers['If-Modified-Since']
                del self.headers['If-None-Match']
            return super().send_head()

        def end_headers(self):
            if urlsplit(self.path).path == '/sw.js':
                self.send_header('Cache-Control', 'no-store')
            super().end_headers()

        def do_GET(self):
            path = urlsplit(self.path).path
            if path == '/scenes/manifest.json':
                release.wait(timeout=15)
            if path in missing:
                self.send_error(404)
                return
            if path == '/api/capabilities':
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"online":false,"devArt":false}')
                return
            super().do_GET()

        def do_POST(self):
            writes.append(self.path)
            self.send_error(405)

    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        handler = threading.Thread(target=server.serve_forever, daemon=True)
        handler.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}', release, writes, missing
        finally:
            release.set()
            server.shutdown()
            handler.join(timeout=3)


def enter(page, world):
    page.locator(f'[data-world-id="{world}"]').click()
    page.locator('[data-action=start-world]').click()
    page.locator('.loom-catalogue').wait_for(state='hidden')
    heading = page.locator('h1:visible').first
    if heading.is_visible():
        page.keyboard.press('Space')
        heading.wait_for(state='hidden')


def decoded(page, selector, piece):
    page.wait_for_function(
        """([s, piece]) => {
          const image = Array.from(document.querySelectorAll(s)).at(-1);
          return image?.src.includes(piece) && image.complete && image.naturalWidth > 0;
        }""", arg=[selector, piece])


def catalogue(page, scene=None):
    if not page.locator('.loom-catalogue').count():
        page.get_by_role('button', name='Сменить мир').click()
    page.locator('.loom-masthead').get_by_role('button', name='Галерея').click()
    gallery = page.locator('.loom-gallery')
    gallery.wait_for()
    decoded(page, '.loom-gallery-image img', '/images/')
    after = gallery.locator('button[aria-label="Следующая иллюстрация"]')
    if not scene:
        assert after.is_disabled(), 'Gallery leaked an unvisited plate'
    else:
        assert '1 / 2' in gallery.inner_text(), gallery.inner_text()
        after.click()
        decoded(page, '.loom-gallery-image img', f'/scenes/{scene}.webp')
        assert '2 / 2' in gallery.inner_text(), gallery.inner_text()
        page.keyboard.press('ArrowRight')
        decoded(page, '.loom-gallery-image img', '/images/')
        page.keyboard.press('ArrowLeft')
        decoded(page, '.loom-gallery-image img', f'/scenes/{scene}.webp')
        gallery.get_by_role('button', name='Развернуть иллюстрацию').click()
        assert gallery.get_attribute('data-full') == 'true'
        page.keyboard.press('Escape')
        assert gallery.get_attribute('data-full') == 'false'
    page.keyboard.press('Escape')
    gallery.wait_for(state='hidden')


def run(args):
    with serve(args.dist.resolve()) as (url, release, writes, missing), sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,
                                      args=['--disable-background-networking', '--disable-gpu', '--disable-dev-shm-usage'])
        errors = []

        def begin(installed=False):
            ctx = browser.new_context(viewport={'width': 1366, 'height': 768}, reduced_motion='reduce',
                                      locale='ru-RU', service_workers='allow' if installed else 'block')
            pg = ctx.new_page()
            pg.set_default_timeout(12000)
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.on('request', lambda req: errors.append(req.url) if
                  req.url.startswith('http') and not req.url.startswith(url + '/') else None)
            pg.goto(url, wait_until='domcontentloaded')
            pg.locator('.loom-catalogue').wait_for()
            return pg

        print('Chromium', browser.version, flush=True)
        # 1. Manifest arrives after selecting a different world. Never replace
        # its art with the initial world's image or expose later stages.
        for wid, sid in STARTS.items():
            release.clear()
            page = begin()
            page.locator(f'[data-world-id="{wid}"]').click()
            catalogue(page)
            enter(page, wid)
            decoded(page, '.loom-backdrop img', '/images/')
            release.set()
            decoded(page, '.loom-backdrop img', f'/scenes/{sid}.webp')
            catalogue(page, sid)
            for other in set(STARTS) - {wid}:
                page.locator(f'[data-world-id="{other}"]').click()
                catalogue(page)
            page.context.close()
            print('PASS delayed manifest and gallery boundaries:', wid, flush=True)

        # 2. A damaged installed plate must not request generation or leave the
        # live scene blank. The gallery exposes an explicit manual retry.
        missing.add('/scenes/v_prologue_salt_vault.webp')
        page = begin()
        page.wait_for_load_state('networkidle')
        enter(page, 'vaelen')
        decoded(page, '.loom-backdrop img', '/images/')
        page.get_by_role('button', name='Сменить мир').click()
        page.locator('.loom-masthead').get_by_role('button', name='Галерея').click()
        page.get_by_role('button', name='Следующая иллюстрация').click()
        retry = page.get_by_role('button', name='Попробовать ещё раз')
        retry.wait_for()
        missing.clear()
        retry.click()
        decoded(page, '.loom-gallery-image img', '/scenes/v_prologue_salt_vault.webp')
        page.context.close()
        print('PASS broken local plate: reading fallback, manual gallery retry', flush=True)

        # 3. Exercise the actual worker. No route mocks or pre-created save.
        page = begin(installed=True)
        page.wait_for_function('navigator.serviceWorker && navigator.serviceWorker.controller')
        available = page.evaluate("""async () => {
          const keys = await caches.keys();
          const store = await caches.open(keys.find(k => k.startsWith('vaelen-offline-')));
          return (await store.keys()).map(req => new URL(req.url).pathname);
        }""")
        present = json.loads((args.dist / 'scenes/manifest.json').read_text(encoding='utf-8'))['scenes']
        assert all('/scenes/' + scene + '.webp' in available for scene in present), 'Missing offline plates'
        items = sorted((args.dist / 'items').glob('*.webp'))
        assert items and all('/items/' + item.name in available for item in items), 'Missing offline items'
        page.context.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        for wid, sid in STARTS.items():
            enter(page, wid)
            decoded(page, '.loom-backdrop img', f'/scenes/{sid}.webp')
            catalogue(page, sid)
        page.context.close()
        print('PASS installed worker, offline reload and three worlds;', len(present), 'registered scenes and', len(items), 'items cached', flush=True)
        browser.close()
        assert not writes, writes
        assert not errors, errors
        print('PASS no page exceptions, external requests or POSTs')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--dist', type=Path, default=Path('dist'))
    parser.add_argument('--chromium', default=os.environ.get('CHROMIUM_PATH'))
    options = parser.parse_args()
    if not (options.dist / 'sw.js').is_file():
        parser.error('Run npm run build first')
    run(options)
