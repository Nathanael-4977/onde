"""Fabrique les icônes d'Onde (python outils/icones.py)."""
from PIL import Image, ImageDraw, ImageFilter
import math, os

def icone(taille, marge=0.0):
    S = taille * 4  # dessin en grand, puis réduction pour des bords lisses
    img = Image.new('RGB', (S, S), '#050b0e')
    px = img.load()
    for y in range(S):
        for x in range(S):
            t = y / S
            # ciel nocturne qui s'éclaircit vers une lueur chaude en bas
            r = int(6 + 40 * t ** 2.2)
            g = int(12 + 18 * t ** 2)
            b = int(20 + 28 * t)
            d = math.hypot(x - S * .5, y - S * .82) / S
            k = max(0, 1 - d / .55) ** 2
            px[x, y] = (min(255, r + int(200 * k)), min(255, g + int(90 * k)), min(255, b + int(50 * k)))
    lueur = Image.new('L', (S, S), 0)
    dl = ImageDraw.Draw(lueur)
    z = S * (1 - 2 * marge)
    o = S * marge
    pts = []
    for i in range(1200):
        u = i / 1199
        X = o + z * (.16 + .68 * u)
        Y = o + z * (.52 - .13 * math.sin(u * math.pi * 3.2))
        pts.append((X, Y))
    rr = z * .0375
    for p in pts:  # pinceau rond : un disque à chaque point, pour un trait lisse
        dl.ellipse([p[0] - rr, p[1] - rr, p[0] + rr, p[1] + rr], fill=255)
    halo = lueur.filter(ImageFilter.GaussianBlur(S * .03))
    img = Image.composite(Image.new('RGB', (S, S), '#ffb48a'), img, halo.point(lambda v: int(v * .55)))
    img = Image.composite(Image.new('RGB', (S, S), '#fff6ee'), img, lueur)
    return img.resize((taille, taille), Image.LANCZOS)

dossier = os.path.join(os.path.dirname(__file__), '..', 'icones')
for t in (180, 192, 512):
    icone(t, .06).save(os.path.join(dossier, f'icone-{t}.png'), optimize=True)
icone(512, .16).save(os.path.join(dossier, 'icone-maskable-512.png'), optimize=True)
print('ok')
