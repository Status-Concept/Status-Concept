"""Beige (P4) aluminium colour study of the Tray side table.

The beige is the light warm beige of the Lisbon, Florida and Laguna tables (owner, 23 December 2026).
The archive's one photograph of a beige Tray is much darker and greyer, so it is not used.

The two photographs of the white Tray (collection-originals/side-table-tray-1 and -2) are toned to
that beige: a surface keeps its share of the light on the table top. Shape, light and floor shadow
stay as photographed. The outline is taken from the photograph too; where the table meets its own
shadow it is traced by hand (TRACE).

  python scripts/tray-beige-study.py [folder]     writes to the site's pictures, or to another folder
Needs what scripts/requirements.txt lists.
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

IMAGES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'product-images')
# The lit parts of the Beige frames on the three dining tables, and how each colour falls off in
# their shade: it turns a little warmer there.
LIT = (173, 162, 147)
FALL = (.96, 1.04, 1.18)
LUMA = np.array([.2126, .7152, .0722], np.float32)
# Per view: the end of its file name (a changed picture needs a new one, browsers keep the old),
# the table with its shadow, part of the table top, and the tone where paper begins.
VIEWS = {
    1: {'name': '1-v2', 'box': (640, 200, 2030, 1570), 'top': (330, 400, 900, 1700), 'edge': 243},
    2: {'name': '2-v3', 'box': (60, 130, 2130, 2520), 'top': (400, 700, 700, 1500), 'edge': 245},
}
# Nothing outside these points is table. They follow its edge only where a shadow touches it.
TRACE = {
    1: [(660, 220), (2010, 220), (2010, 1380), (1700, 1400),
        # The base: along the front, round the left corner and up the left side.
        (1683, 1408), (1679, 1411), (1672, 1412.8), (1095, 1500.4), (1086, 1502), (1080, 1501), (1076, 1497.8), (930.1, 1260),
        (914, 1233.8), (900, 1228), (660, 1228)],
    2: [(100, 160), (2090, 160), (2090, 500), (1760, 825),
        # The front corner of the top.
        (1679, 832.5), (1670, 846), (1660, 860), (1650, 872), (1640, 883), (1630, 891.5), (1620, 897.8), (1610, 900.8), (1600, 901.6),
        (1590, 901.6), (1580, 930), (1230, 930), (1190, 1440),
        # The upright's foot, then the base: along the back, down the right side and round the front to the left corner.
        (1163.5, 1470), (1158.4, 1561.5), (1690, 1763.7), (1695.3, 1765.8), (1699.5, 1767.4), (1703.6, 1769), (1707.5, 1770.9),
        (1711.2, 1773), (1714.8, 1775.6), (1717.7, 1778.6), (1720.4, 1782.8), (1722.3, 1787.6), (1722.9, 1792.8), (1722.5, 1798.1),
        (1721.2, 1803.5), (1719.2, 1808.8), (1716.8, 1813.9), (1714.2, 1818.9), (1711.6, 1823.4), (1709.1, 1827.6),
        (1430.1, 2364.5), (1427.6, 2368.7), (1424.5, 2372.8), (1420.7, 2376.5), (1416.4, 2379.8), (1411.7, 2382.5), (1406.5, 2384.6),
        (1401.1, 2386), (1395.7, 2386.7), (1390.3, 2386.6), (1385, 2385.9), (1380.1, 2384.5), (1375.6, 2382.7), (1330, 2360.7),
        (1040, 2221), (900, 2153),
        (560, 1989.5), (538, 1978.5), (527, 1972), (519, 1966), (512, 1957), (500, 1946), (100, 1946)],
}


def linear(v):
    v = np.asarray(v, np.float32) / 255
    return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)


def display(v):
    return 255 * np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - .055)


def nearest(mask):
    """For every pixel, the closest pixel inside the mask."""
    return tuple(ndi.distance_transform_edt(~mask, return_distances=False, return_indices=True))


def coverage(light, paper, number, x0, y0):
    """How much of each pixel is table, without its shadow."""
    trace = Image.new('L', (light.shape[1] * 4, light.shape[0] * 4))
    ImageDraw.Draw(trace).polygon([((x - x0) * 4 + 2, (y - y0) * 4 + 2) for x, y in TRACE[number]], fill=255)
    traced = np.asarray(trace.resize(light.shape[::-1], Image.BOX)).astype(np.float32) / 255
    table = (ndi.gaussian_filter(light, .8) < VIEWS[number]['edge']) & ndi.binary_dilation(traced > .5, iterations=4)
    white = np.zeros_like(table)
    if number == 2:
        # The bright line along the front of the top is as white as the paper.
        rows, columns = np.ogrid[y0:y0 + light.shape[0], x0:x0 + light.shape[1]]
        line = np.abs(rows - 480 - .277 * (columns - 140)) < 14
        white = ndi.binary_closing(table, np.ones((13, 1))) & line & ~table
    label, _ = ndi.label(table | white)
    table = label == np.argmax(np.bincount(label.ravel())[1:]) + 1
    holes, _ = ndi.label(~table)
    small = np.bincount(holes.ravel()) < 5000
    small[holes[0, 0]] = False
    table |= small[holes]
    # The pixels of the outline are part table, part paper: their share follows from the tone just inside.
    core = ndi.binary_erosion(table, iterations=3) | (table & white)
    contrast = paper - 1 - light[nearest(core)]
    share = np.where(contrast > 9, (paper - 1 - light) / np.maximum(contrast, 9), table)
    share = np.where(core, 1, np.clip(share, 0, 1) * ndi.binary_dilation(table)).astype(np.float32)
    return np.clip(ndi.gaussian_filter(share, 1) * 1.6 - .3, 0, 1) * traced


def study(number):
    view = VIEWS[number]
    photo = Image.open(os.path.join(IMAGES, 'collection-originals', f'side-table-tray-{number}.webp')).convert('RGB')
    x0, y0, x1, y1 = view['box']
    whole = np.asarray(photo).astype(np.float32) @ LUMA
    paper = float(np.median(whole[:60]))
    r0, r1, c0, c1 = view['top']
    top = float(np.median(linear(whole[r0:r1, c0:c1])))
    light = whole[y0:y1, x0:x1]
    cover = coverage(light, paper, number, x0, y0)
    table = cover > .5
    # The last pixels of the outline are part paper: they take the tone just inside.
    tone = np.minimum(light, light[nearest(ndi.binary_erosion(table, iterations=2))] + 4)
    colour = display(linear(LIT) * np.clip(linear(tone) / top, 0, 1.35)[..., None] ** np.array(FALL, np.float32))
    # Floor shadow: how much darker than the paper, read a little away from the table.
    floor = light[nearest(~ndi.binary_dilation(table, iterations=2))]
    shadow = np.clip(1 - ndi.gaussian_filter(floor, 1.5) / paper - .008, 0, 1)
    alpha = cover + (1 - cover) * shadow
    layer = np.dstack([colour * (cover / np.maximum(alpha, 1e-6))[..., None], alpha * 255]).round().clip(0, 255).astype(np.uint8)
    image = Image.new('RGBA', photo.size)
    image.paste(Image.fromarray(layer, 'RGBA'), (x0, y0))
    return image


def save(number):
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(IMAGES, 'studio')
    image = study(number)
    path = os.path.join(out, 'study-side-table-tray-beige-' + VIEWS[number]['name'])
    image.save(path + '.webp', 'WEBP', quality=92, method=6)
    for width in (400, 800):
        size = (width, round(image.height * width / image.width))
        image.resize(size, Image.LANCZOS).save(f'{path}-w{width}.webp', 'WEBP', quality=84, method=6)
    print(path + '.webp', image.size, os.path.getsize(path + '.webp') // 1000, 'KB')


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as pool:
        list(pool.map(save, VIEWS))
