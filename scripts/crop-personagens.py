# Recorta as poses das pranchas de personagens e retira o fundo (preenchimento a partir das margens).
# Uso: python3 scripts/crop-personagens.py
# Nota: as poses bracos, aponta, telemovel, polegar e pensa da formadora vêm dos recortes enviados por Leslie (assets/personagens/formadora-*.png).
from PIL import Image, ImageDraw
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'assets/personagens')
OUT = os.path.join(ROOT, 'public/personagens')
CROPS = {
  'formadora-planche.webp': {
    'formadora-corpo': (0, 0, 300, 1015), 'formadora-busto': (395, 0, 822, 386), 'formadora-tresquartos': (915, 0, 1256, 386),
    'formadora-neutra': (336, 400, 536, 652), 'formadora-sorriso': (546, 400, 726, 652), 'formadora-explica': (736, 400, 958, 652),
    'formadora-surpresa': (962, 400, 1136, 652),

  },
  'formador-planche-a.webp': {
    'formador-corpo': (0, 0, 320, 990), 'formador-busto': (425, 0, 892, 384),
    'formador-neutro': (318, 405, 506, 634), 'formador-sorriso': (516, 405, 698, 634), 'formador-explica': (702, 405, 912, 634),
    'formador-surpresa': (916, 405, 1112, 634), 'formador-pensa': (1118, 405, 1312, 634), 'formador-polegar': (1316, 405, 1536, 634),
    'formador-telemovel': (330, 652, 660, 1015), 'formador-aponta': (718, 652, 1010, 1015), 'formador-bracos': (1028, 652, 1536, 1015),
  },
}
def clear_bg(im, tol=22):
    im = im.convert('RGBA'); w, h = im.size
    bg = im.getpixel((2, 2))[:3]
    mask = Image.new('L', (w, h), 0)
    px = im.load(); seen = bytearray(w * h); stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while stack:
        x, y = stack.pop()
        i = y * w + x
        if seen[i]: continue
        seen[i] = 1
        r, g, b, a = px[x, y]
        if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > tol: continue
        px[x, y] = (r, g, b, 0)
        if x > 0: stack.append((x - 1, y))
        if x < w - 1: stack.append((x + 1, y))
        if y > 0: stack.append((x, y - 1))
        if y < h - 1: stack.append((x, y + 1))
    return im
for src, crops in CROPS.items():
    sheet = Image.open(os.path.join(SRC, src))
    for name, box in crops.items():
        im = clear_bg(sheet.crop(box))
        bbox = im.getbbox(); im = im.crop(bbox) if bbox else im
        im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=82, method=6)
        print(name, im.size, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')
