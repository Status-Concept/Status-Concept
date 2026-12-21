"""Bring the upholstery in every fabric preview to the measured reference colour.

The references are the fabric tones the owner confirmed as accurate (one product per
fabric). Only the fabric changes: it is found as the area that differs between the
colour variants of one view, so frames, wood, tables and the background stay as they are.
Run again after scripts/studio-fabrics.mjs, which writes the uncorrected tones.

  python scripts/correct-fabric-colours.py            report only
  python scripts/correct-fabric-colours.py --write    rewrite the photographs and their -w400/-w800 copies
  python scripts/correct-fabric-colours.py --write --only nature-grey    one fabric only
"""
import os
import re
import sys

import numpy as np
from PIL import Image, ImageFilter

STUDIO = os.path.join(os.path.dirname(__file__), '..', 'public', 'product-images', 'studio')
REFERENCE = {
    'lead-chine': (167, 166, 169),
    'nature-grey': (153, 146, 142),  # owner's daylight photo of the fabric, 21-12-2026
    'sooty': (51, 51, 53),
    'savanna-whisper': (161, 164, 162),
    'lungo-002': (192, 188, 179),
}
# How much brighter the lit folds are than the typical fabric tone in the confirmed photographs.
HIGHLIGHT = {'lead-chine': 1.20, 'nature-grey': 1.32, 'sooty': 1.93, 'savanna-whisper': 1.22, 'lungo-002': 1.13}
TOLERANCE = 6  # RGB distance below which a photograph is left alone
LUMA = np.array([0.2126, 0.7152, 0.0722])


def load(name):
    return Image.open(os.path.join(STUDIO, name)).convert('RGBA')


def groups():
    found = {}
    for name in sorted(os.listdir(STUDIO)):
        if re.search(r'-w\d+\.webp$', name) or name.startswith(('photo-', 'base-')):
            continue
        for fabric in REFERENCE:
            if fabric in name:
                found.setdefault(name.replace(fabric, '*'), {})[fabric] = name
                break
    return found


def fabric_mask(arrays, study):
    """Soft mask of the pixels whose colour follows the chosen fabric."""
    names = list(arrays)
    diff = np.zeros(arrays[names[0]].shape[:2])
    for i, first in enumerate(names):
        for second in names[i + 1:]:
            diff = np.maximum(diff, np.abs(arrays[first] - arrays[second]).max(axis=2))
    # Generated studies redraw the whole picture, so small differences are noise there.
    low, span = (35, 40) if study else (6, 16)
    mask = np.clip((diff - low) / span, 0, 1)
    soft = Image.fromarray((mask * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    return np.asarray(soft).astype(float) / 255


def recolour(rgb, core, fabric):
    """Redraw the fabric in the reference tone, keeping its own folds and shadows."""
    light = rgb @ LUMA
    middle = np.median(light[core])
    own = np.percentile(light[core], 95) / middle
    # Never add contrast; soften it when the folds are harsher than in the reference.
    power = float(np.clip(np.log(HIGHLIGHT[fabric]) / np.log(max(own, 1.01)), 0.5, 1.0))
    tone = np.array(REFERENCE[fabric], dtype=float) * (np.maximum(light, 1) / middle)[..., None] ** power
    return np.where(tone > 228, 255 - 27 * np.exp((228 - tone) / 27), tone)


def main(write, only=None):
    changed = skipped = 0
    for group, files in groups().items():
        study = group.startswith('study-')
        images = {fabric: load(name) for fabric, name in files.items()}
        size = next(iter(images.values())).size
        arrays = {fabric: np.asarray(image.resize(size)).astype(float)[..., :3] for fabric, image in images.items()}
        if len(arrays) < 2 or (study and 'sooty' not in arrays):
            print(f'SKIP  {group}: needs a second colour of the same view to find the fabric')
            skipped += len(files)
            continue
        mask = fabric_mask(arrays, study)
        core = mask > 0.9
        if study and np.median(arrays['sooty'][core] @ LUMA) > 100:
            print(f'SKIP  {group}: the Sooty study is not dark, so the fabric cannot be told apart')
            skipped += len(files)
            continue
        if core.mean() < 0.02:
            print(f'SKIP  {group}: fabric area too small to measure ({core.mean():.3f})')
            skipped += len(files)
            continue
        for fabric, name in files.items():
            if only and fabric != only:
                continue
            rgb = arrays[fabric]
            before = np.median(rgb[core], axis=0)
            target = np.array(REFERENCE[fabric], dtype=float)
            distance = float(np.linalg.norm(before - target))
            # A fabric median far from neutral means the mask caught wood or rope, not cloth.
            if before.max() - before.min() > 30:
                print(f'SKIP  {name}: measured {before.round()} is not a plain fabric tone')
                skipped += 1
                continue
            if distance <= TOLERANCE:
                print(f'OK    {name}: {before.round()} (distance {distance:.0f})')
                continue
            corrected = recolour(rgb, core, fabric)
            result = rgb * (1 - mask[..., None]) + corrected * mask[..., None]
            after = np.median(result[core], axis=0)
            print(f'FIX   {name}: {before.round()} -> {after.round()} (was {distance:.0f} away)')
            changed += 1
            if not write:
                continue
            pixels = np.asarray(images[fabric]).copy()
            pixels[..., :3] = np.clip(result, 0, 255).astype('uint8')
            full = Image.fromarray(pixels, 'RGBA')
            full.save(os.path.join(STUDIO, name), 'WEBP', quality=90, method=4)
            for width in (400, 800):
                small = os.path.join(STUDIO, name.replace('.webp', f'-w{width}.webp'))
                if os.path.exists(small):
                    height = round(full.height * width / full.width)
                    full.resize((width, height), Image.LANCZOS).save(small, 'WEBP', quality=82, method=4)
    print(f'{"rewrote" if write else "would rewrite"} {changed} photographs, skipped {skipped}')


if __name__ == '__main__':
    main('--write' in sys.argv, sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None)
