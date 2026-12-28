"""Fabric previews: the product photograph with only its upholstery in another fabric.

docs/photography/fabric-masks holds one mask per view, drawn on the photograph the view starts
from (white = fabric), and views.json with that photograph, the fabrics and the settings of each
view. <view>-parts.png numbers cushions that are brought to the fabric's tone separately, where
the photograph shows them in different colours or in different light. <view>-joint.png has, where the
fabric rests on the frame, how much of each pixel is fabric: a line too dark to be read in the picture.

The outline is settled on the photograph itself: every soft edge pixel is split into its share of
the old fabric and its share of whatever lies next to it, and only the fabric share takes the new
tone. That leaves no rim of the old colour and no halo. Everything else stays as photographed.

  python scripts/fabric-previews.py --check              compare every saved preview, write nothing
  python scripts/fabric-previews.py oxford study-manila  make these views again
  python scripts/fabric-previews.py --all                make every view again

To move or add a cushion, repaint the mask at the photograph's size. A changed picture needs a new
version, here and in src/colour-preview/variants.js: browsers keep pictures for hours.
In the views of savane-weave.json, Savane Whisper also gets its own weave: scripts/fabric_weave.py.
The Crete sun lounger in Lead Chine is not made here: that fabric changes the stripe as well as the body.
Needs what scripts/requirements.txt lists.
"""
import json
import os
import re
import sys
from multiprocessing import Pool

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from fabric_weave import WOVEN, weave

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PICTURES = os.path.join(ROOT, 'public', 'product-images')
MASKS = os.path.join(ROOT, 'docs', 'photography', 'fabric-masks')
VERSION = '-v5'
# These were made once more, after the others. The views with the weave of Savane Whisper have '-v7'.
REMADE = re.compile(r'^study-local-product-26644af809e8-|^study-athens-|^bali-single-|^gibraltar-|^luanda-(?!armchair|lounge)')
# The Antalya and the Oxford daybeds without their loose cushions.
PLAIN_BED = re.compile(r'^study-antalya-daybed-|^oxford-daybed-(?!plain)')

# The upholstery tones the owner confirmed: upholsteryRGB in src/colour-preview/fabricDisplay.js.
# Savane Whisper takes its final tone in fabric_weave.py.
TONE = {
    'lead-chine': (167, 166, 169), 'nature-grey': (153, 146, 142), 'sooty': (51, 51, 53),
    'savane-whisper': (180, 183, 181), 'lungo-002': (192, 188, 179),
}
# How much brighter the lit folds are than the typical tone in the confirmed photographs.
HIGHLIGHT = {'lead-chine': 1.20, 'nature-grey': 1.32, 'sooty': 1.93, 'savane-whisper': 1.16, 'lungo-002': 1.13}
LUMA = np.array([.2126, .7152, .0722])


def saved(key, fabric):
    """Where the preview is, by its latest version."""
    name = f'{key}-{fabric}'
    version = '-v8' if PLAIN_BED.search(name) else '-v7' if fabric == 'savane-whisper' and key in WOVEN else '-v6' if REMADE.search(name) else VERSION
    return os.path.join(PICTURES, 'studio', name + version + '.webp')


def load(path):
    """The picture on white and its transparency (None for an opaque picture)."""
    image = Image.open(path)
    rgba = np.asarray(image.convert('RGBA')).astype(np.float32)
    alpha = rgba[..., 3:] / 255
    return rgba[..., :3] * alpha + 255 * (1 - alpha), alpha[..., 0] if image.mode == 'RGBA' else None


def disc(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)


def grow(m, r):
    return cv2.dilate(m.astype(np.uint8), disc(r)).astype(bool)


def shrink(m, r):
    return cv2.erode(m.astype(np.uint8), disc(r), borderValue=1).astype(bool)


