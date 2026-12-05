"""Release gate: modular HTTP (including offline reload), plus standalone HTML via CAB_INLINE."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
inline=bool(os.environ.get('CAB_INLINE'))
url=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=None if os.environ.get('CAB_BUNDLED_CHROMIUM') else shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        context=browser.new_context(viewport={'width':1100,'height':650})
        context.add_init_script("try{localStorage.setItem('cab-quality','low');localStorage.setItem('cab-sound','false')}catch{}")
        if os.environ.get('CAB_FORCE_2D'):
            context.add_init_script("""const original=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl'||type==='webgl2')return null;return original.call(this,type,...args);};""")
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        if inline:
            if os.environ.get('CAB_FILE'):
                page.goto(Path('CRAZY-CAB-404.html').resolve().as_uri()+'?qa=1')
            else:
                context.set_offline(True)
                page.route('**/CRAZY-CAB-404.html*',lambda route: route.fulfill(status=200,content_type='text/html',body=Path('CRAZY-CAB-404.html').read_text(encoding='utf-8')))
                page.goto(url+'CRAZY-CAB-404.html?qa=1')
        else: page.goto(url+'?qa=1')
        page.set_default_timeout(120000)
        page.locator('#drivers button').first.wait_for(state='visible')
        if os.environ.get('CAB_FORCE_2D'): assert '2D' in page.locator('#renderStatus').inner_text()
        elif os.environ.get('CAB_REQUIRE_GL'): assert 'WebGL 3D' in page.locator('#renderStatus').inner_text()
        assert page.locator('#drivers button').count()==4
        assert page.locator('#drivers button:disabled').count()==2
        page.locator('#drivers button').nth(1).click()
        page.locator('#settingsToggle').click()
        for preset in ('low','medium','high','ultra'):
            page.locator('#quality').select_option(preset)
            assert page.locator('#quality').input_value()==preset
        page.locator('#quality').select_option('low')
        page.locator('#reduceMotion').check()
        page.locator('#reduceFlashes').check()
        page.locator('#settingsToggle').click()
        page.wait_for_timeout(250)
        page.evaluate("""document.querySelector('[data-mode=easy]').focus();window.__testPad={connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({value:0}))};window.__testPad.buttons[0].value=1;Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.__testPad]});""")
        page.wait_for_function("!document.querySelector('#hud').hidden")
        page.evaluate('window.__testPad.buttons[0].value=0')
        page.wait_for_function("document.querySelector('#time').textContent !== '180'")
        assert page.locator('#hud').is_visible()
        assert int(page.locator('#time').inner_text())>290
        page.keyboard.down('ArrowUp')
        page.wait_for_function("Number(document.querySelector('#speed').textContent)>5")
        page.keyboard.up('ArrowUp')
        page.keyboard.press('p')
        assert page.locator('#resume').is_visible()
        page.locator('#resume').click()
        assert not page.locator('#overlay').is_visible()
        page.keyboard.press('p');page.locator('#restart').click()
        page.locator('[data-mode=trial]').click()
        page.wait_for_function("document.querySelector('#challengeInfo').textContent.includes('CONTROL')")
        page.keyboard.press('p');page.locator('#restart').click()
        page.locator('[data-mode=stunt]').click()
        page.wait_for_function("document.querySelector('#challengeInfo').textContent.includes('ACROBACIAS')")
        assert page.locator('#nav').is_hidden()
        page.keyboard.press('p');page.locator('#restart').click()
        page.locator('[data-mode=free]').click()
        page.wait_for_function("document.querySelector('#time').textContent === '∞'")
        if os.environ.get('CAB_SCREENSHOT'):
            page.evaluate('__cabQA.freeze()')
            page.screenshot(path=os.environ['CAB_SCREENSHOT'],timeout=120000)
            page.evaluate('__cabQA.scene({mode: "free"})')
        if not inline:
            page.wait_for_function("navigator.serviceWorker.controller !== null",timeout=30000)
            context.set_offline(True)
            page.reload(wait_until='load')
            page.locator('[data-mode=free]').click()
            page.wait_for_function("document.querySelector('#time').textContent === '∞'")
            context.set_offline(False)
        if not os.environ.get('CAB_FORCE_2D'):
            page.wait_for_function("window.__cabQA.snapshot().renderer?.readyDriver !== undefined")
            assert not page.evaluate('__cabQA.snapshot().renderer.loadError')
        assert not errors,errors
        browser.close()
finally:
    server.shutdown()
print('Chromium:', 'standalone' if inline else 'modular + offline', 'PASS')
