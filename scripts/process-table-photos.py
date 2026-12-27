"""Cut the Lisbon and Florida finish photographs for the site.

Every frame and top of every length is a Higgsfield edit of one checked photograph of that
length: only the materials change, so the table stands in the same place in all of them.
docs/photography/table-angles/table-finish-jobs.json records the job behind each image, its
source and the length each was measured at. The 4K downloads are too large to keep in Git:
fetch them again from those jobs into one folder, named <model>-<cm>-<frame>-<top>.png.

The site shows the -v2 pictures. They started from this script's result (Laguna: from six edits
of its own) and were then matched to the material samples; the jobs file lists the tones.
This script writes names without -v2, which the site does not use.
The Florida ones are the -v3: the same pictures mirrored, so that every table points to the same side.

Each image gets a pure white background (the soft floor shadow is kept) and is cut with one
box per length, the box that holds the table in all twenty finishes, so switching finish never
moves the table. The result is 3200 px wide, with the -w400 and -w800 copies beside it.

  python scripts/process-table-photos.py <folder of downloads>
  python scripts/process-table-photos.py <folder> lisbon-226     one length only
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
STUDIO = os.path.join(ROOT, 'public', 'product-images', 'studio')

# Keep in step with src/data/tableFinishes.js. Each table shows one length for all its sizes
# (owner, 21-12-2026): Lisbon 226 and Florida 240. The 166, 284 and 300 jobs stay in the jobs file.
LENGTHS = ['lisbon-226', 'florida-240']
ALUMINIUM = ['PW1', 'P1', 'P2', 'P3', 'P4']
CERAMIC = ['snow-mountain', 'armani-grey', 'australia-sandstone', 'beige-cement']

WIDTH = 3200
ASPECT = 3 / 2
MARGIN = .045          # white space around the table, as a share of the box width
OBJECT = 238           # a pixel darker than this (in any channel) belongs to the table or its shadow
QUALITY, VARIANT_QUALITY = 86, 78   # VARIANT_QUALITY matches scripts/generate-image-variants.mjs


def whiten(rgb):
    """Scale the backdrop to pure white and let near-white pixels settle into it."""
    h, w, _ = rgb.shape
    band = max(8, h // 40)
    border = np.concatenate([rgb[:band].reshape(-1, 3), rgb[-band:].reshape(-1, 3),
                             rgb[:, :band].reshape(-1, 3), rgb[:, -band:].reshape(-1, 3)])
    backdrop = np.median(border, axis=0)
    out = np.clip(rgb * (255.0 / np.maximum(backdrop, 1)), 0, 255)
    low = out.min(axis=-1, keepdims=True)
    blend = np.clip((low - 246) / 7, 0, 1)
    return out * (1 - blend) + 255 * blend


def box_for(images):
    """The smallest 3:2 box, with a margin, that holds the table in every image of one length."""
    x0 = y0 = 10 ** 9
    x1 = y1 = 0
    for rgb in images:
        ys, xs = np.nonzero(rgb.min(axis=-1) < OBJECT)
        x0, x1 = min(x0, xs.min()), max(x1, xs.max())
        y0, y1 = min(y0, ys.min()), max(y1, ys.max())
    w, h = x1 - x0, y1 - y0
    pad = MARGIN * max(w, h * ASPECT)
    w, h = w + 2 * pad, h + 2 * pad
    w, h = max(w, h * ASPECT), max(h, w / ASPECT)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return [round(cx - w / 2), round(cy - h / 2), round(cx + w / 2), round(cy + h / 2)]


def crop(rgb, box):
    """Cut the box out, padding with white where it runs past the picture."""
    x0, y0, x1, y1 = box
    out = np.full((y1 - y0, x1 - x0, 3), 255, np.float32)
    h, w, _ = rgb.shape
    sx0, sy0, sx1, sy1 = max(x0, 0), max(y0, 0), min(x1, w), min(y1, h)
    out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = rgb[sy0:sy1, sx0:sx1]
    return out


def save(rgb, stem):
    im = Image.fromarray(np.round(rgb).astype(np.uint8))
    im = im.resize((WIDTH, round(WIDTH / ASPECT)), Image.LANCZOS)
    im.save(os.path.join(STUDIO, stem + '.webp'), quality=QUALITY, method=6)
    for w in (400, 800):
        small = im.resize((w, round(w / ASPECT)), Image.LANCZOS)
        small.save(os.path.join(STUDIO, '%s-w%d.webp' % (stem, w)), quality=VARIANT_QUALITY, method=6)


def run(folder, length):
    names = ['%s-%s-%s' % (length, frame, top) for frame in ALUMINIUM for top in CERAMIC]
    missing = [n for n in names if not os.path.exists(os.path.join(folder, n + '.png'))]
    if missing:
        sys.exit('missing downloads: ' + ', '.join(missing))
    images = [whiten(np.asarray(Image.open(os.path.join(folder, n + '.png')).convert('RGB'), np.float32))
              for n in names]
    box = box_for(images)
    for name, rgb in zip(names, images):
        save(crop(rgb, box), 'table-' + name)
    print(length, 'box', box, len(names), 'finishes')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    folder = sys.argv[1]
    for length in sys.argv[2:] or LENGTHS:
        run(folder, length)
