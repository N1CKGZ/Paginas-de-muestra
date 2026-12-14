#!/usr/bin/env python3
"""
Captures desktop (1440x900) and mobile (390x844) above-the-fold screenshots
of all 5 live N1CKGZ demo websites from their local directories via temporary
ephemeral static servers (ports 4181-4185), then invokes scripts/convert-webp.mjs
to optimize them with sharp into public/previews/*.webp.
"""

from __future__ import annotations

import functools
import http.server
import os
import subprocess
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
TMP_DIR = ROOT / ".tmp-captures"
OUT_DIR = ROOT / "public" / "previews"

SITES = [
    {
        "slug": "optica-solano",
        "dir": "/home/antigravity/optica-solano/dist",
        "port": 4181,
    },
    {
        "slug": "demo-aura-estetica",
        "dir": "/home/antigravity/N1CKGZ/demo-aura-estetica",
        "port": 4182,
    },
    {
        "slug": "demo-barberia-imperial",
        "dir": "/home/antigravity/N1CKGZ/demo-barberia-imperial",
        "port": 4183,
    },
    {
        "slug": "demo-dulce-detalle",
        "dir": "/home/antigravity/N1CKGZ/demo-dulce-detalle",
        "port": 4184,
    },
    {
        "slug": "demo-fogon-editorial",
        "dir": "/home/antigravity/N1CKGZ/demo-fogon-editorial",
        "port": 4185,
    },
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        pass


def start_server(directory: str, port: int) -> tuple[http.server.ThreadingHTTPServer, threading.Thread]:
    handler = functools.partial(QuietHandler, directory=directory)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, thread


def main() -> int:
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/opt/ms-playwright")
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    servers: list[http.server.ThreadingHTTPServer] = []
    try:
        for site in SITES:
            if not Path(site["dir"]).is_dir():
                print(f"ERROR: Missing site directory: {site['dir']}", file=sys.stderr)
                return 1
            srv, _ = start_server(site["dir"], site["port"])
            servers.append(srv)
            print(f"Serving {site['slug']} at http://127.0.0.1:{site['port']}")

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            try:
                for site in SITES:
                    url = f"http://127.0.0.1:{site['port']}/"
                    slug = site["slug"]

                    # Desktop 1440x900 @2x for crisp supersampled downscaling
                    ctx_d = browser.new_context(
                        viewport={"width": 1440, "height": 900},
                        device_scale_factor=2,
                        locale="es-MX",
                    )
                    page_d = ctx_d.new_page()
                    page_d.goto(url, wait_until="networkidle", timeout=30000)
                    page_d.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
                    page_d.wait_for_timeout(1300)
                    desktop_png = TMP_DIR / f"{slug}-desktop.png"
                    page_d.screenshot(path=str(desktop_png), full_page=False)
                    ctx_d.close()
                    print(f"Captured desktop: {desktop_png.name}")

                    # Mobile 390x844 @2x
                    ctx_m = browser.new_context(
                        viewport={"width": 390, "height": 844},
                        device_scale_factor=2,
                        is_mobile=True,
                        has_touch=True,
                        locale="es-MX",
                    )
                    page_m = ctx_m.new_page()
                    page_m.goto(url, wait_until="networkidle", timeout=30000)
                    page_m.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
                    page_m.wait_for_timeout(1300)
                    mobile_png = TMP_DIR / f"{slug}-mobile.png"
                    page_m.screenshot(path=str(mobile_png), full_page=False)
                    ctx_m.close()
                    print(f"Captured mobile: {mobile_png.name}")
            finally:
                browser.close()
    finally:
        for srv in servers:
            srv.shutdown()
            srv.server_close()
        print("All temporary static servers stopped cleanly.")

    # Convert PNG captures to optimized WebP with sharp
    result = subprocess.run(
        ["node", str(ROOT / "scripts" / "convert-webp.mjs")],
        cwd=str(ROOT),
        check=False,
    )
    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
