"""Render every aluminium frame and ceramic top on the Lisbon, Florida and Laguna tables.

The sources in docs/photography/table-angles are sharp studio views of each table alone on
white (Higgsfield, 20 December 2026, each checked against the product's own photographs).
The frame and the top are found in each view, the top is redrawn from the showroom ceramic
sample photographs and the frame from the aluminium swatches. The table's own shading is kept.

  python scripts/render-table-angles.py                 render all tables
  python scripts/render-table-angles.py laguna          render one table
  python scripts/render-table-angles.py --check         also write mask overlays to the scratch folder given by TABLE_CHECK_DIR
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(__file__), '..')
SOURCES = os.path.join(ROOT, 'docs', 'photography', 'table-angles')
SAMPLES = os.path.join(ROOT, 'docs', 'photography', 'table-samples')
STUDIO = os.path.join(ROOT, 'public', 'product-images', 'studio')

# Keep in step with src/data/tableFinishes.js.
ALUMINIUM = ['PW1', 'P1', 'P2', 'P3', 'P4']
CERAMIC = ['snow-mountain', 'armani-grey', 'australia-sandstone', 'beige-cement']
SAMPLE_FILE = {
    'snow-mountain': 'Ceramic_0003_Snow-Mountain', 'armani-grey': 'Ceramic_0004_Armani-Grey',
    'australia-sandstone': 'Ceramic_0005_Australia-Sandstone', 'beige-cement': 'Ceramic_0006_Beige-Cement',
    'P2': 'Aluminium-Frame_0013_Matte-White', 'P1': 'Aluminium-Frame_0014_Matte-Charcoal',
    'PW1': 'Aluminium-Frame_0016_Perma-Teak', 'P3': 'Aluminium-Frame_0012_Matte-Black',
    'P4': 'Aluminium-Frame_0011_Matte-Beige',
}
# Sample repeats across the short side of the top, and the share of the sample's own variation kept.
TILE = {'snow-mountain': (.45, .9), 'armani-grey': (.45, .9), 'australia-sandstone': (2.4, .7), 'beige-cement': (2, .7)}
# frame: the finish the source shows. seed: a point on the top. length: how many short sides fit along the long side.
MODELS = {
    'lisbon': {'source': 'lisbon-3q.jpg', 'frame': 'PW1', 'seed': (1200, 600), 'round': False, 'length': 2.2},
    'florida': {'source': 'florida-3q.jpg', 'frame': 'P1', 'seed': (1300, 600), 'round': False, 'length': 2.2},
    'laguna': {'source': 'laguna-3q.jpg', 'frame': 'P1', 'seed': (1200, 400), 'round': True, 'length': 1.4},
}
LUMA = np.array([0.2126, 0.7152, 0.0722])
WIDTH = 1800
SHADOW = np.array([38.0, 38.0, 40.0])


def load(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.float64)


def sample(code):
    data = np.asarray(Image.open(os.path.join(SAMPLES, SAMPLE_FILE[code] + '.jpg')).convert('RGB').resize((473, 473))).astype(np.float64)
    data = ndi.gaussian_filter(data, (.75, .75, 0))
    return data, data.reshape(-1, 3).mean(0)


def mirror(t):
    m = np.mod(np.floor(t), 928).astype(int)
    return 4 + np.where(m < 464, m, 927 - m)


def masks(rgb, model):
    light = rgb @ LUMA
    chroma = rgb[..., 0] - rgb[..., 2]
    teak = model['frame'] == 'PW1'
    if teak:
        # The bevel and the slab's dark side between top and frame are slightly warm too: only teak is frame.
        frame = np.clip((chroma - 26) / 12, 0, 1)
        candidate = (light > 150) & (light < 251) & (chroma < 14)
    elif model['round']:
        frame = np.clip((140 - light) / 50, 0, 1)
        candidate = (light > 105) & (light < 236) & (np.abs(chroma) < 14)
    else:
        frame = np.clip((185 - light) / 70, 0, 1)
        candidate = (light > 200) & (light < 251.5) & (frame < .5)
    labels, _ = ndi.label(candidate)
    seed = labels[model['seed'][1], model['seed'][0]]
    if not seed:
        raise SystemExit('The seed point is not on the top of ' + model['source'])
    solid = ndi.binary_fill_holes(labels == seed)
    solid = ndi.binary_opening(solid, iterations=2)
    if model['round']:
        # A round top is seen as an exact ellipse: fit it from the mask's moments and draw it smoothly.
        ys, xs = np.nonzero(solid)
        cx, cy, rx, ry = xs.mean(), ys.mean(), 2 * xs.std(), 2 * ys.std()
        yy, xx = np.mgrid[0:solid.shape[0], 0:solid.shape[1]]
        distance = np.hypot((xx - cx) / rx, (yy - cy) / ry)
        top = np.clip((1 - distance) * min(rx, ry) + .5, 0, 1)
        solid = top > .5
        edge = np.zeros_like(solid)
    else:
        # The ceramic's own thin edge shows as a darker line along the front of the top.
        band = ndi.binary_dilation(solid, iterations=16 if teak else 7) & ~solid & (frame < .5) & (teak | (chroma < 14))
        edge = ndi.binary_closing(band & (light < 251), iterations=2) & band
        edge = ndi.binary_fill_holes(solid | edge) & ~solid
        solid = solid | edge
        top = np.clip(ndi.gaussian_filter(solid.astype(np.float64), .8), 0, 1)
        top[~ndi.binary_dilation(solid, iterations=2)] = 0
    # Along the frame's outline a pixel is part frame and part white background: measure how much.
    body = frame > .9
    near = ndi.binary_dilation(frame > .5, iterations=4)
    if teak:
        coverage = np.clip(chroma / np.median(chroma[body]), 0, 1)
    else:
        coverage = np.clip((252 - light) / (252 - np.median(light[body])), 0, 1)
    frame = np.where(near, np.maximum(frame, coverage), 0) * (1 - top)
    return light, top, frame, solid & ~edge, edge


def grain_direction(frame):
    """Direction along each leg or rail, from the orientation of the frame's outline."""
    gy, gx = np.gradient(ndi.gaussian_filter(frame, 2))
    jxx, jyy, jxy = (ndi.gaussian_filter(v, 9) for v in (gx * gx, gy * gy, gx * gy))
    normal = .5 * np.arctan2(2 * jxy, jxx - jyy)
    return np.cos(normal + np.pi / 2), np.sin(normal + np.pi / 2)


