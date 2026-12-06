"""Real Chromium/WebGL captures. Posed shots are labeled; no concept imagery.
CAB_QA_FAST=1 limits captures to the six districts, four taxis, title and mobile.
"""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import os,json,shutil,time,base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];os.chdir(root)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet);Thread(target=server.serve_forever,daemon=True).start()
out=root/'docs/captures';out.mkdir(parents=True,exist_ok=True)
report={'build':json.loads((root/'dist/build.json').read_text())['hash'],'renderer':'Chromium / SwiftShader (software WebGL2)','captures':[],'errors':[],'notes':['Scene setup uses the explicit ?qa=1 route and the real renderer. Posed drift/turbo frames are not playthrough acceptance.','No physical GPU FPS inferred from CPU submission times.']}
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=None if os.environ.get('CAB_BUNDLED_CHROMIUM') else shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  context=browser.new_context(viewport={'width':1100,'height':650})
  context.add_init_script("try{localStorage.setItem('cab-quality','low');localStorage.setItem('cab-sound','false')}catch{}")
  page=context.new_page();page.set_default_timeout(120000)
  page.on('pageerror',lambda e: report['errors'].append(str(e)))
  page.on('console',lambda m: report['errors'].append(m.text) if m.type=='error' else None)
  page.goto(f'http://127.0.0.1:{server.server_port}/?qa=1',timeout=120000)
  page.wait_for_function("window.__cabQA?.snapshot().renderer?.readyDriver==='mara'")
  texture_dir=root/'assets/textures';texture_dir.mkdir(parents=True,exist_ok=True)
  for texture in page.evaluate('__cabQA.textures()'):
   (texture_dir/(texture['name']+'.png')).write_bytes(base64.b64decode(texture['data'].split(',',1)[1]))
  def shot(name,setup=None,keep=False,advance=None):
   if setup is not None:page.evaluate('(s)=>__cabQA.scene(s)',setup)
   start=page.evaluate('__cabQA.snapshot().renderer.frames')
   driver=page.evaluate('__cabQA.snapshot().state.driver.id')
   page.wait_for_function('(a)=>__cabQA.snapshot().renderer.frames>a[0]+1 && __cabQA.snapshot().renderer.readyDriver===a[1]',arg=[start,driver])
   if advance:page.evaluate('(a)=>__cabQA.advance(a[0],a[1])',advance);start=page.evaluate('__cabQA.snapshot().renderer.frames');page.wait_for_function('(n)=>__cabQA.snapshot().renderer.frames>n',arg=start)
   page.evaluate('(keep)=>__cabQA.freeze(keep)',keep)
   page.screenshot(path=str(out/(name+'.png')),timeout=120000)
   stats=page.evaluate('__cabQA.snapshot().renderer');assert stats['loadError'] is None,stats
   report['captures'].append({'file':name+'.png','setup':setup,'profile':page.locator('#quality').input_value(),'stats':stats})
   print(name,stats,flush=True)
  shot('title',keep=True)
  page.locator('#garageToggle').click();shot('garage',{'menu':True},True);page.locator('#garageToggle').click()
  for driver in ['mara','nico','lola','kai']:shot('taxi-'+driver,{'driver':driver,'menu':True},True)
  # A second angle for each body, using the same orbit control as the garage.
  page.locator('#garageToggle').click()
  for driver in ['mara','nico','lola','kai']:
   page.locator('#orbitNext').evaluate('(b)=>{b.click();b.click();b.click()}')
   shot('rear-'+driver,{'driver':driver,'menu':True},True)
   page.locator('#orbitBack').evaluate('(b)=>{b.click();b.click();b.click()}')
  page.locator('#garageToggle').click()
  # The driving road and camera face toward each district, preserving main's topology.
  for name,z in [('altos',-150),('riviera',-92),('comercial',-34),('downtown',24),('sunset',82),('puerto',150)]:shot('district-'+name,{'x':0,'z':z,'yaw':0})
  if not os.environ.get('CAB_QA_FAST'):
   near=page.evaluate('__cabQA.snapshot().state.traffic.slice().sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0]')
   import math
   shot('traffic',{'x':near['x']-math.sin(near['yaw'])*9,'z':near['z']+math.cos(near['yaw'])*9,'yaw':near['yaw']})
   shot('pedestrians',{'x':-29,'z':-58,'yaw':math.pi/2})
   pose=page.evaluate('__cabQA.portrait()');page.screenshot(path=str(out/'pedestrian-close.png'))
   report['captures'].append({'file':'pedestrian-close.png','setup':pose,'profile':'low','stats':page.evaluate('__cabQA.snapshot().renderer')})
   shot('coast',{'x':0,'z':172,'yaw':3.14159265359})
   shot('ramp',{'x':-145,'z':-81,'yaw':0,'v':18})
   shot('jump',{'x':-145,'z':-93,'yaw':0,'air':2.8,'v':20})
   shot('drift',{'x':0,'z':-5,'v':23},advance=[45,{'throttle':1,'steer':.5,'drift':True}])
   shot('turbo',{'x':0,'z':-5,'v':22},advance=[4,{'throttle':1,'boost':True}])
   shot('pickup',{'x':0,'z':-29},advance=[1,{}])
   assert page.evaluate('__cabQA.snapshot().state.job !== null')
   # Actual simulation expiry for a complete result screen.
   shot('results',{'mode':'arcade'},True,advance=[11000,{}])
   for quality in ['medium','high','ultra']:
    page.evaluate('(q)=>{document.querySelector("#quality").value=q;document.querySelector("#quality").dispatchEvent(new Event("change"))}',quality)
    shot('profile-'+quality,{'x':0,'z':-5})
    if quality=='high':shot('comparison-high-nico',{'driver':'nico','x':0,'z':-5})
  page.evaluate('()=>{document.querySelector("#quality").value="low";document.querySelector("#quality").dispatchEvent(new Event("change"))}')
  mobile=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
  mobile.add_init_script("try{localStorage.setItem('cab-quality','low');localStorage.setItem('cab-sound','false')}catch{}")
  page=mobile.new_page();page.set_default_timeout(120000);page.on('pageerror',lambda e: report['errors'].append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/?qa=1');page.wait_for_function("window.__cabQA?.snapshot().renderer?.readyDriver==='mara'")
  shot('mobile-menu',{'menu':True},True)
  # Coarse pointer media emulation uses a separate context.
  page.emulate_media(reduced_motion='reduce')
  shot('mobile-hud',{'x':0,'z':-5})
  assert not report['errors'],report['errors']
  browser.close()
finally:
 server.shutdown();(out/'metrics.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('Visual capture gate PASS',flush=True)
