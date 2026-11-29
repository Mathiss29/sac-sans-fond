"""Police « Chiffres » : chiffres pixel lisibles, posés sur la grille de Pixelify Sans.

Pixelify Sans dessine le 7 avec une barre droite verticale : en petit, il se lit
comme un 1 (« +17 % » devient « +11 % »). Cette police ne contient que les
chiffres et le signe %, et passe devant Pixelify Sans grâce à unicode-range.
Usage : python3 tools/construire-chiffres.py  (fontTools + brotli)
"""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import os

GLYPHES = {
    'zero':    ('0', ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']),
    'one':     ('1', ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###']),
    'two':     ('2', ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####']),
    'three':   ('3', ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.']),
    'four':    ('4', ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.']),
    'five':    ('5', ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.']),
    'six':     ('6', ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.']),
    'seven':   ('7', ['#####', '....#', '...#.', '..#..', '..#..', '..#..', '..#..']),
    'eight':   ('8', ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.']),
    'nine':    ('9', ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..']),
    'percent': ('%', ['##....#', '##...#.', '....#..', '...#...', '..#....', '.#...##', '#....##']),
}

PX, Y0, PY = 93, -12, 91.86   # grille de Pixelify Sans (5 × 7 pixels, 1000 u/em)
ADV = {'d': (586, 603), '1': (404, 426), '%': (867, 876)}   # chasses de Pixelify Sans en 400 et en 700
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'fonts')


def build(weight):
    t = (weight - 400) / 300          # 0 en normal, 1 en gras (comme Pixelify 400 → 700)
    ex, ey = 3 + 18 * t, 3 + 10 * t   # chaque pixel déborde un peu : pas de couture, plus épais en gras
    glyphs, metrics, cmap = {'.notdef': TTGlyphPen(None).glyph(), 'space': TTGlyphPen(None).glyph()}, {'.notdef': (500, 0), 'space': (300, 0)}, {32: 'space'}
    for name, (ch, rows) in GLYPHES.items():
        w = len(rows[0])
        # mêmes chasses que Pixelify Sans à ce poids : les textes se coupent aux mêmes endroits qu'avant
        a400, a700 = ADV.get(ch, ADV['d'])
        adv = round(a400 + (a700 - a400) * t)
        x0 = (adv - w * PX) / 2
        pen = TTGlyphPen(None)
        for r, row in enumerate(rows):
            yb, yt = Y0 + (6 - r) * PY - ey, Y0 + (7 - r) * PY + ey
            c = 0
            while c < len(row):          # un rectangle par suite de pixels allumés
                if row[c] != '#':
                    c += 1; continue
                d = c
                while d < len(row) and row[d] == '#': d += 1
                xl, xr = x0 + c * PX - ex, x0 + d * PX + ex
                for p in ((xl, yb), (xl, yt), (xr, yt), (xr, yb)):   # sens horaire (TrueType)
                    (pen.moveTo if p == (xl, yb) else pen.lineTo)((round(p[0]), round(p[1])))
                pen.closePath()
                c = d
        glyphs[name] = pen.glyph()
        metrics[name] = (adv, round(x0 - ex))
        cmap[ord(ch)] = name
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=920, descent=-280)
    fb.setupNameTable({'familyName': 'Chiffres SSF', 'styleName': str(weight)})
    fb.setupOS2(sTypoAscender=920, sTypoDescender=-280, usWinAscent=920, usWinDescent=280, usWeightClass=weight)
    fb.setupPost()
    fb.font.flavor = 'woff2'
    fb.save(os.path.join(OUT, f'chiffres-{weight}.woff2'))


for w in (400, 500, 600, 700):
    build(w)
print('ok')
