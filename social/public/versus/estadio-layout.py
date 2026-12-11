# Lays the stadium photo out so the flags sit under the capybaras' feet; sky above is extended.
from PIL import Image, ImageFilter
import sys
src, out = sys.argv[1], sys.argv[2]
S, X0, Y0 = 1.2, 150, -262   # feet (render y 1670) land on source row 1130   # scale; source x at left edge; source y at top edge
im = Image.open(src).convert('RGB')
# cover the 'Launchpad' tooltip from the screenshot with the patch just left of it
im.paste(im.crop((105, 1318, 305, 1390)), (305, 1318))
W, H = 1080, 1920
ph = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
px, py = round(-X0 * S), round(-Y0 * S)
# sky: the photo's top band, blurred flat, stretched up, a touch deeper at the very top
band = ph.crop((-px, 0, -px + W, 40)).filter(ImageFilter.GaussianBlur(60)).resize((W, 1))
canvas = Image.new('RGB', (W, H))
for y in range(py + 2):
    k = 1 - 0.18 * (1 - y / max(1, py))
    row = band.point(lambda v: int(v * k))
    canvas.paste(row, (0, y))
canvas.paste(ph, (px, py))
# feather the seam
seam = 70
sky = Image.new('RGB', (W, seam)); [sky.paste(band, (0, i)) for i in range(seam)]
mask = Image.linear_gradient('L').resize((W, seam)).point(lambda v: 255 - v)
canvas.paste(sky, (0, py), mask)
canvas.save(out, quality=92)
