"""The plain weave of Savane Whisper, drawn on the upholstery of a fabric preview.

A preview keeps the cloth of its photograph and changes only the tone. Savane Whisper is woven
over and under in threads of uneven thickness, which none of those photographs shows. Here the old
texture is taken out, seams, folds and light stay, and the weave is laid on each side of the piece
in its own perspective. Nothing outside the mask changes.

docs/photography/fabric-masks/savane-weave.json holds, for each view:
  thread    width of a thread in pixels: half as wide where the piece is half the size
  strength  how far the weave departs from the tone, in levels
  contrast  of the light and shade that is kept (1.12)
  flat      share of the weave left on a seat seen almost edge-on (1)
  grain     share of the photograph's own fine texture that is kept (0)
  faces     corners in the picture (top left, top right, bottom right, bottom left), then the
            width and height of the cloth there, and 1 for a seat seen almost edge-on
"""
import json
import os

import cv2
import numpy as np

SETTINGS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'photography', 'fabric-masks', 'savane-weave.json')
# The tone the owner confirmed on the woven pictures: upholsteryRGB in src/colour-preview/fabricDisplay.js.
LEVEL, CAST = 181, (.4, 0, .2)
LIGHT = np.float32([.299, .587, .114])

with open(SETTINGS, encoding='utf-8') as file:
    WOVEN = json.load(file)


def blur(x, sigma):
    return cv2.GaussianBlur(x, (0, 0), sigma)


def cloth(w, h, thread, rng):
    """A flat piece of the weave: mean 0, deviation 1."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = x / thread, y / thread
    column, row = np.floor(u).astype(int), np.floor(v).astype(int)
    du, dv = u - column - .5, v - row - .5
    over = ((column + row) % 2).astype(np.float32)
    round_thread = over * (1 - 3.2 * dv ** 2 - du ** 2) + (1 - over) * (1 - 3.2 * du ** 2 - dv ** 2)

    def tones(threads, length):
        """The tone of each thread, changing slowly along it."""
        slow = rng.normal(0, 1, (threads, length // 14 + 3)).astype(np.float32)
        return cv2.resize(slow, (length, threads), interpolation=cv2.INTER_CUBIC) + .35 * rng.normal(0, 1, (threads, 1))

    columns, rows = column.max() + 1, row.max() + 1
    across = tones(rows, columns)[row, column]
    down = tones(columns, rows)[column, row]
    # Threads thinner than two pixels cannot show their round shape, only their tone.
    shape, tone = (.62, .12) if thread > 2.5 else (0, .3)
    t = round_thread * shape + (over * across + (1 - over) * down) * tone + rng.normal(0, .16, (h, w))
    return ((t - t.mean()) / t.std()).astype(np.float32)


def lay(shape, thread, faces, flat):
    """The weave over the whole picture, face by face, and how much of it each place shows."""
    h, w = shape
    rng = np.random.default_rng(7)
    threads, share = cloth(w, h, thread, rng), np.ones(shape, np.float32)
    for corners, across, down, *edge_on in faces:
        turn = cv2.getPerspectiveTransform(np.float32([[0, 0], [across, 0], [across, down], [0, down]]), np.float32(corners))
        piece = cv2.warpPerspective(cloth(across, down, thread, rng), turn, (w, h), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)
        area = np.zeros(shape, np.float32)
        cv2.fillPoly(area, [np.int32(corners)], 1)
        area = blur(area, 1.6)
        threads = threads * (1 - area) + piece * area
        share = share * (1 - area) + (flat if edge_on else 1) * area
    return threads, share


def weave(img, alpha, m, thread, strength, contrast=1.12, flat=1, grain=0, faces=()):
    """The picture, on white, with the weave on its fabric. m marks the fabric."""
    a = np.ones(m.shape, np.float32) if alpha is None else alpha
    # The fabric's own colour, without the white behind a soft outline.
    own = np.clip((img - 255 * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0, 255)
    light = (own @ LIGHT).astype(np.float32)
    inside = m.astype(np.float32)
    size = thread / 3.6 if thread >= 2 else .55

    def smooth(sigma):
        return blur(light * inside, sigma) / np.maximum(blur(inside, sigma), 1e-3)

    # Seams, folds and the outline stay as photographed: there the light changes within a few pixels.
    seam = blur((np.abs(smooth(3 * size) - smooth(11 * size)) > 4.6).astype(np.float32), 3.5 * size)
    seam = np.maximum(np.clip(seam * 2.2, 0, 1), np.clip(blur(1 - inside, 5 * size) * 4, 0, 1))
    shade = smooth(5.5 * size) * (1 - seam) + (light * .55 + smooth(1.6 * size) * .45) * seam
    shade = (shade - np.median(shade[m])) * contrast + LEVEL

    threads, share = lay(m.shape, thread, faces, flat)
    threads = (threads * .8 + blur(threads, 1) * .7) * share
    threads += (light - smooth(2.2 * size + .6)) * grain / strength * (1 - seam)
    tone = shade + threads * strength * np.clip(shade / LEVEL, .5, 1.1) * (1 - .55 * seam)
    new = np.clip(tone[..., None] + np.float32(CAST), 0, 255) * a[..., None] + 255 * (1 - a[..., None])
    return np.where(m[..., None], new, img)
