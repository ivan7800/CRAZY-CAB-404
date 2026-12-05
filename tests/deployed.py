import os,json,shutil,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
url='https://ivan7800.github.io/CRAZY-CAB-404/'
expected=json.loads((Path(__file__).resolve().parents[1]/'dist/build.json').read_text())['hash']
with urllib.request.urlopen(url+'dist/build.json',timeout=30) as r: metadata=json.load(r)
assert metadata['hash']==expected,(metadata['hash'],expected)
report={'url':url,'build':expected,'version':metadata['version'],'errors':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=None if os.environ.get('CAB_BUNDLED_CHROMIUM') else shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 c=b.new_context(viewport={'width':1100,'height':650});c.add_init_script("localStorage.setItem('cab-quality','low');localStorage.setItem('cab-sound','false')")
 page=c.new_page();page.set_default_timeout(120000);page.on('pageerror',lambda e: report['errors'].append(str(e)))
 response=page.goto(url+'?qa=1',timeout=120000);report['http_status']=response.status;report['title']=page.title()
 page.wait_for_function("window.__cabQA?.snapshot().renderer?.readyDriver==='mara'")
 assert 'WebGL 3D' in page.locator('#renderStatus').inner_text()
 page.locator('[data-mode=free]').click();page.wait_for_function("document.querySelector('#time').textContent==='∞'")
 page.keyboard.down('ArrowUp');page.wait_for_function("Number(document.querySelector('#speed').textContent)>5");page.keyboard.up('ArrowUp')
 page.keyboard.press('p');assert page.locator('#resume').is_visible();page.locator('#resume').click()
 page.wait_for_function('navigator.serviceWorker.controller!==null')
 c.set_offline(True);page.reload();page.locator('[data-mode=free]').click();page.wait_for_function("document.querySelector('#time').textContent==='∞'");report['offline_reload']=True
 page.wait_for_function("__cabQA.snapshot().renderer?.readyDriver==='mara'");n=page.evaluate('__cabQA.snapshot().renderer.frames');page.wait_for_function('(n)=>__cabQA.snapshot().renderer.frames>n+1',arg=n);page.evaluate('__cabQA.freeze()')
 page.screenshot(path=str(Path(__file__).resolve().parents[1]/'docs/captures/live-pages.png'),timeout=120000);report['renderer']=page.evaluate('__cabQA.snapshot().renderer');assert not report['errors'],report['errors'];b.close()
(Path(__file__).resolve().parents[1]/'docs/captures/live-pages-verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True)
