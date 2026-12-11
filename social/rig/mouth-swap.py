# Puts the talking mouth of one Pancho clip onto another clip of the same drawing.
#   python3 rig/mouth-swap.py <target frames dir> <source frames dir> <out frames dir> [--plan plan.json] [--debug]
# Without --plan: frame i of the target gets frame i of the source.
# With --plan {"total": N, "fps": 30, "speak": [[a, b], ...], "tgtFrames": n, "srcFps": 24}: renders a
# long take of N frames: the target ping-pongs (its head keeps moving), the mouth talks inside the
# speak windows and rests on a closed-mouth source frame between them.
# Two points are tracked in each clip (nose and eye, frame to frame), and the source frame is
# warped by the similarity that maps its nose/eye onto the target's; its muzzle then goes in
# through a feathered ellipse, colour-matched to the fur under it. Same drawing, same pose
# family, small head turns only: a big turn toward camera breaks it.
import sys, os, glob, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from numpy.lib.stride_tricks import sliding_window_view as swv

tgt_dir, src_dir, out_dir = sys.argv[1:4]
debug = '--debug' in sys.argv
bg_path = sys.argv[sys.argv.index('--bg') + 1] if '--bg' in sys.argv else None
plan = json.load(open(sys.argv[sys.argv.index('--plan') + 1])) if '--plan' in sys.argv else None
os.makedirs(out_dir, exist_ok=True)
T = sorted(glob.glob(f'{tgt_dir}/*.png')); S = sorted(glob.glob(f'{src_dir}/*.png'))
gray = lambda im: np.asarray(im.convert('L'), dtype=np.float32)

# talk-calm frame-1 coordinates (also right for caminito frame 1, off by 1 px)
NOSE = (225, 305, 315, 365)
EYE = (372, 268, 442, 352)
MOUTH = (225, 345, 405, 475)

def ncc(img, tpl, x, y, r):
    h, w = tpl.shape
    x0, y0 = max(0, x - r), max(0, y - r)
    v = swv(img[y0:y0 + h + 2 * r, x0:x0 + w + 2 * r], (h, w))
    t = tpl - tpl.mean(); vm = v - v.mean(axis=(2, 3), keepdims=True)
    s = (vm * t).sum(axis=(2, 3)) / (np.sqrt((vm ** 2).sum(axis=(2, 3))) * np.sqrt((t ** 2).sum()) + 1e-6)
    iy, ix = np.unravel_index(np.argmax(s), s.shape)
    return x0 + ix, y0 + iy, float(s[iy, ix])

class Tracker:
    """Follows a box frame to frame; the template is refreshed each frame, blended with the first."""
    def __init__(self, img, box):
        self.x, self.y = box[0], box[1]; self.w, self.h = box[2] - box[0], box[3] - box[1]
        self.first = img[self.y:self.y + self.h, self.x:self.x + self.w].copy(); self.tpl = self.first
    def step(self, img):
        self.x, self.y, s = ncc(img, self.tpl, self.x, self.y, 12)
        cur = img[self.y:self.y + self.h, self.x:self.x + self.w]
        self.tpl = 0.7 * cur + 0.3 * self.first
        return np.array([self.x + self.w / 2, self.y + self.h / 2]), s

def similarity(p, q):
    """2x3 matrix taking points p (2) onto q (2): rotation + scale + shift."""
    a, b = complex(*p[0]), complex(*p[1]); c, d = complex(*q[0]), complex(*q[1])
    m = (d - c) / (b - a); t = c - m * a
    return np.array([[m.real, -m.imag, t.real], [m.imag, m.real, t.imag]])

t0, s0 = gray(Image.open(T[0])), gray(Image.open(S[0]))
tn, te = Tracker(t0, NOSE), Tracker(t0, EYE)
sn, se = Tracker(s0, NOSE), Tracker(s0, EYE)

mw, mh = MOUTH[2] - MOUTH[0], MOUTH[3] - MOUTH[1]
mask_src = Image.new('L', S and Image.open(S[0]).size, 0)
ImageDraw.Draw(mask_src).ellipse((MOUTH[0] + 12, MOUTH[1] + 8, MOUTH[2] - 12, MOUTH[3] - 8), fill=255)
mask_src = mask_src.filter(ImageFilter.GaussianBlur(10))

# 1. track both clips once
def track(files, n, e):
    pts = []
    for f in files:
        g = gray(Image.open(f)); (a, _), (b, _) = n.step(g), e.step(g); pts.append((a, b))
    return pts
