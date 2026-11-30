#!/usr/bin/env python3
# App icon: a cream letter tile "Y" wearing a gold crown on a deep violet square.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent / 'icons'; R.mkdir(exist_ok=True)
def font(sz):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']:
        try: return ImageFont.truetype(f, sz)
        except Exception: pass
    return ImageFont.load_default()
def draw(size, pad, rounded=True):
    S = 1024; im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    bg = Image.new('RGBA', (S, S)); bd = ImageDraw.Draw(bg)
    for y in range(S):
        t = y / S; bd.line([(0, y), (S, y)], fill=(int(46 + (15 - 46) * t), int(36 + (17 - 36) * t), int(110 + (48 - 110) * t), 255))
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, S, S], radius=230 if rounded else 0, fill=255)
    im.paste(bg, (0, 0), mask)
    p = int(S * pad); x0, y0, x1, y1 = p, p + int(S * .06), S - p, S - p + int(S * .06); w = x1 - x0
    sh = Image.new('RGBA', (S, S), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([x0 + 8, y0 + 30, x1 + 8, y1 + 30], radius=int(w * .16), fill=(0, 0, 0, 120)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([x0, y0, x1, y1], radius=int(w * .16), fill=(201, 154, 82, 255))
    d.rounded_rectangle([x0, y0, x1, y1 - int(w * .06)], radius=int(w * .16), fill=(248, 226, 178, 255))
    f = font(int(w * .62)); bb = d.textbbox((0, 0), 'Y', font=f)
    d.text((x0 + (w - (bb[2] - bb[0])) / 2 - bb[0], y0 + (w - (bb[3] - bb[1])) / 2 - bb[1] - w * .03), 'Y', font=f, fill=(58, 42, 26, 255))
    f2 = font(int(w * .16)); d.text((x1 - w * .2, y1 - w * .28), '4', font=f2, fill=(58, 42, 26, 255))
    # crown
    cx, cy, cw = (x0 + x1) / 2, y0 - w * .02, w * .62
    pts = [(cx - cw / 2, cy), (cx - cw / 2 + cw * .06, cy - w * .26), (cx - cw * .2, cy - w * .1), (cx, cy - w * .34), (cx + cw * .2, cy - w * .1), (cx + cw / 2 - cw * .06, cy - w * .26), (cx + cw / 2, cy)]
    d.polygon(pts, fill=(255, 203, 69, 255), outline=(201, 141, 18, 255), width=12)
    for (px, py), col in zip([pts[1], pts[3], pts[5]], [(76, 195, 255), (255, 95, 162), (47, 211, 154)]):
        r = w * .045; d.ellipse([px - r, py - r, px + r, py + r], fill=col + (255,))
    return im.resize((size, size), Image.LANCZOS)
draw(192, .2).save(R / 'icon-192.png'); draw(512, .2).save(R / 'icon-512.png'); draw(180, .2).save(R / 'apple-touch-icon.png')
draw(512, .27, rounded=False).save(R / 'icon-maskable-512.png')
print('icons ok')
