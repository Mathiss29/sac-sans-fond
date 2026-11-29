#!/usr/bin/env python3
"""Illustration ChatGPT -> illustration de carte (88 x 96 pixels).

Usage : python3 tools/convertir-illustration-carte.py <id de carte> <image.png> [décalage vertical]
Recadre au format de la carte (88:96, centré, décalage optionnel vers le bas en pixels de l'image source),
réduit à la grille de la carte, limite la palette, écrit assets/sprites/cartes/art/<id>.png
et ajoute la carte à CARD_ART dans src/cards.js.
"""
import re
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
W, H = 88, 96


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cid, src = sys.argv[1], sys.argv[2]
    dy = int(sys.argv[3]) if len(sys.argv) > 3 else 60
    cards = (ROOT / 'src/cards.js').read_text(encoding='utf-8')
    if not re.search(r"\['" + re.escape(cid) + r"', '", cards):
        sys.exit(f'Carte inconnue : {cid}')
    im = Image.open(src).convert('RGB')
    w, h = im.size
    if w / h > W / H:   # trop large : on coupe les côtés
        cw = round(h * W / H)
        box = ((w - cw) // 2, 0, (w - cw) // 2 + cw, h)
    else:               # trop haut : on coupe en haut et en bas (un peu plus en haut)
        ch = round(w * H / W)
        y0 = max(0, min(h - ch, (h - ch) // 2 + dy))
        box = (0, y0, w, y0 + ch)
    art = im.crop(box).resize((W, H), Image.BOX).quantize(48, dither=0).convert('RGB')
    out = ROOT / 'assets/sprites/cartes/art' / f'{cid}.png'
    out.parent.mkdir(parents=True, exist_ok=True)
    art.save(out, optimize=True)
    m = re.search(r"export const CARD_ART = new Set\(\[(.*?)\]\);", cards)
    ids = [s.strip().strip("'") for s in m.group(1).split(',') if s.strip()]
    if cid not in ids:
        ids.append(cid)
        cards = cards.replace(m.group(0), "export const CARD_ART = new Set([" + ', '.join(f"'{i}'" for i in ids) + "]);")
        (ROOT / 'src/cards.js').write_text(cards, encoding='utf-8')
    print(f'{out.relative_to(ROOT)} ({len(ids)} illustrations)')


if __name__ == '__main__':
    main()
