# Cuts the girl out of a selfie clip, frame by frame (TikTok "green screen" look), for the UGC list hook.
#   .venv-matte/bin/python src/ugc/cutout.py <clip in public/> <seconds> <mirror 0|1> <name>
# -> public/ugc/cut/<name>/0001.webp … (1080×1920, transparent around her, 30 fps). UgcListReel scales and places her.
# Setup once: python3 -m venv .venv-matte && .venv-matte/bin/pip install "rembg[cpu]" pillow
import os, subprocess, sys, tempfile
from PIL import Image, ImageOps
from rembg import remove, new_session

clip, seconds, mirror, name = sys.argv[1], float(sys.argv[2]), sys.argv[3] == '1', sys.argv[4]
here = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ff = os.path.join(here, 'node_modules/@remotion/compositor-darwin-arm64')
out = os.path.join(here, 'public/ugc/cut', name)
os.makedirs(out, exist_ok=True)
session = new_session('u2net_human_seg')
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([os.path.join(ff, 'ffmpeg'), '-v', 'error', '-i', os.path.join(here, 'public', clip), '-t', str(seconds),
                    '-vf', 'scale=1080:1920', '-r', '30', os.path.join(tmp, '%04d.png')], check=True, env={**os.environ, 'DYLD_LIBRARY_PATH': ff})
    frames = sorted(os.listdir(tmp))
    for k, f in enumerate(frames):
        im = Image.open(os.path.join(tmp, f)).convert('RGB')
        if mirror: im = ImageOps.mirror(im)
        remove(im, session=session).save(os.path.join(out, f.replace('.png', '.webp')), quality=88)
        if k % 20 == 0: print(f'{k}/{len(frames)}', flush=True)
print('frames', len(frames), '->', out)
