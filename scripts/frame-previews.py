"""Frame previews: the product photograph, and each of its fabric previews, with only the frame in another finish.

The fabric, the cushions, the table top, the straps, the parasol, the floor shadow and the white
background stay exactly as they are in the picture that is repainted.

docs/photography/frame-masks holds what is painted, at the size of the photograph:
  <view>.png           red: how much of the pixel is metal. Green: how clearly the background shows beside
                       it (0 between narrow slats). Blue: 255 inside the metal, 0 on the background, 128 at the edge.
  <view>-<frame>.webp  the metal in that finish, with its own light and shade. The colours are the ones
                       measured on the Tray side table, which the site shows in every finish.
The metal was drawn from the product photograph with an image model, lined up with it to the pixel, and
brought to those colours. It is a colour study, not a photograph. The Miami set's comes from scripts/miami-set.py.

  python scripts/frame-previews.py bali-single gibraltar   makes these views
  python scripts/frame-previews.py --all                   makes all of them
  python scripts/frame-previews.py --all --to <folder>     writes to another folder, to look at them first
Run it again after scripts/fabric-previews.py changed a fabric preview of one of these views.
A changed picture gets a new VERSION here and in src/colour-preview/variants.js: browsers keep pictures for hours.
Needs what scripts/requirements.txt lists.
"""
import importlib.util
import json
import os
import sys
from multiprocessing import Pool

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('fabric_previews', os.path.join(HERE, 'fabric-previews.py'))
fabric_previews = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fabric_previews)
load, save, PICTURES = fabric_previews.load, fabric_previews.save, fabric_previews.PICTURES

MASKS = os.path.join(HERE, '..', 'docs', 'photography', 'frame-masks')
VERSION = '-v1'
# These were made once more, after the others.
REMADE = {'bali-single': '-v2', 'gibraltar': '-v2'}
FRAMES = ('white', 'charcoal', 'permateak', 'beige')
# The finish each photograph shows: framePreviews in src/colour-preview/targets.js.
PHOTOGRAPHED = {
    'berlin': 'charcoal', 'berlin-u': 'white', 'berlin-front': 'white', 'berlin-side': 'white',
    'berlin-set': 'white', 'berlin-three-seat': 'white', 'berlin-armchair': 'white',
    'berlin-three-front': 'white', 'berlin-three-side': 'white',
    'luanda-armchair': 'charcoal', 'bali-single': 'charcoal', 'bali-double': 'white',
    'antigua-xl': 'white', 'gibraltar': 'charcoal', 'miami': 'permateak',
}


def carried(img, where):
    """The colour of the marked pixels, carried outwards from the nearest ones."""
    where = where.astype(np.float32)
    total, weight = 0, 0
    for size, part in ((1.3, 1), (2.6, 1e-3), (5.2, 1e-6), (12, 1e-9)):
        total = total + cv2.GaussianBlur(img * where[..., None], (0, 0), size) * part
        weight = weight + cv2.GaussianBlur(where, (0, 0), size) * part
    return total / np.maximum(weight, 1e-15)[..., None]


def repaint(img, mask, metal):
    """An edge pixel is part metal, part background. It is put together again with the new metal."""
    share, room, zone = mask[..., :1] / 255, mask[..., 1:2] / 255, mask[..., 2]
    img, metal = img.astype(np.float32), metal.astype(np.float32)
    inside = zone > 200
    old = np.where(inside[..., None], img, carried(img, inside))
    ground = carried(img, zone < 50)
    # What the two colours do not explain, a seam or a shadow, stays where there is little metal.
    rest = (img - share * old - (1 - share) * ground) * np.clip((.4 - share) / .4, 0, 1)
    clean = share * metal + (1 - share) * (ground + rest)
    plain = img + share * (metal - old)
    return np.where(share > 0, room * clean + (1 - room) * plain, img)


def make(job):
    view, details, folder = job
    mask = np.asarray(Image.open(os.path.join(MASKS, view + '.png')).convert('RGB')).astype(np.float32)
    # A view with an opening fabric is first shown in it, not as photographed.
    sources = {} if 'opening' in details else {'': os.path.join(PICTURES, details['photograph'])}
    for fabric in details['fabrics']:
        name = f'{view}-{fabric}'
        version = '-v6' if fabric_previews.REMADE.search(name) else fabric_previews.VERSION
        sources['-' + fabric] = os.path.join(PICTURES, 'studio', name + version + '.webp')
    count = 0
    for fabric, source in sources.items():
        img, alpha = load(source)
        if img.shape != mask.shape:
            return f'{view}{fabric}: the mask is {mask.shape[1]}x{mask.shape[0]}, the picture {img.shape[1]}x{img.shape[0]}'
        for frame in FRAMES:
            if frame == PHOTOGRAPHED[view]:
                continue
            metal = np.asarray(Image.open(os.path.join(MASKS, f'{view}-{frame}.webp')).convert('RGB'))
            new = np.clip(repaint(img, mask, metal), 0, 255)
            save(new, os.path.join(folder, f'{view}-{frame}-frame{fabric}{REMADE.get(view, VERSION)}.webp'),
                 None if alpha is None else np.maximum(alpha, mask[..., 0] / 255))
            count += 1
    return f'{view}: {count} pictures'


if __name__ == '__main__':
    words = sys.argv[1:]
    folder = os.path.join(PICTURES, 'studio')
    if '--to' in words:
        at = words.index('--to')
        folder = words[at + 1]
        words[at:at + 2] = []
    names = [word for word in words if not word.startswith('--')]
    unknown = set(names) - set(PHOTOGRAPHED)
    if unknown or not (names or '--all' in words):
        sys.exit(f'Unknown view: {", ".join(sorted(unknown))}' if unknown else __doc__)
    with open(os.path.join(fabric_previews.MASKS, 'views.json'), encoding='utf-8') as file:
        views = json.load(file)
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        for line in pool.imap(make, [(view, views[view], folder) for view in names or PHOTOGRAPHED]):
            print(line, flush=True)
