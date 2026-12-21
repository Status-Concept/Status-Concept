"""Beige (P4) aluminium colour study of the Tray side table.

The archive has one photograph of the Tray in beige aluminium
(public/product-images/catalog/side-table-tray/06.webp) and, from the same shoot and
angle, the charcoal Tray (03.webp). Comparing the two at the same spots gives how much
lighter and warmer the beige is than the charcoal under identical light.

That change is applied to the two clean white-background charcoal photographs the site
already uses (collection-originals/side-table-tray-3 and -4), so beige gets the same two
views as the other finishes. Shape, light and shadow stay exactly as photographed.

  python scripts/tray-beige-study.py
  TRAY_CHECK=path.jpg python scripts/tray-beige-study.py   also saves a comparison sheet
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), '..')
IMAGES = os.path.join(ROOT, 'public', 'product-images')
LUMA = np.array([0.2126, 0.7152, 0.0722])
# The same surfaces in both archive photographs: table top, base plate and upright, as (y0, y1, x0, x1).
SPOTS = [(160, 200, 450, 850), (600, 660, 620, 760), (300, 520, 640, 680)]


def load(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(float)


def calibration():
    charcoal = load(os.path.join(IMAGES, 'catalog', 'side-table-tray', '03.webp'))
    beige = load(os.path.join(IMAGES, 'catalog', 'side-table-tray', '06.webp'))
    gains, tints = [], []
    for y0, y1, x0, x1 in SPOTS:
        c = np.median(charcoal[y0:y1, x0:x1].reshape(-1, 3), axis=0)
        b = np.median(beige[y0:y1, x0:x1].reshape(-1, 3), axis=0)
        gains.append((b @ LUMA) / (c @ LUMA))
        tints.append(b / (b @ LUMA))
    # The upright's charcoal picks up a blue reflection: judge the beige's tint by its broad, flat surfaces.
    return float(np.mean(gains)), np.mean(tints[:2], axis=0)


def save(image, path):
    image.save(path, 'WEBP', quality=90, method=4)
    for width in (400, 800):
        height = round(image.height * width / image.width)
        image.resize((width, height), Image.LANCZOS).save(path.replace('.webp', f'-w{width}.webp'), 'WEBP', quality=82, method=4)


def main():
    gain, tint = calibration()
    print(f'beige is {gain:.3f}x the charcoal\'s light, tint {np.round(tint, 3)}')
    outputs = []
    for index, source in enumerate(['side-table-tray-3', 'side-table-tray-4'], start=1):
        photo = load(os.path.join(IMAGES, 'collection-originals', source + '.webp'))
        light = photo @ LUMA
        core = ndimage.binary_opening(light < 165, iterations=1)
        _, nearest = ndimage.distance_transform_edt(~core, return_indices=True)
        own = photo[nearest[0], nearest[1]]
        own_light = own @ LUMA
        # How much of each outline pixel is table rather than the white backdrop.
        share = np.clip((255 - light) / np.maximum(255 - own_light, 1), 0, 1)
        share[~ndimage.binary_dilation(core, iterations=2)] = 0
        share[core] = 1
        painted = np.clip(tint[None, None, :] * (gain * light)[..., None], 0, 255)
        # An outline pixel moves by its share of its table pixel's change, so the contact
        # shadow under the base keeps its own grey instead of being repainted.
        change = np.clip(tint[None, None, :] * (gain * own_light)[..., None], 0, 255) - own
        # Squared, so a pixel that is mostly backdrop or shadow barely moves and leaves no pale rim.
        result = np.where(core[..., None], painted, photo + share[..., None] ** 2 * change)
        image = Image.fromarray(np.clip(result, 0, 255).round().astype('uint8'), 'RGB')
        path = os.path.join(IMAGES, 'studio', f'study-side-table-tray-beige-{index}.webp')
        save(image, path)
        outputs.append(image)
        print(path, image.size)
    check = os.environ.get('TRAY_CHECK')
    if check:
        beige = Image.open(os.path.join(IMAGES, 'catalog', 'side-table-tray', '06.webp')).convert('RGB')
        swatch = Image.open(os.path.join(ROOT, 'public', 'materials', 'table', 'P4.webp')).convert('RGB')
        tiles = [beige, outputs[0], outputs[1], swatch]
        h = 600
        tiles = [t.resize((round(t.width * h / t.height), h)) for t in tiles]
        sheet = Image.new('RGB', (sum(t.width for t in tiles), h), 'white')
        x = 0
        for t in tiles:
            sheet.paste(t, (x, 0))
            x += t.width
        sheet.save(check, quality=88)


if __name__ == '__main__':
    main()
