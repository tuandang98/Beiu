"""Generate deterministic Mầm Nhỏ PNG app icons using only Python stdlib."""
from pathlib import Path
import math, struct, zlib

ROOT = Path(__file__).resolve().parent.parent

def inside_round_rect(x, y, size, radius):
    cx = min(max(x, radius), size - radius)
    cy = min(max(y, radius), size - radius)
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2

def ellipse(x, y, cx, cy, rx, ry, angle):
    c, s = math.cos(angle), math.sin(angle)
    dx, dy = x - cx, y - cy
    return ((dx*c + dy*s) / rx) ** 2 + ((-dx*s + dy*c) / ry) ** 2 <= 1

def segment(x, y, x1, y1, x2, y2, width):
    dx, dy = x2-x1, y2-y1
    t = max(0, min(1, ((x-x1)*dx + (y-y1)*dy) / (dx*dx + dy*dy)))
    return (x-(x1+t*dx))**2 + (y-(y1+t*dy))**2 <= (width/2)**2

def render(size):
    scale = 3
    n = size * scale
    rows = []
    colors = {'green':(91,121,104), 'cream':(255,253,249), 'leaf':(220,233,216), 'gold':(245,233,189)}
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            samples = []
            for sy in range(scale):
                for sx in range(scale):
                    x=(px+(sx+.5)/scale)/size*512; y=(py+(sy+.5)/scale)/size*512
                    col = colors['green']
                    if ellipse(x,y,205,216,81,42,.72): col=colors['leaf']
                    if ellipse(x,y,307,190,72,37,-.68): col=colors['gold']
                    if segment(x,y,256,220,256,368,27) or segment(x,y,191,371,321,371,27): col=colors['cream']
                    samples.append(col if len(col)==4 else (*col,255))
            row.extend(sum(c[i] for c in samples)//len(samples) for i in range(4))
        rows.append(bytes(row))
    raw=b''.join(rows)
    def chunk(kind,data): return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')

out=ROOT/'icons'; out.mkdir(exist_ok=True)
for size in (180,192,512):
    (out/f'icon-{size}.png').write_bytes(render(size))
    print(f'generated icon-{size}.png')
