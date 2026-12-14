#!/usr/bin/env python3
"""
Automated Playwright DOM, interaction, accessibility, and visual QA audit
for Paginas-de-muestra (serves dist/ ephemerally and shuts down cleanly).
"""

from __future__ import annotations

import functools
import http.server
import json
import os
import shutil
import subprocess
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
OUT_DIR = ROOT / "audit-output"
QA_DELIVERY_DIR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/5d57e7ee-d0f7-443e-a6a0-80355b7bb9fb/qa"
)
PORT = 4189
URL = f"http://127.0.0.1:{PORT}/"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        pass


def main() -> int:
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/opt/ms-playwright")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    QA_DELIVERY_DIR.mkdir(parents=True, exist_ok=True)

    handler = functools.partial(QuietHandler, directory=str(DIST_DIR))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    failures: list[str] = []
    report: dict[str, object] = {}

    try:
        # 1. Run live Impeccable detect against running built page
        imp = subprocess.run(
            ["npx", "impeccable", "detect", URL],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            check=False,
        )
        report["impeccable_live_exit"] = imp.returncode
        report["impeccable_live_output"] = (imp.stdout + "\n" + imp.stderr).strip()
        if imp.returncode != 0:
            failures.append(f"impeccable live detect returned {imp.returncode}")

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            try:
                # 2. Desktop Audit (1440x900)
                ctx_d = browser.new_context(
                    viewport={"width": 1440, "height": 900},
                    device_scale_factor=2,
                    locale="es-MX",
                )
                page = ctx_d.new_page()
                console_errors: list[str] = []
                page_errors: list[str] = []
                page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda e: page_errors.append(str(e)))

                page.goto(URL, wait_until="networkidle", timeout=30000)
                page.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
                page.wait_for_timeout(1200)

                # Above-the-fold desktop screenshot
                page.screenshot(path=str(OUT_DIR / "portfolio-desktop.png"), full_page=False)

                # Scroll through page to trigger all reveals & lazy images
                page.evaluate(
                    """async () => {
                        const h = document.body.scrollHeight;
                        for (let y = 0; y <= h; y += 500) {
                            window.scrollTo(0, y);
                            await new Promise(r => setTimeout(r, 120));
                        }
                        window.scrollTo(0, 0);
                        await new Promise(r => setTimeout(r, 300));
                    }"""
                )
                page.wait_for_timeout(600)

                # Full page desktop screenshot
                page.screenshot(path=str(OUT_DIR / "portfolio-desktop-full.png"), full_page=True)

                # Catalog section screenshot
                page.locator("#catalogo").scroll_into_view_if_needed()
                page.wait_for_timeout(400)
                page.screenshot(path=str(OUT_DIR / "portfolio-desktop-catalog.png"), full_page=False)

                # Verify DOM metrics
                metrics = page.evaluate(
                    """() => {
                        const imgs = Array.from(document.querySelectorAll('img')).filter(i => !i.hidden);
                        const brokenImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);
                        const h1Count = document.querySelectorAll('h1').length;
                        const overflowX = document.documentElement.scrollWidth > window.innerWidth;
                        const cards = document.querySelectorAll('#gallery-grid .project-card').length;
                        const liveLinks = Array.from(document.querySelectorAll('#gallery-grid a[target="_blank"]')).map(a => a.href);
                        const h1Font = getComputedStyle(document.querySelector('h1')).fontFamily;
                        const bodyFont = getComputedStyle(document.body).fontFamily;
                        return {
                            imgCount: imgs.length,
                            brokenImgs,
                            h1Count,
                            overflowX,
                            scrollWidth: document.documentElement.scrollWidth,
                            innerWidth: window.innerWidth,
                            cards,
                            liveLinks,
                            h1Font,
                            bodyFont,
                        };
                    }"""
                )
                report["desktop_metrics"] = metrics

                if metrics["brokenImgs"]:
                    failures.append(f"Broken images on desktop: {metrics['brokenImgs']}")
                if metrics["h1Count"] != 1:
                    failures.append(f"Expected 1 h1, found {metrics['h1Count']}")
                if metrics["overflowX"]:
                    failures.append(f"Desktop horizontal overflow: {metrics['scrollWidth']} > {metrics['innerWidth']}")
                if metrics["cards"] != 5:
                    failures.append(f"Expected 5 project cards, found {metrics['cards']}")

                # Test Category Filters
                filter_checks = {}
                for cat, expected in [
                    ("optica-salud", 1),
                    ("estetica-barberia", 2),
                    ("gastronomia-reposteria", 2),
                    ("todos", 5),
                ]:
                    page.locator(f'.filter-btn[data-category="{cat}"]').click()
                    page.wait_for_timeout(350)
                    visible = page.locator("#gallery-grid .project-card:not(.is-hidden)").count()
                    filter_checks[cat] = visible
                    if visible != expected:
                        failures.append(f"Filter {cat}: expected {expected} cards, got {visible}")
                report["filter_checks"] = filter_checks

                # Test View Switcher (Índice)
                page.locator('[data-view-mode="indice"]').click()
                page.wait_for_timeout(300)
                index_visible = not page.locator("#view-indice").is_hidden()
                index_rows = page.locator("#index-list .index-row:not(.is-hidden)").count()
                page.locator('#index-list .index-row[data-project-id="demo-barberia-imperial"]').hover()
                page.wait_for_timeout(150)
                hovered_title = page.locator("#index-preview-title").inner_text()
                report["index_view"] = {
                    "visible": index_visible,
                    "rows": index_rows,
                    "hovered_title": hovered_title,
                }
                if not index_visible or index_rows != 5 or hovered_title != "Barbería Imperial":
                    failures.append(f"Index view check failed: {report['index_view']}")

                # Switch back to Exhibición
                page.locator('[data-view-mode="exhibicion"]').click()
                page.wait_for_timeout(200)

                # Test Inspector Modal
                page.locator("#spotlight-preview-btn").click()
                page.wait_for_timeout(450)
                modal_open = page.evaluate("() => document.getElementById('inspector-modal').open")
                # Switch to Captura fiel + Móvil to verify instant toggle cleanly
                page.locator('[data-inspector-mode="screenshot"]').click()
                page.wait_for_timeout(250)
                page.locator('[data-inspector-device="mobile"]').click()
                page.wait_for_timeout(350)
                device_attr = page.locator("#stage-viewport").get_attribute("data-device")
                page.screenshot(path=str(OUT_DIR / "portfolio-modal.png"), full_page=False)
                page.keyboard.press("Escape")
                page.wait_for_timeout(250)
                modal_closed = not page.evaluate("() => document.getElementById('inspector-modal').open")
                scroll_unlocked = not page.evaluate("() => document.body.classList.contains('scroll-locked')")
                report["modal_check"] = {
                    "opened": modal_open,
                    "device_toggled_mobile": device_attr == "mobile",
                    "closed_on_escape": modal_closed,
                    "scroll_unlocked": scroll_unlocked,
                }
                if not all(report["modal_check"].values()):
                    failures.append(f"Inspector modal check failed: {report['modal_check']}")

                if console_errors:
                    failures.append(f"Desktop console errors: {console_errors}")
                if page_errors:
                    failures.append(f"Desktop page errors: {page_errors}")
                ctx_d.close()

                # 3. Mobile Audit (390x844)
                ctx_m = browser.new_context(
                    viewport={"width": 390, "height": 844},
                    device_scale_factor=2,
                    is_mobile=True,
                    has_touch=True,
                    locale="es-MX",
                )
                mpage = ctx_m.new_page()
                m_console: list[str] = []
                m_errors: list[str] = []
                mpage.on("console", lambda m: m_console.append(m.text) if m.type == "error" else None)
                mpage.on("pageerror", lambda e: m_errors.append(str(e)))

                mpage.goto(URL, wait_until="networkidle", timeout=30000)
                mpage.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
                mpage.wait_for_timeout(1200)

                mpage.screenshot(path=str(OUT_DIR / "portfolio-mobile.png"), full_page=False)

                mpage.evaluate(
                    """async () => {
                        const h = document.body.scrollHeight;
                        for (let y = 0; y <= h; y += 450) {
                            window.scrollTo(0, y);
                            await new Promise(r => setTimeout(r, 100));
                        }
                        window.scrollTo(0, 0);
                        await new Promise(r => setTimeout(r, 250));
                    }"""
                )
                mpage.wait_for_timeout(500)
                mpage.screenshot(path=str(OUT_DIR / "portfolio-mobile-full.png"), full_page=True)

                m_metrics = mpage.evaluate(
                    """() => ({
                        overflowX: document.documentElement.scrollWidth > window.innerWidth,
                        scrollWidth: document.documentElement.scrollWidth,
                        innerWidth: window.innerWidth,
                        menuVisible: getComputedStyle(document.getElementById('menu-toggle')).display !== 'none',
                    })"""
                )
                report["mobile_metrics"] = m_metrics
                if m_metrics["overflowX"]:
                    failures.append(f"Mobile horizontal overflow: {m_metrics['scrollWidth']} > {m_metrics['innerWidth']}")
                if not m_metrics["menuVisible"]:
                    failures.append("Mobile menu toggle is not visible at 390px")

                # Test Mobile Drawer open & Escape close
                mpage.locator("#menu-toggle").click()
                mpage.wait_for_timeout(300)
                drawer_open = mpage.evaluate("() => document.getElementById('mobile-drawer').open")
                expanded_open = mpage.locator("#menu-toggle").get_attribute("aria-expanded")
                mpage.keyboard.press("Escape")
                mpage.wait_for_timeout(250)
                drawer_closed = not mpage.evaluate("() => document.getElementById('mobile-drawer').open")
                expanded_closed = mpage.locator("#menu-toggle").get_attribute("aria-expanded")
                report["mobile_drawer"] = {
                    "opened": drawer_open,
                    "aria_expanded_open": expanded_open,
                    "closed": drawer_closed,
                    "aria_expanded_closed": expanded_closed,
                }
                if not (drawer_open and expanded_open == "true" and drawer_closed and expanded_closed == "false"):
                    failures.append(f"Mobile drawer check failed: {report['mobile_drawer']}")

                if m_console:
                    failures.append(f"Mobile console errors: {m_console}")
                if m_errors:
                    failures.append(f"Mobile page errors: {m_errors}")
                ctx_m.close()

                # 4. Reduced Motion Visibility Check
                ctx_rm = browser.new_context(
                    viewport={"width": 1440, "height": 900},
                    reduced_motion="reduce",
                    locale="es-MX",
                )
                rm_page = ctx_rm.new_page()
                rm_page.goto(URL, wait_until="networkidle", timeout=30000)
                rm_page.wait_for_timeout(400)
                rm_vis = rm_page.evaluate(
                    """() => ({
                        h1Opacity: parseFloat(getComputedStyle(document.querySelector('h1')).opacity),
                        curtainOpacity: parseFloat(getComputedStyle(document.querySelector('[data-curtain]')).opacity),
                    })"""
                )
                report["reduced_motion"] = rm_vis
                if rm_vis["h1Opacity"] < 0.99 or rm_vis["curtainOpacity"] < 0.99:
                    failures.append(f"Reduced motion visibility failed: {rm_vis}")
                ctx_rm.close()

            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()

    # Copy final screenshots to requested QA directory
    shutil.copy2(OUT_DIR / "portfolio-desktop.png", QA_DELIVERY_DIR / "portfolio-desktop.png")
    shutil.copy2(OUT_DIR / "portfolio-mobile.png", QA_DELIVERY_DIR / "portfolio-mobile.png")

    report["failures"] = failures
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
