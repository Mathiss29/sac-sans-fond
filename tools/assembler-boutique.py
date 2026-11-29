# Assemble les icônes de la boutique et de l'interface (planches ChatGPT 4×3, converties par
# convertir-planche-ennemis.py avec la taille de pixel 7 : bandes r1 r2 r3 de 4 images)
# en une planche de cases 48×48 : articles (0 à 11) puis icônes d'interface (12 à 23).
# Usage : python3 tools/assembler-boutique.py dossier_articles dossier_icones
import sys
import numpy as np
from PIL import Image

C = 48
cells = []
for d in sys.argv[1:3]:
    for r in ('r1', 'r2', 'r3'):
        band = np.array(Image.open(f'{d}/{r}.png').convert('RGBA'))
        cw = band.shape[1] // 4
        for k in range(4):
            im = band[:, k * cw:(k + 1) * cw]
            ys, xs = np.where(im[..., 3] > 0)
            cells.append(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
out = np.zeros((C, C * len(cells), 4), np.uint8)
for i, im in enumerate(cells):
    h, w = im.shape[:2]
    assert h <= C and w <= C, (i, h, w)
    y, x = (C - h) // 2, i * C + (C - w) // 2
    out[y:y + h, x:x + w] = im
Image.fromarray(out).save('assets/sprites/icones/boutique.png')
print(len(cells), 'icônes')
