"""The Miami set with two of the ceramic tops the site offers: Armani Grey and Snow Mountain.

The photograph shows a purple and a pale top that are not on the Materials page. Only the two round tops are
drawn again, from the showroom samples; everything else stays as it is in the photograph.

The legs and the rims under the tops are aluminium in the Permateak finish: the only warm colour in the picture.
That colour marks them for scripts/frame-previews.py, which shows the set in the other base finishes. The new
metal keeps the light and shade of the legs, without the wood grain, in the tones of the earlier frame previews.

  python scripts/miami-set.py                 the two tops, and the masks and metals of the frame
  python scripts/fabric-previews.py miami     then the fabrics
  python scripts/frame-previews.py miami      then every fabric in every frame
Needs what scripts/requirements.txt lists.
"""
import os

import cv2
import numpy as np
from PIL import Image

PHOTOGRAPHY = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'photography')
FINE = 4  # drawn at four times the size, for a clean outline
# Centre, half width, half height and tilt of each top, measured on the photograph, and the depth of its edge.
TOPS = [
    ('armani-grey', (483.30, 563.88, 144.83, 26.73, -.03), 5.0, 1.02, (.62, 24)),
    ('snow-mountain', (737.94, 613.08, 169.89, 35.67, -.01), 4.6, 1.0, (.92, -18)),
]
EDGE = {'armani-grey': .66, 'snow-mountain': .86}
# Each finish from its deepest shade to its brightest light, at these shares of the metal: measured on the frame previews.
SHARES = (0, .05, .25, .5, .75, .95, 1)
METALS = {
    'white': ((150, 150, 149), (168, 168, 166), (208, 208, 206), (222, 222, 221), (229, 229, 229), (241, 241, 241), (245, 245, 245)),
    'charcoal': ((20, 20, 21), (27, 27, 29), (50, 50, 52), (70, 69, 72), (78, 77, 80), (98, 97, 100), (110, 109, 112)),
    'beige': ((84, 77, 66), (98, 91, 80), (140, 129, 114), (165, 154, 139), (175, 164, 149), (190, 179, 165), (198, 188, 174)),
}


def sample(name):
    return np.asarray(Image.open(os.path.join(PHOTOGRAPHY, 'table-samples', 'hires', name + '.jpg')).convert('RGB')).astype(np.float32)


