"""Render both distributions with fixed vehicle, camera, LOW, viewport and motion.
Usage: python3 tests/compare_releases.py /path/to/c52e80a-worktree
"""
import functools
import json
import shutil
import sys
import threading
from contextlib import ExitStack
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

release = Path(__file__).resolve().parents[1]
output = release / 'docs' / 'comparison'
output.mkdir(exist_ok=True)
scenes = {
    'taxi': dict(driver='mara', menu=True),
    'riviera': dict(driver='mara', x=0, z=-92, yaw=0),
    'downtown': dict(driver='nico', x=0, z=24, yaw=0),
}
with ExitStack() as stack, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                 args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    versions = []
    for label, root in [('3.0', Path(sys.argv[1]).resolve()), ('4.0', release)]:
        server = ThreadingHTTPServer(('127.0.0.1',0), functools.partial(SimpleHTTPRequestHandler,directory=str(root)))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        stack.callback(server.server_close)
        stack.callback(server.shutdown)
        context = browser.new_context(viewport={'width':1100,'height':650}, reduced_motion='reduce')
        context.add_init_script("localStorage.setItem('cab-quality','low');localStorage.setItem('cab-sound','false')")
        page = context.new_page()
        page.goto(f'http://127.0.0.1:{server.server_port}/?qa=1')
        page.wait_for_function("window.__cabQA?.snapshot().renderer?.readyDriver==='mara'",timeout=120000)
        page.evaluate('__cabQA.showroomAngle?.(-.58)')
        versions.append(json.loads((root/'dist/build.json').read_text())['hash'])
        for name, pose in scenes.items():
            n=page.evaluate('__cabQA.snapshot().renderer.frames')
            page.evaluate('(s)=>__cabQA.scene(s)',pose)
            page.wait_for_function('([n,id])=>__cabQA.snapshot().renderer.frames>n+3 && __cabQA.snapshot().renderer.readyDriver===id',arg=[n,pose['driver']],timeout=120000)
            page.evaluate('keep=>__cabQA.freeze(keep)',bool(pose.get('menu')))
            page.screenshot(path=str(output/f'{name}-{label}.png'))
        context.close()
    browser.close()
sheet=Image.new('RGB',(1100,3*355),(16,40,47))
draw=ImageDraw.Draw(sheet)
for row,name in enumerate(scenes):
    for col,label in enumerate(['3.0','4.0']):
        with Image.open(output/f'{name}-{label}.png') as image:
            sheet.paste(image.resize((550,325),Image.Resampling.LANCZOS),(col*550,row*355+30))
        draw.text((col*550+12,row*355+9),f'{label}   /   {name.upper()}',fill='#ffe5af')
sheet.save(output/'palm-bay.jpg',quality=91)
(output/'poses.json').write_text(json.dumps({'builds':versions,'viewport':[1100,650],'profile':'low','reducedMotion':True,'garageRotationY':-.58,'scenes':scenes},indent=2))
