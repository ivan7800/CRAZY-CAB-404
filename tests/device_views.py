"""Render target viewports and exercise the mobile touch buttons in Chromium."""
import base64
import json
import shutil
import threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'docs'/'captures'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  for tag,width,height,quality,touch in [('1080p',1920,1080,'medium',False),('deck-size',1280,800,'low',False),('touch',390,844,'low',True),('1440p',2560,1440,'high',False)]:
   context=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
   context.add_init_script(f"localStorage.setItem('cab-quality','{quality}');localStorage.setItem('cab-sound','false')")
   page=context.new_page();page.set_default_timeout(120000);errors=[]
   page.on('pageerror',lambda error:errors.append(str(error)))
   page.goto(f'http://127.0.0.1:{server.server_port}/?qa=1',timeout=120000)
   page.wait_for_function("window.__cabQA?.snapshot().renderer?.readyDriver==='mara'")
   if touch:
    page.locator('#settingsToggle').click()
    page.select_option('#actions','swapped')
    page.locator('#settingsToggle').click()
   page.locator('[data-mode=free]').click()
   if touch:
    cdp=context.new_cdp_session(page)
    bounds=page.locator('[data-key=ArrowUp]').bounding_box()
    point={'x':bounds['x']+bounds['width']/2,'y':bounds['y']+bounds['height']/2}
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]})
    page.wait_for_function('Number(document.querySelector("#speed").textContent)>5')
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    assert page.evaluate("localStorage.getItem('cab-action-order')")== 'swapped'
   start=page.evaluate('__cabQA.snapshot().renderer.frames')
   page.wait_for_function('(n)=>__cabQA.snapshot().renderer.frames>=n+4',arg=start)
   page.evaluate('__cabQA.freeze()');stats=page.evaluate('__cabQA.snapshot().renderer')
   assert stats['loadError'] is None and not errors,(stats,errors)
   image=page.locator('#game').evaluate('(c)=>[c.width,c.height]')
   results.append(dict(viewport=[width,height],buffer=image,profile=quality,touchInput=touch,stats=stats))
   (out/'device-views.json').write_text(json.dumps(results,indent=2))
   # Capture the frozen compositor surface directly at the target viewport.
   capture=context.new_cdp_session(page).send('Page.captureScreenshot',{'format':'jpeg','quality':84,'captureBeyondViewport':False})
   (out/f'screen-{tag}.jpg').write_bytes(base64.b64decode(capture['data']))
   print(tag,image,flush=True)
   context.close()
  browser.close()
finally:
 server.shutdown();server.server_close()
(out/'device-views.json').write_text(json.dumps(results,indent=2))
