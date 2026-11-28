# Convertit une image de salle (ChatGPT, 1536x1024) en vrai pixel art pour le jeu.
# python3 tools/convertir-decor-antre.py image.png <thème> [largeur=480] [couleurs=48]
# → assets/sprites/antres/<thème>.png (1 pixel = 1 pixel d'art ; le jeu l'agrandit sans flou).
import sys
from PIL import Image, ImageFilter
src, theme = sys.argv[1], sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 480
N = int(sys.argv[4]) if len(sys.argv) > 4 else 48
im = Image.open(src).convert('RGB')
H = round(im.height * W / im.width)
# réduction par blocs (la couleur la plus fréquente du bloc garde les contours nets)
small = im.filter(ImageFilter.ModeFilter(3)).resize((W, H), Image.Resampling.BOX)
small = small.filter(ImageFilter.UnsharpMask(1, 60, 2))
out = small.quantize(N, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
out.save(f'assets/sprites/antres/{theme}.png')
print(theme, out.size)