def spread(img, where, sigma):
    """Local mean colour of the marked pixels, carried outwards; the nearest one where none is near."""
    weight = cv2.GaussianBlur(where.astype(np.float32), (0, 0), sigma)
    colour = cv2.GaussianBlur(img * where[..., None].astype(np.float32), (0, 0), sigma)
    near = ndi.distance_transform_edt(~where, return_distances=False, return_indices=True)
    return np.where(weight[..., None] > 1e-3, colour / np.maximum(weight, 1e-6)[..., None], img[near[0], near[1]])


def distance(m, blur=1.0):
    """Signed distance to the outline in pixels, positive inside, without stair steps."""
    u = m.astype(np.uint8)
    inside = cv2.distanceTransform(u, cv2.DIST_L2, 5) - .5
    outside = cv2.distanceTransform(1 - u, cv2.DIST_L2, 5) - .5
    return cv2.GaussianBlur(np.where(m, inside, -outside).astype(np.float32), (0, 0), blur)


def soften(img, m, inner=3, outer=3, sigma=2.5, need=(18, 45), along=6.0, push=.2):
    """Share of fabric in every pixel (0..1) and the fabric's own colour there.

    The share is read from the photograph, then averaged along the outline: pixels at the same
    distance from the edge get the same softness, so film grain never turns into a ragged edge.
    """
    core = shrink(m, inner)
    core = core | (m & ~grow(core, inner + 2))
    fabric, ground = spread(img, core, sigma), spread(img, ~grow(m, outer), sigma)
    d = fabric - ground
    gap = np.sqrt((d ** 2).sum(2))
    share = np.clip(((img - ground) * d).sum(2) / np.maximum(gap ** 2, 1), 0, 1)
    t = np.clip((gap - need[0]) / (need[1] - need[0]), 0, 1)
    t = t * t * (3 - 2 * t)
    dist = distance(m)
    num, rel = np.zeros(m.shape, np.float32), np.zeros(m.shape, np.float32)
    last = None
    for k in np.arange(-4, 4.01, .5, dtype=np.float32):
        w = np.clip(1 - np.abs(dist - k) / .5, 0, 1).astype(np.float32)
        full = cv2.GaussianBlur(w, (0, 0), along)
        sure = cv2.GaussianBlur(w * t.astype(np.float32), (0, 0), along)
        mean = cv2.GaussianBlur((w * t * share).astype(np.float32), (0, 0), along) / np.maximum(sure, 1e-6)
        last = mean if last is None else np.maximum(last, mean)  # never less fabric further in
        num += w * last
        rel += w * sure / np.maximum(full, 1e-6)
    a = num * rel + np.clip((dist + push) / 1.7 + .5, 0, 1) * (1 - rel)
    a = np.maximum(a, np.clip((dist + push - .8) / 1.4, 0, 1))
    a = np.minimum(a, np.clip((dist + push + 3) / 1.5, 0, 1))
    a[dist >= 4 - .25] = 1
    a[dist <= -3.5] = 0
    # A soft pixel mostly made of fabric keeps its own texture, the others take the fabric beside them.
    own = np.clip((a - .6) / .38, 0, 1)[..., None]
    return a, img * own + fabric * (1 - own)


