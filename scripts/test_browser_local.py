#!/usr/bin/env python3
# Browser-тест (P1): локальный chromium через playwright, <30 сек.
# Проверяет: tick растёт, DOM-ноды существуют, нет console.error, UI не крашится.
import os
import subprocess
import sys
import tempfile
import time

from playwright.sync_api import sync_playwright

PORT = 8001
URL = f"http://localhost:{PORT}/index.html"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT = os.path.join(tempfile.gettempdir(), "society_browser_test.png")


def main():
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT)],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        time.sleep(0.5)  # сервер поднялся
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            page = browser.new_page()
            errors = []
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(URL, wait_until="load")
            t0 = page.text_content("#tick")
            time.sleep(3.5)  # 3+ тика (TICK_MS=1000)
            t1 = page.text_content("#tick")
            for nid in ("td-d-produced", "td-d-consumption", "donut-food"):
                if page.locator(f"#{nid}").count() == 0:
                    raise RuntimeError(f"missing node: {nid}")
            page.screenshot(path=SHOT)
            browser.close()
        t0i, t1i = int(t0), int(t1)
        if t1i <= t0i:
            raise RuntimeError(f"tick not growing: {t0} -> {t1}")
        if errors:
            raise RuntimeError(f"console errors: {errors}")
        print(f"PASS: tick {t0i} -> {t1i}, DOM ok, 0 console errors, shot {SHOT}")
    finally:
        server.terminate()
        server.wait()


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"FAIL: {e}")
        sys.exit(1)