def coordinates(solid, model):
    ys, xs = np.nonzero(solid)
    if model['round']:
        cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
        rx, ry = (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
        yy, xx = np.mgrid[0:solid.shape[0], 0:solid.shape[1]]
        return ((xx - cx) / rx + 1) / 2, ((yy - cy) / ry + 1) / 2
    # Corners of the top: furthest left, up, right and down. The top's long side runs from one of them.
    pick = lambda i: np.array([xs[i], ys[i]], dtype=np.float64)
    a, b, c, d = pick(xs.argmin()), pick(ys.argmin()), pick(xs.argmax()), pick(ys.argmax())
    yy, xx = np.mgrid[0:solid.shape[0], 0:solid.shape[1]].astype(np.float64)
    u, v = np.full(xx.shape, .5), np.full(xx.shape, .5)
    ab, ad, k = b - a, d - a, a - b + c - d
    for _ in range(8):
        ex = a[0] + u * ab[0] + v * ad[0] + u * v * k[0] - xx
        ey = a[1] + u * ab[1] + v * ad[1] + u * v * k[1] - yy
        jux, juy = ab[0] + v * k[0], ab[1] + v * k[1]
        jvx, jvy = ad[0] + u * k[0], ad[1] + u * k[1]
        det = jux * jvy - juy * jvx
        det[np.abs(det) < 1e-9] = 1e-9
        u -= (ex * jvy - ey * jvx) / det
        v -= (ey * jux - ex * juy) / det
    u, v = np.clip(u, 0, 1), np.clip(v, 0, 1)
    # Return (along the long side, across it).
    return (v, u) if np.hypot(*ad) > np.hypot(*ab) else (u, v)


def render(key, check=None):
    model = MODELS[key]
    rgb = load(os.path.join(SOURCES, model['source']))
    light, top, frame, solid, edge = masks(rgb, model)
    along, across = coordinates(solid, model)
    # Broad lighting of the top only, without the source's own veins or concrete texture.
    weight = ndi.gaussian_filter(solid.astype(np.float64), 30)
    lit = ndi.gaussian_filter(light * solid, 30) / np.maximum(weight, 1e-6)
    middle = np.median(light[solid])
    lighting = np.clip(lit / middle, .82, 1.06)
    lighting[edge] = np.clip(ndi.gaussian_filter(light, 1)[edge] / middle, .35, 1.0)
    body = frame > .6
    level = np.median(light[body])
    # Smoothed so the frame keeps its form but not the source's grain or small reflections.
    smooth = ndi.gaussian_filter(light, 5 if model['frame'] == 'PW1' else 3)
    shade = np.clip((smooth - level) / (370 if model['frame'] == 'PW1' else 155), -.24, .18)
    object_alpha = np.maximum(top, frame)
    shadow = np.clip((253 - light) / (253 - SHADOW.mean()), 0, 1) * (object_alpha < .05)
    yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    if check:
        overlay = rgb.copy()
        overlay[..., 0] = np.maximum(overlay[..., 0], top * 255)
        overlay[..., 2] = np.maximum(overlay[..., 2], frame * 255)
        Image.fromarray(overlay.astype(np.uint8)).resize((1200, 800)).save(os.path.join(check, 'mask-' + key + '.jpg'), quality=85)

    ys, xs = np.nonzero(np.maximum(object_alpha, shadow) > .03)
    pad = int(.04 * rgb.shape[1])
    box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, rgb.shape[1]), min(ys.max() + pad, rgb.shape[0]))
    count = 0
    dx, dy = grain_direction(frame)
    # The sample's grain runs along its rows: walk along the leg in x and across it in y.
    along_leg = (xx * dx + yy * dy) * .9
    across_leg = (-xx * dy + yy * dx) * 1.6
    for code in ALUMINIUM:
        if code == model['frame']:
            # Remove the white the outline pixels are mixed with, so the frame keeps a clean edge.
            a = np.maximum(frame, 1e-3)[..., None]
            frame_rgb = np.clip((rgb - 252 * (1 - a)) / a, 0, 255)
        else:
            swatch, mean = sample(code)
            # Light finishes would burn out in the highlights: keep them just under white.
            lift = np.minimum(shade, 248 / mean.max() - 1)
            frame_rgb = mean * (1 + lift[..., None]) + shade[..., None] * 11
            if code.startswith('PW'):
                grain = swatch[mirror(across_leg), mirror(along_leg)] - mean
                frame_rgb = frame_rgb + ndi.gaussian_filter(grain, (.8, .8, 0)) * .4
        for ceramic in CERAMIC:
            texture, mean = sample(ceramic)
            scale, strength = TILE[ceramic]
            sx = mirror(along * 469 * scale * model['length'])
            sy = mirror(across * 469 * scale)
            # The ceramic's thin edge is drawn plain: the sample's pattern is far too busy at that width.
            top_rgb = mean * lighting[..., None] + (texture[sy, sx] - mean) * strength * (~edge)[..., None]
            # Shadow first, then the top, then the frame over it, as transparent layers.
            colour = np.broadcast_to(SHADOW, rgb.shape).copy()
            alpha = shadow.copy()
            for layer, a in ((top_rgb, top), (frame_rgb, frame)):
                out = a + alpha * (1 - a)
                colour = (layer * a[..., None] + colour * (alpha * (1 - a))[..., None]) / np.maximum(out, 1e-6)[..., None]
                alpha = out
            image = np.dstack([np.clip(colour, 0, 255), np.clip(alpha * 255, 0, 255)]).round().astype(np.uint8)
            picture = Image.fromarray(image, 'RGBA').crop(box)
            if picture.width > WIDTH:
                picture = picture.resize((WIDTH, round(picture.height * WIDTH / picture.width)), Image.LANCZOS)
            name = os.path.join(STUDIO, 'table-' + key + '-' + code + '-' + ceramic)
            for size in (0, 800, 400):
                copy = picture if not size else picture.resize((size, round(picture.height * size / picture.width)), Image.LANCZOS)
                copy.save(name + ('-w' + str(size) if size else '') + '.webp', quality=92 if size else 94, alpha_quality=99, method=5)
            count += 1
    print(key, count, 'combinations,', picture.size)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    check = os.environ.get('TABLE_CHECK_DIR') if '--check' in sys.argv else None
    for key in args or MODELS:
        render(key, check)