if plan: T = T[:plan.get('tgtFrames', len(T))]
TP, SP = track(T, tn, te), track(S, sn, se)

# how open the source mouth is, per frame (difference from frame 1, which is closed)
def mouth_box(img, nose):
    dx, dy = int(nose[0] - SP[0][0][0]), int(nose[1] - SP[0][0][1])
    return gray(img.crop((MOUTH[0] + dx + 30, MOUTH[1] + dy + 20, MOUTH[2] + dx - 20, MOUTH[3] + dy - 20)))
ref = mouth_box(Image.open(S[0]), SP[0][0])
OPEN = [float(np.abs(mouth_box(Image.open(f), SP[k][0]) - ref).mean()) for k, f in enumerate(S)]
closed = [k for k, v in enumerate(OPEN) if v <= sorted(OPEN)[len(OPEN) // 5]]
if debug: print('openness', [round(v, 1) for v in OPEN[::6]], 'closed', closed[:12])

# 2. which target / source frame goes in each output frame
def pingpong(x, n): x = x % (2 * n - 2); return int(x if x < n else 2 * n - 2 - x)
if plan:
    k = plan.get('srcFps', 24) / plan['fps']
    speaking = lambda f: any(a <= f < b for a, b in plan['speak'])
    pairs, s_clock = [], 0.0
    for f in range(plan['total']):
        ti = pingpong(int(f * k), len(T))
        if speaking(f):
            s_clock += k; si = pingpong(int(s_clock), len(S))
        else:
            si = min(closed, key=lambda c: abs(c - pingpong(int(s_clock), len(S))))
        pairs.append((ti, si))
else:
    pairs = [(i, min(i, len(S) - 1)) for i in range(len(T))]

# Optional: cut the target out of its flat mint background and stand it on a picture, framed as
# the tier reel's top panel (upper body). --bg <image>
KEY = np.array([162, 216, 192], dtype=np.float32)   # the Higgsfield clips' background
PANEL = (1080, 886); PS, PX, PY = 1.7, -74, -257     # Pancho scale and offset in the panel
if bg_path:
    bg = Image.open(bg_path).convert('RGB'); k = PANEL[0] / bg.width
    bg = bg.resize((PANEL[0], round(bg.height * k)), Image.LANCZOS)
    bg = bg.crop((0, 650, PANEL[0], 650 + PANEL[1]))
def on_bg(frame):
    a = np.asarray(frame, dtype=np.float32)
    d = np.sqrt(((a - KEY) ** 2).sum(axis=2))
    alpha = np.clip((d - 28) / 36, 0, 1)
    # pull the mint spill out of soft edge pixels
    g = a[..., 1]; lim = np.maximum(a[..., 0], a[..., 2]) + 6
    a[..., 1] = np.where(alpha < 1, np.minimum(g, lim), g)
    fg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); m = Image.fromarray((alpha * 255).astype(np.uint8))
    size = (round(frame.width * PS), round(frame.height * PS))
    out = bg.copy(); out.paste(fg.resize(size, Image.LANCZOS), (PX, PY), m.resize(size, Image.LANCZOS))
    return out

# 3. render
for i, (ti, si) in enumerate(pairs):
    tim = Image.open(T[ti]).convert('RGB'); sim = Image.open(S[si]).convert('RGB')
    (pn, pe), (qn, qe) = TP[ti], SP[si]
    M = similarity([qn, qe], [pn, pe])          # source -> target
    inv = np.linalg.inv(np.vstack([M, [0, 0, 1]]))[:2]  # PIL wants target -> source
    coeffs = tuple(inv.flatten())
    warped = sim.transform(tim.size, Image.AFFINE, coeffs, resample=Image.BICUBIC)
    mask = mask_src.transform(tim.size, Image.AFFINE, coeffs, resample=Image.BILINEAR)
    W, B0, m = np.asarray(warped, dtype=np.float32), np.asarray(tim, dtype=np.float32), np.asarray(mask) > 200
    for ch in range(3):
        p, u = W[..., ch][m], B0[..., ch][m]
        W[..., ch] = (W[..., ch] - p.mean()) * (u.std() / (p.std() + 1e-6)) + u.mean()
    out = Image.composite(Image.fromarray(np.clip(W, 0, 255).astype(np.uint8)), tim, mask)
    if debug and i % 60 == 0: print(i + 1, 'tgt', ti, 'src', si, 'scale', round(float(np.hypot(*M[:, 0])), 3))
    if bg_path: out = on_bg(out)
    out.save(f'{out_dir}/{i + 1:04d}.png')
