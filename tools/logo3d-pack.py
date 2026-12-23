# ย่อผลเรนเดอร์จาก logo3d.py เป็นไฟล์เว็บ + ไอคอนแอป (ต้องมี Pillow)
import os, sys
from PIL import Image
src, root = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'images', 'logo'); os.makedirs(out, exist_ok=True)
L = ['ticks', 'hammer', 'box', 'hat', 'cord', 'mark', 'nut']
im = {k: Image.open(f'{src}/{k}.png').convert('RGBA') for k in L}
W, H = im['mark'].size
def save(i, name): i.save(os.path.join(out, name + '.webp'), quality=88, alpha_quality=92, method=6)
for k in L[:-1]: save(im[k].resize((600, round(H * 600 / W)), Image.LANCZOS), k)
f = [Image.open(f'{src}/spin{i:02d}.png').convert('RGBA') for i in range(16)]
w = 100; h = round(f[0].height * w / f[0].width)
strip = Image.new('RGBA', (w * 16, h), (0, 0, 0, 0))
for i, x in enumerate(f): strip.paste(x.resize((w, h), Image.LANCZOS), (i * w, 0))
save(strip, 'nut')
full = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for k in L: full.alpha_composite(im[k])
save(full.resize((600, round(H * 600 / W)), Image.LANCZOS), 'full')
small = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for k in ('mark', 'nut'): small.alpha_composite(im[k])
small = small.crop(small.getbbox())
s = small.copy(); s.thumbnail((200, 200), Image.LANCZOS); save(s, 'mark-small')
for n in (180, 512):
    c = Image.new('RGBA', (n, n), (255, 255, 255, 255)); s = small.copy(); s.thumbnail((n, round(n * .72)), Image.LANCZOS)
    c.alpha_composite(s, ((n - s.width) // 2, (n - s.height) // 2)); c.convert('RGB').save(os.path.join(root, f'icon-{n}.png'), optimize=True)
print(W, H, f[0].size, {x: os.path.getsize(os.path.join(out, x)) for x in sorted(os.listdir(out))})