def crisp(img, lines, width=2.6, soft=1.15):
    """Redraw torn straight edges. A line is ax, ay, bx, by, its outward normal nx, ny, a polynomial of
    the edge's offset over -1..1 and, if needed, its own width. Around it the picture is rebuilt from
    the cloth just inside and the ground just outside."""
    h, w = img.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cover, hit, side = np.ones((h, w), np.float32), np.zeros((h, w), bool), np.zeros((h, w), np.int8)
    cloth, ground, src = img.copy(), img.copy(), img.astype(np.float32)
    for ax, ay, bx, by, nx, ny, bend, *own_width in lines:
        r = own_width[0] if own_width else width
        length = float(np.hypot(bx - ax, by - ay))
        tx, ty = (bx - ax) / length, (by - ay) / length
        s = (xx - ax) * tx + (yy - ay) * ty
        o = (xx - ax) * nx + (yy - ay) * ny
        z = (s >= -1) & (s <= length + 1) & (np.abs(o) < 30)
        d = o - np.polyval(bend, np.clip(s / length * 2 - 1, -1, 1)).astype(np.float32)
        side[z & (d > -9) & (d < 0) & (side == 0)] = 1
        side[z & (d > 0) & (d < 9)] = -1
        z &= np.abs(d) < r
        if not z.any():
            continue
        c = np.clip(.5 - d / soft, 0, 1)

        def at(k):
            x, y = xx[z] + nx * (k - d[z]), yy[z] + ny * (k - d[z])
            return cv2.remap(src, x.reshape(1, -1).astype(np.float32), y.reshape(1, -1).astype(np.float32),
                             cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[0]

        new = (c[z] < cover[z]) | ~hit[z]
        for layer, k in ((cloth, -r), (ground, r)):
            t = layer[z]
            t[new] = at(k)[new]
            layer[z] = t
        cover[z] = np.minimum(cover[z], c[z])
        hit |= z
    out = np.where(hit[..., None], cloth * cover[..., None] + ground * (1 - cover[..., None]), img)
    return out.astype(np.float32), cover, cloth, hit, side


def smooth_light(x, r, eps=.012):
    """Edge-keeping blur (guided filter) of the light on the fabric, in log scale."""
    def box(v):
        return cv2.blur(v, (2 * r + 1,) * 2)
    mean = box(x)
    var = box(x * x) - mean * mean
    k = var / (var + eps)
    return box(k) * x + box(mean - k * mean)


def joined(img, m, a, own, joint):
    """The share of fabric and its own colour, with the drawn line where the fabric rests on the frame."""
    cover, there = joint[..., 0] / 255, joint[..., 1] > 127
    core = shrink(m, 2)
    beside = spread(img, core | (m & ~grow(core, 4)), 2.2)
    # A pixel that is nearly all fabric keeps its own light; the others take the fabric beside them.
    keep = np.clip((cover - .35) / .4, 0, 1)[..., None]
    return np.where(there, cover, a), np.where(there[..., None], img * keep + beside * (1 - keep), own)


def recolour(img, m, fabrics, parts=None, edge=None, shade=None, grain=None, lines=None, lit=None, depth=1, joint=None):
    """The photograph once per fabric. Each part is brought to the confirmed tone on its own.

    The light on the cloth is kept, but fitted to the new fabric: bright places never burn out,
    folds and gaps stay dark, and the weave keeps its own fine contrast. lit gives a part, by its
    number, only a share of the usual highlights: for a piece photographed in stronger light.
    depth deepens the light and shade of a photograph so bright that seams and quilting got lost.
    """
    if lines:
        img, cover, cloth, hit, side = crisp(img, lines)
    a, own = soften(img, m, **(edge or {}))
    if lines:
        inside = (side > 0) & m
        a, own = np.where(inside, 1, np.where((side < 0) & ~m, 0, a)), np.where(inside[..., None], img, own)
        a, own = np.where(hit, cover, a), np.where(hit[..., None], cloth, own)
    if joint is not None:
        a, own = joined(img, m, a, own, joint)
    parts = np.where(m, 1, 0) if parts is None else parts
    near = ndi.distance_transform_edt(parts == 0, return_distances=False, return_indices=True)
    part_of = parts[near[0], near[1]]
    core = shrink(m, 2) & (parts > 0)
    near = ndi.distance_transform_edt(~grow(m, 4), return_distances=False, return_indices=True)
    light = np.log(np.maximum(own @ LUMA, 2).astype(np.float32))[near[0], near[1]]
    broad = smooth_light(light, max(4, round(9 * max(img.shape) / 1448)))
    fine = light - broad
    out = {}
    for fabric in fabrics:
        new = np.zeros_like(img)
        for i in np.unique(parts[parts > 0]):
            inside = core & (parts == i)
            if inside.sum() < 50:
                inside = m & (parts == i)
            middle = float(np.median(broad[inside]))
            v = (broad - middle) * depth
            peak = max(float(np.percentile(v[inside], 96)), .02)
            most = np.log(HIGHLIGHT[fabric]) * (lit or {}).get(str(i), 1)
            up = float(np.clip(most / peak, .12, 1))
            down = max(up, .8 if shade is None else shade)
            weave = grain if grain is not None else float(np.clip(.55 + np.exp(middle) / 230, .6, 1))
            above = np.logaddexp(0, v * 9) / 9
            t = np.array(TONE[fabric], np.float32) * np.exp(down * v - (down - up) * above + weave * depth * fine)[..., None]
            t = np.where(t > 222, 250 - 28 * np.exp((222 - t) / 28), t)
            new[part_of == i] = t[part_of == i]
        out[fabric] = np.clip(img + a[..., None] * (new - own), 0, 255)
    return out


def neutral(img, m):
    """Take the old cushions' colour out of what reflects it, here a white frame."""
    w = cv2.GaussianBlur(grow(m, 1).astype(np.float32), (0, 0), 1.2)[..., None]
    grey = (img @ LUMA)[..., None]
    return grey + (img - grey) * (w + (1 - w) * .12)


def save(img, path, alpha=None):
    """The picture with its two small copies; with alpha as a cut-out layer."""
    if alpha is None:
        image = Image.fromarray(np.clip(img, 0, 255).round().astype(np.uint8), 'RGB')
    else:
        a = alpha[..., None]
        # every trace of a floor shadow counts: dropped, it would end in a hard line
        rgb = np.where(a > 0, np.clip((img - 255 * (1 - a)) / np.maximum(a, 1e-3), 0, 255), 255)
        image = Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype(np.uint8), 'RGBA')
    image.save(path, 'WEBP', quality=92, method=6 if alpha is None else 4)
    for w in (400, 800):
        small = image.resize((w, round(image.height * w / image.width)), Image.LANCZOS)
        small.save(path.replace('.webp', f'-w{w}.webp'), 'WEBP', quality=84, method=6)