def top(img, name, ellipse, depth, gain, turn):
    """The new top and its share of every pixel."""
    height, width = img.shape[:2]
    cx, cy, a, b, tilt = ellipse
    cos, sin = float(np.cos(tilt)), float(np.sin(tilt))
    x0, x1, y0, y1 = int(cx - a - 4), int(cx + a + 5), int(cy - b - 4), int(cy + b + depth + 5)
    ys, xs = np.mgrid[0:(y1 - y0) * FINE, 0:(x1 - x0) * FINE].astype(np.float32)
    xs, ys = (xs + .5) / FINE - .5 + x0 - cx, (ys + .5) / FINE - .5 + y0 - cy
    u, v = (xs * cos + ys * sin) / a, (-xs * sin + ys * cos) / b
    face = np.hypot(u, v) <= 1
    below = np.abs(u) <= 1
    side = below & ~face & (v > 0) & (v * b <= np.sqrt(np.maximum(1 - u * u, 0)) * b + depth)
    # The far half of a round top is a little shorter in a photograph than the near half.
    deep = (v + .06 * (1 - v * v)) / (1 + .1 * v)
    scale, angle = turn
    c, s = float(np.cos(np.radians(angle))), float(np.sin(np.radians(angle)))
    tex = sample(name)
    half = tex.shape[0] / 2 * scale
    tx, ty = (u * c - deep * s) * half * .98 + tex.shape[1] / 2, (u * s + deep * c) * half * .98 + tex.shape[0] / 2
    # Averaged first over what one pixel of the photograph covers.
    small = cv2.GaussianBlur(tex, (0, 0), 1.6)
    stone = cv2.remap(small, tx, ty, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # The light of the photograph: its soft changes over the old top, without the old pattern.
    grey = cv2.cvtColor(np.clip(img, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    gy, gx = np.mgrid[0:height, 0:width].astype(np.float32)
    gu = ((gx - cx) * cos + (gy - cy) * sin) / a
    gv = (-(gx - cx) * sin + (gy - cy) * cos) / b
    inside = (np.hypot(gu, gv) < .93).astype(np.float32)
    light = cv2.GaussianBlur(grey * inside, (0, 0), 14) / np.maximum(cv2.GaussianBlur(inside, (0, 0), 14), 1e-4)
    light = light / np.median(light[inside > 0])
    light = 1 + (np.clip(light, .8, 1.15) - 1) * .7
    light = cv2.remap(light, xs + cx, ys + cy, cv2.INTER_LINEAR)[..., None]
    mean = tex.reshape(-1, 3).mean(0)
    face_colour = stone * gain * light * (1.03 - .03 * v[..., None])
    side_colour = (mean + (stone - mean) * .5) * gain * EDGE[name] * light
    # A thin line of light where the top turns into its edge.
    lip = np.clip(1 - np.abs(np.hypot(u, v) - .992) / .008, 0, 1) * (v > .05)
    colour = np.where(face[..., None], face_colour * (1 + .07 * lip[..., None]), side_colour)
    share = (face | side).astype(np.float32)
    size = (x1 - x0, y1 - y0)
    part = cv2.resize(share, size, interpolation=cv2.INTER_AREA)
    painted = cv2.resize(colour * share[..., None], size, interpolation=cv2.INTER_AREA) / np.maximum(part, 1e-4)[..., None]
    out = np.zeros_like(img)
    cover = np.zeros((height, width), np.float32)
    out[y0:y1, x0:x1], cover[y0:y1, x0:x1] = painted, part
    return out, cover


def read(name):
    rgba = np.asarray(Image.open(os.path.join(PHOTOGRAPHY, 'originals', name)).convert('RGBA')).astype(np.float32)
    alpha = rgba[..., 3:] / 255
    return rgba[..., :3] * alpha + 255 * (1 - alpha), alpha[..., 0]


def tops():
    img, solid = read('miami.webp')
    new = img.copy()
    for name, *shape in TOPS:
        colour, cover = top(img, name, *shape)
        new = new * (1 - cover[..., None]) + colour * cover[..., None]
        solid = np.maximum(solid, cover)
    # The palest cushion was cut out half see-through, which would wash out a darker fabric.
    fabric = np.asarray(Image.open(os.path.join(PHOTOGRAPHY, 'fabric-masks', 'miami.png')).convert('L'))
    solid = np.where(fabric > 127, 1, solid)
    rgb = np.where(solid[..., None] > 0, np.clip((new - 255 * (1 - solid[..., None])) / np.maximum(solid[..., None], 1e-3), 0, 255), 255)
    Image.fromarray(np.dstack([rgb, solid * 255]).round().astype(np.uint8), 'RGBA').save(
        os.path.join(PHOTOGRAPHY, 'originals', 'miami-ceramic.webp'), 'WEBP', lossless=True, method=6)


def average(values, where, sx, sy):
    weight = cv2.GaussianBlur(where.astype(np.float32), (0, 0), sigmaX=sx, sigmaY=sy)
    return cv2.GaussianBlur(values * where, (0, 0), sigmaX=sx, sigmaY=sy) / np.maximum(weight, 1e-4), weight


def frame():
    img, _ = read('miami-ceramic.webp')
    height, width = img.shape[:2]
    warm = img[..., 0] - img[..., 2]
    # The clear wood tones first, then the paler light and the edges that touch them.
    clear = (warm > 38) & (warm / np.maximum(img[..., 0], 1) > .3)
    count, label, stats, _ = cv2.connectedComponentsWithStats(clear.astype(np.uint8), connectivity=8)
    clear = np.isin(label, [i for i in range(1, count) if stats[i, cv2.CC_STAT_AREA] >= 60])
    reach = cv2.dilate(clear.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))) > 0
    pale = ((warm > 16) & reach | clear).astype(np.uint8)
    count, label = cv2.connectedComponents(pale, connectivity=8)
    keep = np.isin(label, np.unique(label[clear])) & (pale > 0)
    # Dark knots in the wood are metal too, the gap between two legs is not.
    count, label, stats, _ = cv2.connectedComponentsWithStats((~keep).astype(np.uint8), connectivity=4)
    keep |= np.isin(label, [i for i in range(1, count) if stats[i, cv2.CC_STAT_AREA] < 12])
    inner = cv2.erode(keep.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    full, _ = average(warm, inner, 3, 3)
    near = cv2.dilate(keep.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
    share = np.where(near, np.clip((warm - 3) / np.maximum(full - 3, 20), 0, 1), 0)
    share = np.where(inner > 0, 1, share).astype(np.float32)
    zone = np.where(share > .97, 255, np.where(share < .03, 0, 128))
    Image.fromarray(np.dstack([share * 255, np.full_like(share, 255), zone]).round().astype(np.uint8), 'RGB').save(
        os.path.join(PHOTOGRAPHY, 'frame-masks', 'miami.png'), optimize=True)
    # The light on the metal, evened out along each leg and along each rim, so no wood grain is left.
    light = cv2.GaussianBlur((img @ np.array([.2126, .7152, .0722], np.float32)), (0, 0), .6)
    legs, _ = average(light, inner, .9, 14)
    rims, _ = average(light, inner, 9, .9)
    ys, xs = np.mgrid[0:height, 0:width].astype(np.float32)
    rim = np.zeros((height, width), np.float32)
    for _, (cx, cy, a, b, tilt), depth, *_ in TOPS:
        v = ys - cy - (xs - cx) * tilt
        u = np.clip((xs - cx) / a, -1, 1)
        under = v - (np.sqrt(1 - u * u) * b + depth)
        rim = np.maximum(rim, ((np.abs(xs - cx) < a * .97) & (under > -2) & (under < 13 - 9 * u * u)).astype(np.float32))
    rim = cv2.GaussianBlur(rim, (0, 0), 1)
    even = legs * (1 - rim) + rims * rim
    order = np.sort(even[inner > 0])
    place = np.interp(even, order, np.linspace(0, 1, len(order)))
    for name, tones in METALS.items():
        metal = np.dstack([np.interp(place, SHARES, [tone[c] for tone in tones]) for c in range(3)])
        metal = np.where(near[..., None], metal, tones[3])
        Image.fromarray(metal.round().astype(np.uint8), 'RGB').save(
            os.path.join(PHOTOGRAPHY, 'frame-masks', f'miami-{name}.webp'), 'WEBP', quality=95, method=6)


if __name__ == '__main__':
    tops()
    frame()
