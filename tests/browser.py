"""Smoke test: pip install playwright; chromium available or playwright install chromium."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':1100,'height':650})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content(Path('CRAZY-CAB-404.html').read_text(encoding='utf-8')) if os.environ.get('CAB_INLINE') else page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=easy]').click()
    page.wait_for_timeout(500)
    assert page.locator('#hud').is_visible()
    assert int(page.locator('#time').inner_text())>290
    page.keyboard.down('ArrowUp');page.wait_for_timeout(1800);page.keyboard.up('ArrowUp')
    assert int(page.locator('#speed').inner_text())>0
    page.keyboard.press('p');assert page.locator('#resume').is_visible()
    page.locator('#resume').click();assert not page.locator('#overlay').is_visible()
    page.wait_for_timeout(600)
    if os.environ.get('CAB_SCREENSHOT'):page.screenshot(path=os.environ['CAB_SCREENSHOT'])
    page.keyboard.press('p');page.locator('#restart').click();page.locator('[data-mode=free]').click()
    page.wait_for_function("document.querySelector('#time').textContent === '∞'")
    assert not errors,errors
    browser.close()
server.shutdown()
print('Chromium: start, acceleration, pause/resume, menu, free mode, no page errors — PASS')
