"""Adversarial real-context loss/recreation and legacy-save compatibility gate."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import os,shutil,json
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet);Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=None if os.environ.get('CAB_BUNDLED_CHROMIUM') else shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  context=browser.new_context(viewport={'width':960,'height':600});context.add_init_script("""localStorage.setItem('cab-quality','low');localStorage.setItem('cab-sound','false');localStorage.setItem('cab-progress-v1',JSON.stringify({version:1,rides:8,wins:1,turns:4,records:{'lola:free':{cash:900,style:200,rides:3,time:5000,wins:0}}}));localStorage.setItem('cab-driver','lola');""")
  page=context.new_page();page.set_default_timeout(120000);errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/?qa=1');page.wait_for_function("window.__cabQA?.snapshot().renderer?.readyDriver==='lola'")
  assert page.locator('#drivers button:disabled').count()==0
  assert '900' in page.locator('#recordsText').inner_text()
  page.locator('[data-mode=free]').click();page.wait_for_function("document.querySelector('#time').textContent==='∞'")
  page.evaluate('__cabQA.loseDuringCompile()');page.wait_for_function("document.querySelector('#renderStatus').textContent.includes('2D')")
  assert page.evaluate('__cabQA.snapshot().overhead')
  assert page.evaluate('__cabQA.snapshot().paused')
  page.locator('#resume').click();page.keyboard.down('ArrowUp')
  try:page.wait_for_function("Number(document.querySelector('#speed').textContent)>5")
  except Exception:
   state=page.evaluate("({paused:__cabQA.snapshot().paused,active:__cabQA.snapshot().active,overhead:__cabQA.snapshot().overhead,elapsed:__cabQA.snapshot().state.elapsed,car:__cabQA.snapshot().state.car,hidden:document.hidden,focused:document.hasFocus()})")
   print('Recovery failure state:',json.dumps(state),'JavaScript errors:',errors,flush=True)
   page.screenshot(path='docs/captures/recovery-failure.png',timeout=120000)
   raise
  page.keyboard.up('ArrowUp');page.keyboard.press('p')
  page.locator('#settingsToggle').click();page.locator('#retry3d').click();page.wait_for_function("!__cabQA.snapshot().overhead && __cabQA.snapshot().renderer?.readyDriver==='lola'")
  assert page.evaluate('__cabQA.snapshot().state.driver.id')=='lola'
  assert page.evaluate("JSON.parse(localStorage.getItem('cab-progress-v1')).rides")>=8
  page.evaluate('__cabQA.loseContext()');page.wait_for_function("__cabQA.snapshot().overhead")
  page.locator('#retry3d').click();page.wait_for_function("!__cabQA.snapshot().overhead && __cabQA.snapshot().renderer?.readyDriver==='lola'")
  assert not errors,errors
  browser.close()
finally:server.shutdown()
print('Context loss, 2D continuation, 3D recreation and v1 save PASS',flush=True)
