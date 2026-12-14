"""Serve the bundled Vaelen Loom build locally using only Python 3."""
from argparse import ArgumentParser
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Timer
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, ProxyHandler, build_opener
import webbrowser

class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, marker, **kwargs):
        self.marker = marker
        super().__init__(*args, **kwargs)

    def json_reply(self, value, code):
        payload = json.dumps(value).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(payload)

    def serve_api(self):
        path = urlparse(self.path).path
        if path == "/__vaelen_preview" and self.command in ("GET", "HEAD"):
            payload = self.marker
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if self.command == "GET":
                self.wfile.write(payload)
            return True
        if not path.startswith("/api/"):
            return False
        if path == "/api/capabilities" and self.command in ("GET", "HEAD"):
            self.json_reply({"online": False, "devArt": False}, 200)
        else:
            self.json_reply({"error": "OFFLINE_PREVIEW"}, 404)
        return True

    def do_GET(self):
        if not self.serve_api():
            super().do_GET()

    def do_HEAD(self):
        if not self.serve_api():
            super().do_HEAD()

    def do_POST(self):
        if not self.serve_api():
            self.send_error(405)

    def send_head(self):
        if urlparse(self.path).path == "/sw.js":
            # Extraction order is not release order. Never let a timestamp from
            # the previously running folder turn a new worker into a 304.
            del self.headers["If-Modified-Since"]
            del self.headers["If-None-Match"]
        return super().send_head()

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        if urlparse(self.path).path == "/sw.js":
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def main():
    parser = ArgumentParser()
    default_dir = Path(__file__).resolve().parent / "dist"
    if not default_dir.is_dir():
        default_dir = Path(__file__).resolve().parent.parent / "dist"
    parser.add_argument("--dist", type=Path, default=default_dir)
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    directory = args.dist.resolve()
    if not (directory / "index.html").is_file():
        parser.error("The dist folder with the game is missing. Build or extract it first.")
    try:
        marker = b"vaelen-loom-offline-v2:" + sha256((directory / "sw.js").read_bytes()).hexdigest().encode("ascii")
    except OSError:
        parser.error("The dist folder is incomplete (sw.js missing or unreadable). Extract the complete archive.")
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port),
                                     partial(PreviewHandler, directory=directory, marker=marker))
    except OSError:
        address = f"http://127.0.0.1:{args.port}/"
        try:
            opener = build_opener(ProxyHandler({}), NoRedirect())
            with opener.open(address + "__vaelen_preview", timeout=.6) as response:
                same = response.status == 200 and response.read(len(marker) + 1) == marker
        except OSError:
            same = False
        if not same:
            parser.error(f"Could not use port {args.port}. Close the previous version of Vaelen Loom or the other program using it.")
        print(f"Vaelen Loom is already running: {address}", flush=True)
        if args.open:
            webbrowser.open(address)
        return
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Vaelen Loom: {url} (Ctrl+C to stop)", flush=True)
        if args.open:
            Timer(.2, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    main()
