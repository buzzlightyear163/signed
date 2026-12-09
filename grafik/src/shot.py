import sys, asyncio
from playwright.sync_api import sync_playwright
# usage: shot.py url out w h
jobs = [a.split("|") for a in sys.argv[1:]]
with sync_playwright() as pw:
    br = pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    for url, out, w, h in jobs:
        pg = br.new_page(viewport={"width": int(w), "height": int(h)}, device_scale_factor=1)
        msgs=[]
        pg.on("console", lambda m: msgs.append(m.text))
        pg.on("pageerror", lambda e: msgs.append("ERR "+str(e)))
        pg.goto("http://localhost:8765/" + url, wait_until="networkidle")
        try:
            pg.wait_for_function("window.__done === true", timeout=60000)
        except Exception as e:
            print("timeout", url, msgs[:5])
        pg.wait_for_timeout(300)
        pg.screenshot(path=out, full_page=False)
        print("ok", out, [m for m in msgs if "ERR" in m or "rror" in m][:3])
    br.close()
