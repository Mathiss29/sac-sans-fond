# Convertit les deux images ChatGPT d'une région d'expédition en vrai pixel art.
# python3 tools/convertir-region.py <zone> sol.png decor.png
# → assets/sprites/regions/<zone>/sol.png (tuile qui se répète)
#   assets/sprites/regions/<zone>/decor.png (éléments détourés côte à côte) + decor.json ([x, y, l, h] dans l'ordre de lecture)
import sys, json, os
import numpy as np
from PIL import Image

def degrille(path, lo=5.0, hi=9.0):
    """Retrouve la grille des « gros pixels » et rend 1 pixel par case (couleur médiane)."""
    rgb = np.array(Image.open(path).convert('RGB')).astype(float)
    L = rgb.mean(2)
    dx, dy = np.abs(np.diff(L, axis=1)).sum(0), np.abs(np.diff(L, axis=0)).sum(1)
    z = lambda d, p: (d * np.exp(2j * np.pi * (np.arange(len(d)) % p) / p)).sum() / d.sum()
    p = max(np.arange(lo, hi, 0.01), key=lambda p: abs(z(dx, p)) + abs(z(dy, p)))
    ox = (np.angle(z(dx, p)) / (2 * np.pi) * p) % p; oy = (np.angle(z(dy, p)) / (2 * np.pi) * p) % p
    H, W = L.shape
    xs = np.arange(ox + 0.5, W - 1, p); ys = np.arange(oy + 0.5, H - 1, p)
    out = np.zeros((len(ys) - 1, len(xs) - 1, 3))
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            b = rgb[int(ys[j] + p * 0.25):int(ys[j + 1] - p * 0.25) + 1, int(xs[i] + p * 0.25):int(xs[i + 1] - p * 0.25) + 1].reshape(-1, 3)
            out[j, i] = np.median(b, 0)
    return out, p

def palette(a, n):
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    return np.array(im)

zone = sys.argv[1]
dst = f'assets/sprites/regions/{zone}'; os.makedirs(dst, exist_ok=True)
if sys.argv[2] in ('eau', 'chemin'):   # texture seule : python3 tools/convertir-region.py <zone> eau|chemin image.png
    g, p = degrille(sys.argv[3], 5.0, 14.0); g = palette(g, 32)
    Image.fromarray(g.astype(np.uint8)).save(f'{dst}/{sys.argv[2]}.png')
    print(sys.argv[2], g.shape[1], 'x', g.shape[0], f'(pixel {p:.2f})'); sys.exit()
sol, decor = sys.argv[2:4]

# ---- sol : on coupe une tuile entière et on adoucit les raccords en recollant les bords opposés
g, p = degrille(sol)
g = palette(g, 32)
Image.fromarray(g.astype(np.uint8)).save(f'{dst}/sol.png')
print('sol', g.shape[1], 'x', g.shape[0], f'(pixel {p:.2f})')

# ---- décor : fond gris retiré, éléments séparés (composantes connexes), rangés en ligne
g, p = degrille(decor)
bg = np.median(np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]]), 0)
solid = np.abs(g - bg).sum(2) > 24
g = palette(g, 64)
H, W = solid.shape
lab = np.zeros((H, W), int); n = 0; boxes = []
for y in range(H):
    for x in range(W):
        if solid[y, x] and not lab[y, x]:
            n += 1; st = [(y, x)]; lab[y, x] = n; pts = []
            while st:
                cy, cx = st.pop(); pts.append((cy, cx))
                for yy in range(cy - 2, cy + 3):          # voisinage large : les touffes détachées restent avec leur élément
                    for xx in range(cx - 2, cx + 3):
                        if 0 <= yy < H and 0 <= xx < W and solid[yy, xx] and not lab[yy, xx]:
                            lab[yy, xx] = n; st.append((yy, xx))
            ys, xs = zip(*pts)
            if len(pts) > 30: boxes.append([n, min(xs), min(ys), max(xs) + 1, max(ys) + 1])
# ordre de lecture : par rangées (centre vertical), puis de gauche à droite
boxes.sort(key=lambda b: (b[4] + b[2]) / 2)
rows = []
for b in boxes:
    if rows and abs((b[2] + b[4]) / 2 - np.mean([(r[2] + r[4]) / 2 for r in rows[-1]])) < 18: rows[-1].append(b)
    else: rows.append([b])
order = [b for r in rows for b in sorted(r, key=lambda b: b[1])]
tw = sum(b[3] - b[1] + 1 for b in order); th = max(b[4] - b[2] for b in order)
atlas = np.zeros((th, tw, 4), np.uint8); meta = []; x0 = 0
for k, x1, y1, x2, y2 in order:
    m = lab[y1:y2, x1:x2] == k
    atlas[:y2 - y1, x0:x0 + x2 - x1, :3] = g[y1:y2, x1:x2]
    atlas[:y2 - y1, x0:x0 + x2 - x1, 3] = m * 255
    meta.append([x0, 0, x2 - x1, y2 - y1]); x0 += x2 - x1 + 1
Image.fromarray(atlas, 'RGBA').save(f'{dst}/decor.png')
json.dump(meta, open(f'{dst}/decor.json', 'w'))
print('décor', len(meta), 'éléments', [m[2:] for m in meta], f'(pixel {p:.2f})')
