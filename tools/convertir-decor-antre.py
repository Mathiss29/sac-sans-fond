# Convertit une image de salle (ChatGPT) en vrai pixel art pour le jeu.
# python3 tools/convertir-decor-antre.py image.png <thème> [couleurs=64]
# Trouve tout seul la taille des « gros pixels » de l'image, prend la couleur médiane de chacun,
# réduit la palette → assets/sprites/antres/<thème>.png (1 pixel = 1 pixel d'art).
import sys
import numpy as np
from PIL import Image
src, theme = sys.argv[1], sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 64
rgb = np.array(Image.open(src).convert('RGB')).astype(float)
L = rgb.mean(2)

# pixels carrés : une seule période pour x et y (entre 5 et 9 px, ce que sort ChatGPT), phase propre à chaque axe
dx, dy = np.abs(np.diff(L, axis=1)).sum(0), np.abs(np.diff(L, axis=0)).sum(1)
def z(d, p): return (d * np.exp(2j * np.pi * (np.arange(len(d)) % p) / p)).sum() / d.sum()
lo, hi = (float(a) for a in (sys.argv[4], sys.argv[5])) if len(sys.argv) > 5 else (5.0, 9.0)
best = max(np.arange(lo, hi, 0.01), key=lambda p: abs(z(dx, p)) + abs(z(dy, p)))
px = py = best
ox = (np.angle(z(dx, px)) / (2 * np.pi) * px) % px; oy = (np.angle(z(dy, py)) / (2 * np.pi) * py) % py
H, W = L.shape
xs = np.arange(ox + 0.5, W - 1, px); ys = np.arange(oy + 0.5, H - 1, py)
out = np.zeros((len(ys) - 1, len(xs) - 1, 3), np.uint8)
for j in range(len(ys) - 1):
    for i in range(len(xs) - 1):
        b = rgb[int(ys[j] + py * 0.25):int(ys[j + 1] - py * 0.25) + 1, int(xs[i] + px * 0.25):int(xs[i + 1] - px * 0.25) + 1].reshape(-1, 3)
        out[j, i] = np.median(b, 0)
im = Image.fromarray(out).quantize(N, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
im.save(f'assets/sprites/antres/{theme}.png')
print(theme, im.size, f'pixel {px:.2f}x{py:.2f}')
