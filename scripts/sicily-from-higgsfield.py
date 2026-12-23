"""Sicily module fabric views from the reviewed Higgsfield colour simulations.

Each module (corner, centre, ottoman) has one ivory master and three colour simulations made
from it on 18 December 2026 (Higgsfield, gpt_image_2_6, 2336 x 1744, white studio). The colour
versions line up with their master to within a few pixels, so all three share one outline.

For each colour the fabric is brought to the confirmed upholstery tone in
src/dev/colour-preview/fabricDisplay.js (the simulations drew Lead Chine about 40 levels too
dark); the plinth is left as generated. The ivory master becomes base-sicily*.webp, and all four
views of a module share one alpha (the site's tests require it), so the white backdrop drops out
and the floor shadow stays as partial alpha. The site takes only the ivory masters from here: the
three colours it shows are made from them by scripts/fabric-previews.py.

  SICILY_SOURCES=<folder with corner-master.png, corner-lead-chine.png, ...> python scripts/sicily-from-higgsfield.py

Higgsfield ids of the sources:
  corner  master 45c84070  lungo-002 5ba97e6c  savanna-whisper bed467d9  lead-chine dec48717
  centre  master 84ddebd6  lungo-002 851ba22e  savanna-whisper 31f660e1  lead-chine 3c64b67d
  ottoman master bf21e1f5  lungo-002 d1a64a69  savanna-whisper 2b279fa2  lead-chine 06b092fd
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(__file__), '..')
STUDIO = os.path.join(ROOT, 'public', 'product-images', 'studio')
SOURCES = os.environ['SICILY_SOURCES']
CHECK = os.environ.get('SICILY_CHECK')

# Keep in step with upholsteryRGB in src/dev/colour-preview/fabricDisplay.js.
TONE = {'lead-chine': (167, 166, 169), 'savanna-whisper': (161, 164, 162), 'lungo-002': (192, 188, 179)}
# Site file names: the corner and centre keep their -v3 names, the ottoman never had one.
NAME = {'corner': 'sicily-{}-v3', 'centre': 'sicily-centre-{}-v3', 'ottoman': 'sicily-ottoman-{}'}
LUMA = np.array([0.2126, 0.7152, 0.0722])


def load(name):
    return np.asarray(Image.open(os.path.join(SOURCES, name + '.png')).convert('RGB')).astype(np.float64)


def piece(rgb):
    """The furniture and its floor shadow: anything that is not the near-white backdrop."""
    chroma = rgb.max(2) - rgb.min(2)
    solid = (rgb.min(2) < 243) | (chroma > 6)
    return ndi.binary_fill_holes(ndi.binary_opening(solid, iterations=2))


def backdrop(rgb):
    """Near-white pixels connected to the image border."""
    light = (rgb.min(2) >= 236) & ((rgb.max(2) - rgb.min(2)) <= 6)
    labels, _ = ndi.label(light)
    edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    return np.isin(labels, edge[edge > 0])


def fabric(master, shape):
    """Upholstery in the ivory master: light pixels, plus the shaded folds they enclose.
    The plinth and the floor shadow are dark in the master and stay out."""
    light = master @ LUMA
    cloth = shape & (light > 150)
    cloth = ndi.binary_closing(cloth, iterations=6) & shape
    cloth = ndi.binary_fill_holes(cloth)
    cloth = ndi.binary_opening(cloth, iterations=3)
    labels, n = ndi.label(cloth)
    sizes = ndi.sum(cloth, labels, range(1, n + 1))
    return np.isin(labels, 1 + np.flatnonzero(sizes > 0.002 * cloth.size))


def matte(master, cloth, shape):
    """One alpha for the master and its three colours, as the site's other studio layers have.
    The sofa and its plinth are opaque; the floor shadow keeps its depth as partial alpha."""
    darkest = master.min(2)
    solid = ndi.binary_fill_holes(cloth | (shape & (darkest < 185)))
    solid = ndi.binary_opening(solid, iterations=2)
    edge = np.clip(ndi.gaussian_filter(solid.astype(np.float64), 0.8), 0, 1)
    shadow = np.clip((253 - darkest) / 253, 0, 1) * shape
    return np.maximum(edge, shadow)


def save(rgb, alpha, name):
    """Colour is unmultiplied against white, so on the site's white cards it reads exactly as generated."""
    a = np.maximum(alpha, 1e-3)[..., None]
    colour = np.clip((rgb - 255 * (1 - a)) / a, 0, 255)
    pixels = np.dstack([colour, alpha * 255])
    image = Image.fromarray(np.clip(np.rint(pixels), 0, 255).astype(np.uint8), 'RGBA')
    image.save(os.path.join(STUDIO, name + '.webp'), quality=94, alpha_quality=100, method=6)
    for width in (400, 800):
        small = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
        small.save(os.path.join(STUDIO, f'{name}-w{width}.webp'), quality=90, alpha_quality=100, method=6)


for module in ('corner', 'centre', 'ottoman'):
    master = load(module + '-master')
    colours = {code: load(f'{module}-{code}') for code in TONE}
    shape = piece(master)
    for rgb in colours.values():
        shape |= piece(rgb)
    cloth = fabric(master, shape)
    core = ndi.binary_erosion(cloth, iterations=12)
    # Only the upholstery changes between fabrics: the plinth and floor shadow come from the master,
    # since the simulations redrew the aluminium a few levels lighter or darker each time.
    reach = ndi.binary_dilation(cloth, iterations=3)
    weight = np.clip(ndi.gaussian_filter(reach.astype(np.float64), 1.5), 0, 1)[..., None]
    alpha = matte(master, cloth, shape)
    base = {'corner': 'base-sicily', 'centre': 'base-sicily-centre', 'ottoman': 'base-sicily-ottoman'}[module]
    save(master, alpha, base)
    for code, rgb in colours.items():
        # Median rather than mean: the scatter-cushion piping and the deepest folds stay out of it.
        median = np.median(rgb[core], axis=0)
        gain = np.array(TONE[code]) / median
        out = master * (1 - weight) + np.clip(rgb * gain, 0, 255) * weight
        save(out, alpha, NAME[module].format(code))
        print(f'{module} {code}: fabric median {np.round(median)} -> {TONE[code]}, gain {np.round(gain, 3)}')
    if CHECK:
        Image.fromarray((np.stack([cloth * 255, core * 255, alpha * 255], 2)).astype(np.uint8)).save(
            os.path.join(CHECK, f'mask-{module}.png'))
