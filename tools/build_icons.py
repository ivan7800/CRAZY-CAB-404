"""Original raster PWA icons. No external dependencies."""
from pathlib import Path
import struct,zlib,math
root=Path(__file__).resolve().parents[1]
def chunk(name,data):
    return struct.pack('>I',len(data))+name+data+struct.pack('>I',zlib.crc32(name+data)&0xffffffff)
def pixel(x,y):
    # Square navy backdrop; yellow taxi with roof sign, glass, stripes and wheels.
    c=(16,34,49)
    if 75<=x<=437 and 246<=y<=365: c=(255,202,40)
    if 130<=x<=382 and 220<=y<246: c=(255,202,40)
    if 220<=x<=326 and 136<=y<220: c=(255,202,40)
    if 220-(y-136)*.96<=x<=326+(y-136)*.67 and 136<=y<220: c=(255,202,40)
    if 232-(y-154)*.78<=x<=315+(y-154)*.55 and 154<=y<211: c=(67,109,136)
    if 239<=x<=318 and 105<=y<=135: c=(255,241,186)
    if 85<=x<=425 and 290<=y<=307: c=(255,241,186) if int((x-85)/22)%2==0 else (38,53,62)
    for cx in (158,378):
        d=(x-cx)**2+(y-362)**2
        if d<=52**2:c=(38,53,62)
        if d<=22**2:c=(185,201,204)
    return bytes(c)
for n in (192,512):
    raw=b''.join(b'\0'+b''.join(pixel((x+.5)*512/n,(y+.5)*512/n) for x in range(n)) for y in range(n))
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
    (root/f'icon-{n}.png').write_bytes(png)
