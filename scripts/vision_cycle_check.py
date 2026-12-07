#!/usr/bin/env python3
# VISION-проверка ui-tick-cycle-sync (v12.206): часы должны крутиться синхронно с тиком.
# Снимает 3 кадра с интервалом ~1s: dashoffset должен меняться (дуга рисуется),
# при тике (~1s) — сброс и рестарт. Скриншоты в /tmp/cycle_check_*.png
import subprocess, sys, time, json
from playwright.sync_api import sync_playwright

PORT = 8002
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd="/home/u/society",
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.5)
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 900, "height": 1000})
        page.goto(f"http://localhost:{PORT}/index.html", wait_until="load")
        time.sleep(2.0)
        samples = []
        for i in range(6):
            s = page.evaluate("""() => {
                const paint = document.getElementById('tick-cycle-paint');
                const hand = document.getElementById('tick-cycle-hand');
                const cs = getComputedStyle(paint);
                return {
                    t: Date.now(),
                    tick: document.getElementById('tick') ? document.getElementById('tick').textContent : '?',
                    dashoffset: paint.style.strokeDashoffset,
                    hand: hand.style.transform,
                    paintTransDur: cs.transitionDuration,
                    paintTransProp: cs.transitionProperty
                };
            }""")
            samples.append(s)
            page.screenshot(path=f"/tmp/cycle_check_{i}.png")
            time.sleep(0.5)
        print(json.dumps(samples, indent=1))
        # Вывод: dashoffset=565 (сброс) или 0 (рестарт) или промежуточное; hand 0deg->360deg
        browser.close()
finally:
    server.terminate(); server.wait()