def make(job):
    key, view, write = job
    options = dict(view.get('settings', {}))
    calm = options.pop('neutral', False)
    img, alpha = load(os.path.join(PICTURES, view['photograph']))
    m = np.asarray(Image.open(os.path.join(MASKS, key + '.png')).convert('L')) > 127
    if m.shape != img.shape[:2]:
        return f'{key}: the mask is {m.shape[1]}x{m.shape[0]}, the photograph {img.shape[1]}x{img.shape[0]}'
    numbered = os.path.join(MASKS, key + '-parts.png')
    parts = np.asarray(Image.open(numbered).convert('L')).astype(int) * m if os.path.exists(numbered) else None
    drawn = os.path.join(MASKS, key + '-joint.png')
    joint = np.asarray(Image.open(drawn).convert('LA')).astype(np.float32) if os.path.exists(drawn) else None
    report = []
    for fabric, new in recolour(img, m, view['fabrics'], parts, joint=joint, **options).items():
        if calm:
            new = neutral(new, m)
        if fabric == 'savane-whisper' and key in WOVEN:
            new = weave(new, alpha, m, **WOVEN[key])
        path = saved(key, fabric)
        if write:
            save(new, path, None if key.startswith('study-') else alpha)
            report.append(fabric)
        else:
            gap = np.abs(load(path)[0] - new).mean(-1)
            report.append(f'{fabric} {gap[m].mean():.1f} on the fabric, {gap[~m].mean():.1f} around it')
    return f'{key}: ' + '; '.join(report)


if __name__ == '__main__':
    with open(os.path.join(MASKS, 'views.json'), encoding='utf-8') as file:
        views = json.load(file)
    names = [a for a in sys.argv[1:] if not a.startswith('--')]
    check = '--check' in sys.argv
    unknown = set(names) - set(views)
    if unknown or not (names or check or '--all' in sys.argv):
        sys.exit(f'Unknown view: {", ".join(sorted(unknown))}' if unknown else __doc__)
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        for line in pool.imap(make, [(k, views[k], not check) for k in names or views]):
            print(line, flush=True)
