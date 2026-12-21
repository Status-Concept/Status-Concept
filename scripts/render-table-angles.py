"""Render every aluminium frame and ceramic top on the Laguna table.

Lisbon and Florida are no longer drawn here: their finishes are Higgsfield edits of their own
photographs, put on the site by scripts/process-table-photos.py. The old redraw of those two is
kept behind --legacy.

The sources in docs/photography/table-angles are sharp studio views of each table alone on
white (Higgsfield, 20 December 2026, each checked against the product's own photographs).
The Lisbon and Florida views are 4K upscales of those checked views.
The frame and the top are found in each view, the top is redrawn from the showroom ceramic
sample photographs and the frame from the aluminium swatches. The table's own shading is kept.

Lisbon and Florida are drawn at every length the supplier lists. Each view's camera is measured
from the perspective of its top, and the table is lengthened or shortened in that perspective:
the far half moves along the table's long side and the middle section is repeated or removed.
The width and the height are kept, because the supplier lists only the lengths.

  python scripts/render-table-angles.py                 render all tables
  python scripts/render-table-angles.py laguna          render one table
  python scripts/render-table-angles.py --check         also write mask overlays and length views to the scratch folder given by TABLE_CHECK_DIR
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
# The same samples, upscaled to 2048 px (Higgsfield, 20 December 2026) for views clients zoom into.
HIRES = {'snow-mountain', 'armani-grey', 'australia-sandstone', 'beige-cement', 'PW1'}
# Sample repeats across the short side of the top, and the share of the sample's own variation kept.
TILE = {'snow-mountain': (.45, .9), 'armani-grey': (.45, .9), 'australia-sandstone': (2.4, .7), 'beige-cement': (2, .7)}
# frame: the finish the source shows. seed: a point on the top, in a 2400 px wide view.
# length: how many short sides fit along the long side (when no sizes are given).
# photographed: the length in cm the source shows. sizes: the lengths the supplier lists.
MODELS = {
    'lisbon': {'source': 'lisbon-3q-4k.jpg', 'frame': 'PW1', 'seed': (1200, 600), 'round': False,
               'photographed': 284, 'sizes': [166, 226, 284], 'width': 3200, 'hires': True,
               'long': 'right', 'ratio': 3.27, 'leg': (.05, .12)},
    'florida': {'source': 'florida-3q-4k.jpg', 'frame': 'P1', 'seed': (1300, 600), 'round': False,
                'photographed': 240, 'sizes': [240, 300], 'width': 3200, 'hires': True,
                'long': 'left', 'ratio': 2.4, 'leg': (.06, .14)},
    'laguna': {'source': 'laguna-3q.jpg', 'frame': 'P1', 'seed': (1200, 400), 'round': True, 'length': 1.4,
               'width': 1800, 'hires': False},
}
# How far below the top its rails sit, as a share of the table's height.
RAIL = .03
LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
# Mask and filter sizes were tuned on 2400 px wide views; larger views scale them.
TUNED = 2400
SHADOW = np.array([38.0, 38.0, 40.0], dtype=np.float32)


def load(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.float32)


def sample(code, hires=False):
    if hires and code in HIRES:
        data = np.asarray(Image.open(os.path.join(SAMPLES, 'hires', code + '.jpg')).convert('RGB')).astype(np.float32)
    else:
        data = np.asarray(Image.open(os.path.join(SAMPLES, SAMPLE_FILE[code] + '.jpg')).convert('RGB').resize((473, 473))).astype(np.float32)
    data = ndi.gaussian_filter(data, (.75, .75, 0))
    return data, data.reshape(-1, 3).mean(0)


def mirror(t, size=473):
    """Walk across a sample and back again, so the tiling has no seams."""
    span = size - 9
    m = np.mod(np.floor(t), 2 * span).astype(int)
    return 4 + np.where(m < span, m, 2 * span - 1 - m)


def steps(n, sc):
    return max(1, int(round(n * sc)))


def trim_to_edges(solid, sc):
    """A rectangular top's mask cut back to its four straight sides.

    Where white ceramic meets the white background the mask spills outward in ragged bumps. Each
    side is refitted as a straight line through the innermost edge points along it, and the mask
    is clipped to the four lines; rounded corners, which lie inside them, are kept.
    """
    ys, xs = np.nonzero(solid)
    pick = lambda i: np.array([xs[i], ys[i]], float)
    left, back, right, front = pick(xs.argmin()), pick(ys.argmin()), pick(xs.argmax()), pick(ys.argmax())
    outline = solid & ~ndi.binary_erosion(solid)
    oy, ox = np.nonzero(outline)
    points = np.column_stack([ox, oy]).astype(float)
    centre = np.array([xs.mean(), ys.mean()])
    corners = [front, right, back, left]
    lines = []
    for p0, p1 in zip(corners, corners[1:] + corners[:1]):
        along = (p1 - p0) / np.linalg.norm(p1 - p0)
        normal = np.array([along[1], -along[0]])
        if (centre - p0) @ normal > 0:
            normal = -normal
        t = (points - p0) @ along / np.linalg.norm(p1 - p0)
        d = (points - p0) @ normal
        near = (t > .1) & (t < .9) & (np.abs(d) < .1 * np.linalg.norm(p1 - p0))
        # The innermost point in each stretch of the side: bumps go outward.
        bins = np.minimum((t[near] - .1) / .8 * 24, 23).astype(int)
        inner = []
        for b in range(24):
            mine = bins == b
            if mine.any():
                k = np.argmin(d[near][mine])
                inner.append(points[near][mine][k])
        inner = np.array(inner)
        for _ in range(3):
            # A line x*n = c through them, dropping the ones far off it.
            c0 = inner.mean(0)
            n = np.linalg.svd(inner - c0)[2][-1]
            off = (inner - c0) @ n
            keep = np.abs(off) <= max(2.5 * np.median(np.abs(off)), 1.5 * sc)
            if keep.all() or keep.sum() < 4:
                break
            inner = inner[keep]
        n = n if (centre - c0) @ n > 0 else -n
        lines.append((c0, n))
    yy, xx = np.mgrid[0:solid.shape[0], 0:solid.shape[1]]
    side = [(xx - c0[0]) * n[0] + (yy - c0[1]) * n[1] for c0, n in lines]
    inside = np.all([d >= 0 for d in side], 0)
    # Small dents along the sides are filled in, away from the corners.
    core = ndi.binary_erosion(inside, iterations=steps(25, sc))
    # The two sides meeting at the back corner (sides 1 and 2) are seen from above: no edge shows there.
    behind_back = np.minimum(side[1], side[2])
    return inside & (solid | core), behind_back >= -1.5 * sc, behind_back


def masks(rgb, model, seed, trim=True):
    sc = rgb.shape[1] / TUNED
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
    label = labels[int(seed[1]), int(seed[0])]
    if not label:
        raise SystemExit('The seed point is not on the top of ' + model['source'])
    solid = ndi.binary_fill_holes(labels == label)
    solid = ndi.binary_opening(solid, iterations=steps(2, sc))
    # The camera is calibrated on the untrimmed top, as it was tuned; the drawn top is trimmed.
    seen = np.ones_like(solid)
    if trim and not model['round']:
        solid, seen, _ = trim_to_edges(solid, sc)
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
        band = ndi.binary_dilation(solid, iterations=steps(16 if teak else 7, sc)) & ~solid & (frame < .5) & (teak | (chroma < 14))
        edge = ndi.binary_closing(band & (light < 251), iterations=steps(2, sc)) & band
        edge = ndi.binary_fill_holes(solid | edge) & ~solid & seen
        # Whatever lies between the top and the rail just below it is the ceramic's edge too,
        # whatever its colour (Florida's is a warm grey).
        rail = frame > .5
        near_top = ndi.binary_dilation(solid, iterations=steps(16 if teak else 7, sc)) & ~solid
        edge |= near_top & ~rail & ndi.binary_dilation(rail, iterations=steps(6, sc)) & seen
        solid = solid | edge
        top = np.clip(ndi.gaussian_filter(solid.astype(np.float32), .8 * sc), 0, 1)
        top[~ndi.binary_dilation(solid, iterations=steps(2, sc))] = 0
    # Along the frame's outline a pixel is part frame and part white background: measure how much.
    body = frame > .9
    near = ndi.binary_dilation(frame > .5, iterations=steps(4, sc))
    if teak:
        coverage = np.clip(chroma / np.median(chroma[body]), 0, 1)
    else:
        coverage = np.clip((252 - light) / (252 - np.median(light[body])), 0, 1)
    frame = np.where(near, np.maximum(frame, coverage), 0) * (1 - top)
    return light, top, frame, solid & ~edge, edge


def homography(src, dst):
    rows = []
    for (x, y), (u, v) in zip(src, dst):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y, -u], [0, 0, 0, x, y, 1, -v * x, -v * y, -v]]
    return np.linalg.svd(np.array(rows, float))[2][-1].reshape(3, 3)


def calibrate(rgb, model):
    """The camera, in table coordinates: s along the long side (0 to 1 is the photographed length),
    a across it (0 to 1), z up from the top (the floor is at -1).

    The top's four corners fix the top plane, the visible legs meet at the vertical vanishing
    point, and the foot of the leg under the front corner fixes the height. Nothing is assumed about the lens.
    """
    h, w = rgb.shape[:2]
    sc = w / TUNED
    seed = (model['seed'][0] * sc, model['seed'][1] * sc)
    _, _, frame, solid, _ = masks(rgb, model, seed, trim=False)
    # The corners from the top's straightened sides; the legs from the untrimmed top they were tuned on.
    ys, xs = np.nonzero(masks(rgb, model, seed)[3])
    point = lambda i: (float(xs[i]), float(ys[i]))
    left, back, right, front = point(xs.argmin()), point(ys.argmin()), point(xs.argmax()), point(ys.argmax())
    end, side = (right, left) if model['long'] == 'right' else (left, right)
    top = homography([(0, 0), (1, 0), (0, 1), (1, 1)], [front, end, side, back])
    # The legs: tall frame parts clear of the top and its rails. Each stands under its nearest corner.
    corner_px = {(0, 0): front, (1, 0): end, (0, 1): side, (1, 1): back}
    clear = (frame > .5) & ~ndi.binary_dilation(solid, iterations=steps(40, sc))
    legs, count = ndi.label(clear)
    lines, feet, standing = [], [], {}
    h1, h2, h3 = top[:, 0], top[:, 1], top[:, 2]
    for i in range(1, count + 1):
        ly, lx = np.nonzero(legs == i)
        if len(ly) < 3000 * sc * sc:
            continue
        if ly.max() - ly.min() < .15 * h:
            # A leg mostly hidden behind the near rail: it still moves with its corner, the one
            # straight above it, but is too short to measure the camera by.
            above = [(abs(v[0] - lx.mean()), k) for k, v in corner_px.items() if v[1] < ly.min()]
            if above:
                standing[i] = min(above)[1]
            continue
        bottom = ly.max()
        # The lower part is leg alone (higher up a rail may join it): follow it up to each corner's height.
        part = ly > bottom - .35 * (bottom - ly.min())
        slope, offset = np.polyfit(ly[part], lx[part], 1)
        corner, _ = min(((v, abs(slope * v[1] + offset - v[0])) for v in corner_px.values() if v[1] < bottom - .1 * h), key=lambda kv: kv[1])
        standing[i] = next(k for k, v in corner_px.items() if v == corner)
        # Refit along the whole leg below the rail.
        part = (ly > corner[1] + .25 * (bottom - corner[1])) & (ly < bottom - .02 * (bottom - corner[1]))
        slope, offset = np.polyfit(ly[part], lx[part], 1)
        y0, y1 = corner[1] + .25 * (bottom - corner[1]), bottom
        line = np.cross([slope * y0 + offset, y0, 1], [slope * y1 + offset, y1, 1])
        lines.append(line / np.linalg.norm(line[:2]))
        feet.append((corner, np.array([slope * bottom + offset, bottom, 1.0])))
    if len(lines) < 2:
        raise SystemExit('Fewer than two legs found in ' + model['source'])
    vertical = np.linalg.svd(np.array(lines))[2][-1]
    # The height from the leg under the front corner, the nearest and largest in the photograph.
    corner, foot = max(feet, key=lambda f: f[0][1])
    s0, a0 = next(k for k, v in corner_px.items() if v == corner)
    base = s0 * h1 + a0 * h2 + h3
    # base - k * vertical lies on the foot's ray: solve for k.
    c1, c2 = np.cross(foot, base), np.cross(foot, vertical)
    vertical = (c1 @ c2) / (c2 @ c2) * vertical
    P = np.column_stack([h1, h2, vertical, h3])
    Minv = np.linalg.inv(P[:, :3])
    C = -Minv @ P[:, 3]
    # Rays leave the camera towards the table.
    centre = P @ [.5, .5, 0, 1]
    centre = centre / centre[2]
    sign = np.sign((np.array([.5, .5, 0]) - C) @ (Minv @ centre))
    return dict(P=P, Minv=Minv * sign, C=C, legs=legs, standing=standing)


def plane(cal, z):
    """Homography from (s, a, 1) on the horizontal plane at height z to the photograph."""
    P = cal['P']
    return np.column_stack([P[:, 0], P[:, 1], P[:, 3] + z * P[:, 2]])


def apply(Hm, x, y):
    X = [Hm[i, 0] * x + Hm[i, 1] * y + Hm[i, 2] for i in range(3)]
    return X[0] / X[2], X[1] / X[2]


def jacobian(Hm, s, a, e=1e-3):
    """How a small step on the plane at (s, a) moves in the photograph."""
    p0, ps, pa = (np.array(apply(Hm, s + ds, a + da)) for ds, da in ((0, 0), (e, 0), (0, e)))
    return np.column_stack([(ps - p0) / e, (pa - p0) / e])


def fill(rgb, known):
    """rgb with the pixels that are not known filled smoothly from the known ones around them."""
    levels = [(rgb * known[..., None], known.astype(np.float32))]
    while min(levels[-1][1].shape) > 8:
        value, weight = levels[-1]
        h, w = weight.shape
        h2, w2 = h // 2 * 2, w // 2 * 2
        pool = lambda a: a[:h2, :w2].reshape(h2 // 2, 2, w2 // 2, 2, *a.shape[2:]).sum(axis=(1, 3))
        levels.append((pool(value), pool(weight)))
    value, weight = levels[-1]
    colour = value / np.maximum(weight, 1e-6)[..., None]
    for value, weight in reversed(levels[:-1]):
        h, w = weight.shape
        up = np.repeat(np.repeat(colour, 2, 0), 2, 1)
        up = np.pad(up, ((0, h - up.shape[0]), (0, w - up.shape[1]), (0, 0)), mode='edge')
        up = np.stack([ndi.uniform_filter(up[..., i], 3) for i in range(3)], -1)
        alpha = np.clip(weight, 0, 1)[..., None]
        colour = alpha * value / np.maximum(weight, 1e-6)[..., None] + (1 - alpha) * up
    return np.where(known[..., None], rgb, colour)


def resize_length(rgb, cal, factor, source_masks, model):
    """The same table at factor times its length, from the photograph itself.

    The near end, with its legs, stays exactly as photographed. The far end, with its legs and
    the floor and shadow around them, moves as one piece to where the longer or shorter top puts
    it (a similarity fitted to the top's perspective, so it stays sharp and undistorted). Only
    the plain middle of the top, its rails and the floor beneath are repeated or removed. Where
    the table hid the floor, the floor comes from a copy of the photograph with the table painted
    out. Returns the new view on a white canvas big enough for the whole table, and the canvas
    position of a point on the top.
    """
    h, w = rgb.shape[:2]
    sc = w / TUNED
    _, top, frame, _, _ = source_masks
    shift, cut = factor - 1, .5
    c_src, c_tgt = (cut, cut + shift) if shift > 0 else (cut - shift, cut)
    # The rails hang just below the top (about a twentieth of the height deep): they move in their
    # own plane, or a big change of length would shift them against the top by the parallax.
    top_h, floor_h, rail_h = plane(cal, 0), plane(cal, -1), plane(cal, -RAIL)
    top_inv, floor_inv, rail_inv = (np.linalg.inv(m) for m in (top_h, floor_h, rail_h))
    obj = np.maximum(top, frame)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    # Which end each pixel of the photograph belongs to: legs by the corner they stand under,
    # the top and its rails by where they sit along the top, the floor by where it lies.
    s_top = apply(top_inv, xx, yy)[0]
    s_floor = apply(floor_inv, xx, yy)[0]
    s_rail = apply(rail_inv, xx, yy)[0]
    along = np.where(top > .5, s_top, np.where(obj > .3, s_rail, s_floor))
    # Legs go with the corner they stand under; their upper part, where a rail may join them, goes
    # by where it sits along the top like the rest.
    legs = cal['legs']
    hanging = np.zeros((h, w), np.int32)
    moves = {}
    behind = set()
    for i, (s_leg, a_leg) in cal['standing'].items():
        ly, lx = np.nonzero(legs == i)
        lower = ly > ly.max() - .6 * (ly.max() - ly.min())
        if ly.max() - ly.min() < .15 * h:
            # A leg seen only below the near rail stands behind it: all of it moves, and nothing else.
            behind.add(i)
            lower[:] = True
        # With its soft edge, which the leg mask leaves out.
        piece = np.zeros((h, w), bool)
        piece[ly[lower], lx[lower]] = True
        piece = ndi.binary_dilation(piece, iterations=steps(6, sc)) & (obj > .02)
        along[piece] = s_leg
        if s_leg == 1:
            # A leg under the far end hangs from its corner: it moves with that corner and grows or
            # shrinks with the top there, rather than following the top's plane, which would bend it.
            hanging[ly, lx] = i
            hanging[piece] = i
            corner, moved = (np.array(apply(top_h, x, float(a_leg))) for x in (1., factor))
            k = np.sqrt(abs(np.linalg.det(jacobian(top_h, factor, float(a_leg))) / np.linalg.det(jacobian(top_h, 1., float(a_leg)))))
            moves[i] = corner, moved, k
    legs_only = hanging > 0
    any_leg = ndi.binary_dilation(legs > 0, iterations=steps(6, sc))
    # The tops of those legs, up to where they meet the top, go with them too (not for a leg behind
    # the rail: the rail there is the near side's).
    in_front = legs_only & ~np.isin(hanging, list(behind))
    reach = ndi.binary_dilation(in_front, iterations=steps(60, sc)) & (obj > .02) & (top < .5)
    # Only straight above the leg: the rail beside it moves with the rail, in the rail's plane.
    column = np.zeros((h, w), bool)
    for i in set(np.unique(hanging[in_front])) - {0}:
        ly, lx = np.nonzero(hanging == i)
        upper = ly < ly.min() + .15 * (ly.max() - ly.min())
        column[:, max(lx[upper].min() - steps(4, sc), 0):lx[upper].max() + steps(4, sc) + 1] = True
    reach &= column
    _, (iy, ix) = ndi.distance_transform_edt(~legs_only, return_indices=True)
    hanging = np.where(reach | legs_only, hanging[iy, ix], 0)
    carried = ndi.binary_dilation(hanging > 0, iterations=steps(3, sc))
    # The two ends overlap a little, so no gap opens between them; the near end is drawn last.
    near = along < cut + .02
    far = along > c_src - .02
    # The floor with the table painted out, filled in from the floor around it (push-pull: average
    # the floor down a pyramid, then fill each level's holes from the coarser one).
    hidden = ndi.binary_dilation(obj > .05, iterations=steps(14, sc))
    floor = fill(rgb, ~hidden)
    # The far end's move: the similarity that carries the far corners of the top to their new place.
    zs = np.array([complex(*apply(top_h, 1., a)) for a in (0., 1.)])
    zd = np.array([complex(*apply(top_h, factor, a)) for a in (0., 1.)])
    A = (zd[1] - zd[0]) / (zs[1] - zs[0])
    B = zd[0] - A * zs[0]
    # Canvas: the photograph's frame, grown to hold the moved far end.
    oy, ox = np.nonzero(obj > .05)
    m = .06 * w
    box = np.array([ox.min() - m, ox.max() + m]), np.array([oy.min() - m, oy.max() + m])
    moved = A * (box[0][[0, 1, 0, 1]] + 1j * box[1][[0, 0, 1, 1]]) + B
    x0, y0 = min(0, moved.real.min()), min(0, moved.imag.min())
    x1, y1 = max(w, moved.real.max()), max(h, moved.imag.max())
    off = np.array([int(np.ceil(-x0)), int(np.ceil(-y0))])
    W_out, H_out = int(np.ceil(x1)) + off[0], int(np.ceil(y1)) + off[1]
    # The photograph and its masks (top, frame, solid top, ceramic edge) travel together, so the
    # new view keeps the photograph's own outlines rather than having them found again.
    _, _, _, solid_top, top_edge = source_masks
    stack = np.dstack([rgb, top, frame, solid_top, top_edge]).astype(np.float32)
    ground_stack = np.dstack([floor, np.zeros((h, w, 4), np.float32)])
    out = np.zeros((H_out, W_out, 7), np.float32)
    out[..., :3] = 255

    def sample(image, qx, qy, order=3):
        # Colour sharp (cubic) on white; masks linear on nothing.
        return np.stack([ndi.map_coordinates(image[..., i], [qy, qx], order=order if i < 3 else 1, mode='constant', cval=255 if i < 3 else 0)
                         for i in range(image.shape[2])], -1)
    nearest = lambda image, qx, qy: ndi.map_coordinates(image, [qy, qx], order=0, mode='constant', cval=0)
    for r0 in range(0, H_out, 256):
        ty, tx = np.mgrid[r0:min(r0 + 256, H_out), 0:W_out].astype(np.float64)
        tx, ty = tx - off[0], ty - off[1]
        # Where each target pixel comes from, for each part.
        zt = (tx + 1j * ty - B) / A
        fx, fy = zt.real, zt.imag
        s_f, a_f = apply(floor_inv, tx, ty)
        s_t, a_t = apply(top_inv, tx, ty)
        s_r, a_r = apply(rail_inv, tx, ty)
        rx, ry = apply(rail_h, s_r - shift, a_r)
        # The far end's top and rails follow the top's own perspective; its legs, which hang below
        # the top and would bend under it, move as one piece with the far corners.
        hx, hy = apply(top_h, s_t - shift, a_t)
        hang, hang_behind = np.zeros(tx.shape, bool), np.zeros(tx.shape, bool)
        lx_, ly_ = np.zeros(tx.shape), np.zeros(tx.shape)
        for i, (corner, moved, k) in moves.items():
            qx, qy = corner[0] + (tx - moved[0]) / k, corner[1] + (ty - moved[1]) / k
            mine = nearest(hanging, qx, qy) == i
            lx_, ly_ = np.where(mine, qx, lx_), np.where(mine, qy, ly_)
            if i in behind:
                hang_behind |= mine
            else:
                hang |= mine
        # The top and the rails along its edges lie over the top's footprint, seen from the camera.
        footprint = (a_t > -.15) & (a_t < 1.05) & (s_t > -.05) & (s_t < factor + .05)
        # Floor: near, far or the repeated middle.
        bx, by = apply(floor_h, s_f - shift, a_f)
        ground = np.where((s_f < cut)[..., None], sample(ground_stack, tx, ty, 1),
                          np.where((s_f > c_tgt)[..., None], sample(ground_stack, fx, fy, 1), sample(ground_stack, bx, by, 1)))
        layer = ground
        # Legs behind the near rail first, so the top and rails cover them as in the photograph.
        layer = np.where(hang_behind[..., None], sample(stack, lx_, ly_), layer)
        # The repeated middle of the top and its rails.
        if shift > 0:
            mx, my = apply(top_h, s_t - shift, a_t)
            band = (s_t >= cut) & (s_t <= c_tgt) & footprint
            # The rails that show along its edges, nothing that hangs below; then the top itself.
            nx, ny = apply(rail_h, s_r - shift, a_r)
            rails = (s_r >= cut) & (s_r <= c_tgt) & ((a_r < .02) | (a_r > .98)) & (a_r > -.15) & (a_r < 1.05)
            take = rails & (nearest(obj, nx, ny) > .3) & (nearest(top, nx, ny) < .5) & ~nearest(any_leg, nx, ny)
            layer = np.where(take[..., None], sample(stack, nx, ny), layer)
            take = band & (nearest(top, mx, my) > .5)
            layer = np.where(take[..., None], sample(stack, mx, my), layer)
        # The far end, moved.
        # (The tops of the far legs come both ways, the moved piece on top, so no gap opens.)
        rail_print = (a_r > -.15) & (a_r < 1.05) & (s_r > -.05) & (s_r < factor + .05)
        # Not the legs nor what moves with them: they are drawn once, moved with their corner.
        take = rail_print & (nearest(obj, rx, ry) > .3) & (nearest(top, rx, ry) < .5) & nearest(far, rx, ry) & ~nearest(carried, rx, ry)
        layer = np.where(take[..., None], sample(stack, rx, ry), layer)
        take = footprint & (nearest(top, hx, hy) > .5) & nearest(far, hx, hy)
        layer = np.where(take[..., None], sample(stack, hx, hy), layer)
        layer = np.where(hang[..., None], sample(stack, lx_, ly_), layer)
        # The near end, as photographed.
        take = (nearest(obj, tx, ty) > .3) & nearest(near, tx, ty)
        layer = np.where(take[..., None], sample(stack, tx, ty), layer)
        out[r0:r0 + tx.shape[0]] = layer
    view = np.clip(out[..., :3], 0, 255)
    top, frame = np.clip(out[..., 3], 0, 1), np.clip(out[..., 4], 0, 1)
    solid, edge = out[..., 5] > .5, out[..., 6] > .5
    if not model['round']:
        # Where the moved and stretched parts of the top meet, their sides are straightened again.
        solid, seen, _ = trim_to_edges(solid, sc)
        edge &= seen & ~solid
        whole = solid | edge
        top = np.clip(ndi.gaussian_filter(whole.astype(np.float32), .8 * sc), 0, 1)
        top[~ndi.binary_dilation(whole, iterations=steps(2, sc))] = 0
        frame = frame * (1 - top)
    return view, (view @ LUMA, top, frame, solid, edge)


def grain_direction(frame, sc):
    """Direction along each leg or rail, from the orientation of the frame's outline."""
    gy, gx = np.gradient(ndi.gaussian_filter(frame, 2 * sc))
    jxx, jyy, jxy = (ndi.gaussian_filter(v, 9 * sc) for v in (gx * gx, gy * gy, gx * gy))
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


def views(key, check=None):
    """(file name stem, view, its masks or the seed to find them from, long sides per short side)
    for each length of a table."""
    model = MODELS[key]
    rgb = load(os.path.join(SOURCES, model['source']))
    sc = rgb.shape[1] / TUNED
    if 'sizes' not in model:
        yield 'table-' + key, rgb, (model['seed'][0] * sc, model['seed'][1] * sc), model['length']
        return
    cal = calibrate(rgb, model)
    source_masks = masks(rgb, model, (model['seed'][0] * sc, model['seed'][1] * sc))
    ratio = model['ratio']
    for size in model['sizes']:
        factor = size / model['photographed']
        if factor == 1:
            view, view_masks = rgb, source_masks
        else:
            view, view_masks = resize_length(rgb, cal, factor, source_masks, model)
        if check:
            Image.fromarray(view.astype(np.uint8)).save(os.path.join(check, 'length-%s-%d.jpg' % (key, size)), quality=90)
        yield 'table-%s-%d' % (key, size), view, view_masks, ratio * factor


def render(key, check=None):
    model = MODELS[key]
    for stem, rgb, found, length in views(key, check):
        draw(stem, rgb, found, length, model, check)


def draw(stem, rgb, found, length, model, check):
    hires = model['hires']
    # The masks come with a resized view; otherwise they are found from a point on the top.
    light, top, frame, solid, edge = found if len(found) == 5 else masks(rgb, model, found)
    # Work on the table and its shadow only: the views are large.
    object_alpha = np.maximum(top, frame)
    shadow = np.clip((253 - light) / (253 - SHADOW.mean()), 0, 1) * (object_alpha < .05)
    if not model['round']:
        # Nothing casts a shadow on the floor seen beyond the back edges; the photographs' soft
        # grey there would end abruptly where a length changes.
        sc = rgb.shape[1] / TUNED
        shadow *= np.clip(1 + trim_to_edges(solid | edge, sc)[2] / (4 * sc), 0, 1)
    ys, xs = np.nonzero(np.maximum(object_alpha, shadow) > .03)
    pad = int(.04 * rgb.shape[1])
    y0, y1, x0, x1 = max(ys.min() - pad, 0), min(ys.max() + pad, rgb.shape[0]), max(xs.min() - pad, 0), min(xs.max() + pad, rgb.shape[1])
    crop = lambda a: a[y0:y1, x0:x1]
    sc = rgb.shape[1] / TUNED
    rgb, light, top, frame, solid, edge, shadow = map(crop, (rgb, light, top, frame, solid, edge, shadow))
    along, across = coordinates(solid, model)
    # Broad lighting of the top only, without the source's own veins or concrete texture.
    weight = ndi.gaussian_filter(solid.astype(np.float32), 30 * sc)
    lit = ndi.gaussian_filter(light * solid, 30 * sc) / np.maximum(weight, 1e-6)
    middle = np.median(light[solid])
    lighting = np.clip(lit / middle, .82, 1.06)
    lighting[edge] = np.clip(ndi.gaussian_filter(light, sc)[edge] / middle, .35, 1.0)
    body = frame > .6
    level = np.median(light[body])
    # Smoothed so the frame keeps its form but not the source's grain or small reflections.
    smooth = ndi.gaussian_filter(light, (5 if model['frame'] == 'PW1' else 3) * sc)
    shade = np.clip((smooth - level) / (370 if model['frame'] == 'PW1' else 155), -.24, .18)
    yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]].astype(np.float32)
    if check:
        overlay = rgb.copy()
        overlay[..., 0] = np.maximum(overlay[..., 0], top * 255)
        overlay[..., 2] = np.maximum(overlay[..., 2], frame * 255)
        preview = Image.fromarray(overlay.astype(np.uint8))
        preview.resize((1200, round(1200 * preview.height / preview.width))).save(os.path.join(check, 'mask-' + stem + '.jpg'), quality=85)

    count = 0
    dx, dy = grain_direction(frame, sc)
    # The sample's grain runs along its rows: walk along the leg in x and across it in y.
    grain_size = (2048 if hires else 473) / 473 / sc
    along_leg = (xx * dx + yy * dy) * .9 * grain_size
    across_leg = (-xx * dy + yy * dx) * 1.6 * grain_size
    for code in ALUMINIUM:
        if code == model['frame']:
            # Remove the white the outline pixels are mixed with, so the frame keeps a clean edge.
            a = np.maximum(frame, 1e-3)[..., None]
            frame_rgb = np.clip((rgb - 252 * (1 - a)) / a, 0, 255)
        else:
            swatch, mean = sample(code, hires)
            # Light finishes would burn out in the highlights: keep them just under white.
            lift = np.minimum(shade, 248 / mean.max() - 1)
            frame_rgb = mean * (1 + lift[..., None]) + shade[..., None] * 11
            if code.startswith('PW'):
                size = swatch.shape[0]
                grain = swatch[mirror(across_leg, size), mirror(along_leg, size)] - mean
                frame_rgb = frame_rgb + ndi.gaussian_filter(grain, (.8 * sc, .8 * sc, 0)) * .4
        for ceramic in CERAMIC:
            texture, mean = sample(ceramic, hires)
            size = texture.shape[0]
            scale, strength = TILE[ceramic]
            sx = mirror(along * (size - 4) * scale * length, size)
            sy = mirror(across * (size - 4) * scale, size)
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
            picture = Image.fromarray(image, 'RGBA')
            if picture.width > model['width']:
                picture = picture.resize((model['width'], round(picture.height * model['width'] / picture.width)), Image.LANCZOS)
            name = os.path.join(STUDIO, stem + '-' + code + '-' + ceramic)
            for width in (0, 800, 400):
                copy = picture if not width else picture.resize((width, round(picture.height * width / picture.width)), Image.LANCZOS)
                # Large views are zoomed into: a little lighter compression keeps them a sensible size.
                quality = (92 if width else 94) if picture.width <= 1800 or width else 90
                copy.save(name + ('-w' + str(width) if width else '') + '.webp', quality=quality, alpha_quality=99 if picture.width <= 1800 or width else 95, method=5)
            count += 1
    print(stem, count, 'combinations,', picture.size)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    check = os.environ.get('TABLE_CHECK_DIR') if '--check' in sys.argv else None
    for key in args or ['laguna']:
        if key in ('lisbon', 'florida') and '--legacy' not in sys.argv:
            # These now come from Higgsfield edits of their photographs: scripts/process-table-photos.py.
            print(key, 'skipped: its photographs come from scripts/process-table-photos.py (pass --legacy to redraw)')
            continue
        render(key, check)
