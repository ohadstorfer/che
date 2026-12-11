# Mexico vs Argentina stadium: zoom on the centre of the pitch and move the two field flags,
# enlarged, under the capybaras' feet (feet land on render y 1670 with floor 250).
from PIL import Image, ImageFilter, ImageDraw
import sys
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
# remove the hanging flags (Mexico, Qatar, FIFA, Concacaf, Argentina) behind the title:
# cover them with the stands just left of them, at the same height, with soft edges
# (the stands right of the left truss, used twice)
patch = im.crop((450, 255, 765, 360))
pm = Image.new('L', patch.size, 0); ImageDraw.Draw(pm).rectangle((8, 8, patch.width - 9, patch.height - 9), fill=255)
pm = pm.filter(ImageFilter.GaussianBlur(5))
for x in (755, 1045): im.paste(patch, (x, 255), pm)
S = 1.86                     # render px per source px
X0 = 1040 - 540 / S          # trophy in the middle of the frame
FEET_Y = 1670 / S            # source row under the feet (photo top = render 0)
GROW = float(sys.argv[3]) if len(sys.argv) > 3 else 1.25
def lift(box):
    p = im.crop(box)
    p = p.resize((round(p.width * GROW), round(p.height * GROW)), Image.LANCZOS)
    m = Image.new('L', p.size, 0); ImageDraw.Draw(m).rectangle((10, 10, p.width - 11, p.height - 11), fill=255)
    return p, m.filter(ImageFilter.GaussianBlur(6))
for box, feet_x in (((455, 698, 765, 832), 170), ((1322, 690, 1655, 826), 860)):
    p, m = lift(box)
    cx = X0 + feet_x / S
    im.paste(p, (round(cx - p.width / 2), round(FEET_Y - p.height * 0.6)), m)
W, H = 1080, 1920
crop = im.crop((round(X0), 0, round(X0 + W / S), round(H / S)))
img = crop.resize((W, H), Image.LANCZOS)
# a dark night roof, like the broadcast shots: the top darkens to near black, the lights keep glowing
# (a gamma curve keeps bright pixels bright), fading back to the photo above the stands' LED band
dark = img.point(lambda v: round(255 * (v / 255) ** 3.4 * 0.45)).convert('RGB')
dark = Image.merge('RGB', [c.point(lambda v, k=k: min(255, round(v * k))) for c, k in zip(dark.split(), (0.85, 0.9, 1.15))])
grad = Image.linear_gradient('L').resize((W, 380)).point(lambda v: 255 - v)
m = Image.new('L', (W, H), 0); m.paste(255, (0, 0, W, 340)); m.paste(grad, (0, 340))
Image.composite(dark, img, m).save(out, quality=92)
