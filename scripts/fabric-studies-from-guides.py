"""Fabric studies made by recolouring the product photograph itself.

For each product a generated guide (the same photograph with only the upholstery
turned vivid blue, kept in docs/photography/fabric-guides) marks where the fabric is.
The guide is aligned to the photograph and only those pixels are repainted, in the
upholstery tones the owner confirmed (the same tones as scripts/correct-fabric-colours.py).
Frames, rope, wood, tables, accent cushions and the background stay exactly as photographed.

  python scripts/fabric-studies-from-guides.py            all products
  python scripts/fabric-studies-from-guides.py duna       one product
  TABLE_CHECK_DIR=... adds a mask check image per product
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), '..')
GUIDES = os.path.join(ROOT, 'docs', 'photography', 'fabric-guides')
STUDIO = os.path.join(ROOT, 'public', 'product-images', 'studio')
REFERENCE = {'lead-chine': (167, 166, 169), 'sooty': (51, 51, 53), 'nature-grey': (153, 146, 142)}
HIGHLIGHT = {'lead-chine': 1.20, 'nature-grey': 1.32, 'sooty': 1.93}
if not os.path.isdir(GUIDES):
    sys.exit('The fabric guides are not in the repository. Put them in ' + os.path.normpath(GUIDES))
LUMA = np.array([0.2126, 0.7152, 0.0722])
ALL = list(REFERENCE)

# id: (photograph, guide, fabrics, shading). shading 'photo' keeps the photograph's own folds;
# 'guide' takes them from the guide where the photograph's fabric is patterned or multicoloured.
PRODUCTS = {
    'cairo-sofa-set': ('catalogue-white/L09', 'cairo', ALL, 'guide'),
    'crete-sun-lounger': ('catalogue-white/S05', 'crete-sl', ['sooty', 'nature-grey'], 'photo'),
    'duna': ('catalogue-white/duna', 'duna', ALL, 'photo'),
    'local-product-d4a5fba0f1ba': ('catalogue-photos/miami-1', 'miami', ALL, 'photo'),
    'local-product-curated-celia-dining-armchair-artie-ivory-white-dune': ('catalogue-photos/celia-dining-1', 'celia-dining', ALL, 'photo'),
    'local-product-curated-celia-living-armchair-artie-ivory-white-dune': ('catalogue-photos/celia-living-1', 'celia-living', ALL, 'photo'),
    'laguna-dining-set': ('catalogue-white/D07', 'laguna-set', ALL, 'photo'),
    'local-product-c014dbcbcb5b': ('catalogue-photos/reno-bar-set-1', 'reno-bar-set', ALL, 'photo'),
    'zanzibar-2': ('catalogue-white/D15', 'zanzibar-2', ALL, 'guide'),
    'seville': ('catalogue-white/B07', 'seville', ALL, 'guide'),
}
# Accent pieces a guide also turned blue, as (x0, y0, x1, y1) fractions of the photograph.
KEEP = {}
# Largest colourfulness (max - min channel) this product's fabric reaches; above it, wood or rope.
SATURATED = {'zanzibar-2': 60}
# Crete's cushions have contrasting stripes: keep them a gentle step lighter, not white.
LOWEST = {'crete-sun-lounger': 0.3}
# White aluminium frames a guide also turned blue: near-neutral pixels, as (most chroma, least
# brightness). Every cushion in these photographs is visibly tinted, the frame is not.
NEUTRAL = {'seville': (6, 140)}
# Fabric seen through rope or weave that a guide left out, by its own hue in the photograph.
SEEN_THROUGH = {'local-product-c014dbcbcb5b': lambda rgb: rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2]) > 5}


def silhouette(rgb):
    """Object pixels: clearly darker or more coloured than the white backdrop."""
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    return (rgb.min(axis=2) < 200) | (chroma > 40)


def bbox(mask):
    rows, cols = np.nonzero(ndimage.binary_opening(mask, iterations=2))
    return cols.min(), rows.min(), cols.max(), rows.max()


def align(guide, photo):
    """Warp the guide onto the photograph by matching the products' outlines."""
    gx0, gy0, gx1, gy1 = bbox(silhouette(guide))
    px0, py0, px1, py1 = bbox(silhouette(photo))
    sx, sy = (gx1 - gx0) / (px1 - px0), (gy1 - gy0) / (py1 - py0)
    h, w = photo.shape[:2]
    out = np.empty((h, w, 3))
    rows, cols = np.mgrid[0:h, 0:w].astype(float)
    coords = [gy0 + (rows - py0) * sy, gx0 + (cols - px0) * sx]
    for c in range(3):
        out[..., c] = ndimage.map_coordinates(guide[..., c], coords, order=1, mode='nearest')
    return out, (sx, sy)


def align_pieces(guide, photo):
    """Refine the alignment piece by piece: a guide may stretch one piece more than another."""
    warped, scale = align(guide, photo)
    pieces, count = ndimage.label(ndimage.binary_dilation(silhouette(photo), iterations=6))
    found = silhouette(warped)
    h, w = photo.shape[:2]
    out = warped.copy()
    for index, box in enumerate(ndimage.find_objects(pieces), start=1):
        piece = pieces == index
        if piece.sum() < 0.01 * h * w:
            continue
        own = silhouette(photo) & piece
        theirs = found & ndimage.binary_dilation(piece, iterations=12)
        if theirs.sum() < 0.5 * own.sum():
            continue
        px0, py0, px1, py1 = bbox(own)
        gx0, gy0, gx1, gy1 = bbox(theirs)
        rows, cols = np.nonzero(piece)
        src = [gy0 + (rows - py0) * (gy1 - gy0) / max(py1 - py0, 1), gx0 + (cols - px0) * (gx1 - gx0) / max(px1 - px0, 1)]
        for c in range(3):
            out[rows, cols, c] = ndimage.map_coordinates(warped[..., c], src, order=1, mode='nearest')
    return out, scale


def edges(rgb):
    grey = ndimage.gaussian_filter(rgb @ LUMA, 1.5)
    return np.hypot(ndimage.sobel(grey, 0), ndimage.sobel(grey, 1))


def shift_between(a, b, limit):
    """Shift that moves window b onto window a, by phase correlation, with its confidence."""
    window = np.outer(np.hanning(a.shape[0]), np.hanning(a.shape[1]))
    fa, fb = np.fft.fft2((a - a.mean()) * window), np.fft.fft2((b - b.mean()) * window)
    cross = fa * np.conj(fb)
    surface = np.real(np.fft.ifft2(cross / (np.abs(cross) + 1e-6)))
    surface = np.fft.fftshift(surface)
    cy, cx = np.array(surface.shape) // 2
    local = surface[cy - limit:cy + limit + 1, cx - limit:cx + limit + 1]
    y, x = np.unravel_index(local.argmax(), local.shape)
    return y - limit, x - limit, local.max() / (surface.std() + 1e-9)


def refine(guide, photo, step=24, size=96, limit=14):
    """Undo the guide's small local drift: the model redraws, so outlines move a few pixels."""
    pe, ge = edges(photo), edges(guide)
    h, w = pe.shape
    ys, xs = np.arange(size // 2, h - size // 2, step), np.arange(size // 2, w - size // 2, step)
    dy, dx, ok = (np.zeros((len(ys), len(xs))) for _ in range(3))
    for i, y in enumerate(ys):
        for j, x in enumerate(xs):
            a = pe[y - size // 2:y + size // 2, x - size // 2:x + size // 2]
            if a.mean() < 2:
                continue
            b = ge[y - size // 2:y + size // 2, x - size // 2:x + size // 2]
            sy, sx, strength = shift_between(a, b, limit)
            if strength > 8:
                dy[i, j], dx[i, j], ok[i, j] = sy, sx, 1
    if ok.sum() == 0:
        return guide
    # Fill blocks without a reliable match from their neighbours, then smooth the field.
    for field in (dy, dx):
        filled = ndimage.distance_transform_edt(ok == 0, return_distances=False, return_indices=True)
        field[:] = field[tuple(filled)]
        field[:] = ndimage.median_filter(field, 3)
        field[:] = ndimage.gaussian_filter(field, 1)
    rows, cols = np.mgrid[0:h, 0:w].astype(float)
    gy = np.clip((rows - ys[0]) / step, 0, len(ys) - 1)
    gx = np.clip((cols - xs[0]) / step, 0, len(xs) - 1)
    fy = ndimage.map_coordinates(dy, [gy, gx], order=1)
    fx = ndimage.map_coordinates(dx, [gy, gx], order=1)
    out = np.empty_like(guide)
    for c in range(3):
        out[..., c] = ndimage.map_coordinates(guide[..., c], [rows - fy, cols - fx], order=1, mode='nearest')
    return out


def blue_mask(guide):
    r, g, b = guide[..., 0], guide[..., 1], guide[..., 2]
    lead = b - np.maximum(r, g)
    # Judge blue by its share of the pixel, so the guide's deep shaded blue counts as much as the lit blue.
    share = lead / (b + 1)
    mask = np.clip((share - 0.2) / 0.15, 0, 1) * np.clip((lead - 8) / 10, 0, 1)
    core = ndimage.binary_opening(mask > 0.5, iterations=1)
    keep = ndimage.binary_dilation(core, iterations=3)
    mask = mask * keep
    # Seams and piping stay dark in the guide; close them so they take the new tone too.
    closed = ndimage.binary_closing(mask > 0.5, iterations=3)
    holes, _ = ndimage.label(ndimage.binary_fill_holes(closed) & ~closed)
    sizes = ndimage.sum(np.ones(mask.shape), holes, range(holes.max() + 1))
    closed |= (holes > 0) & (sizes[holes] < 0.0005 * mask.size)
    return np.maximum(mask, ndimage.binary_erosion(closed, iterations=1).astype(float))


def watershed(mask, photo, inside=10, outside=36):
    """Settle the outline on the photograph's own edges.

    Well inside the guide's fabric is surely fabric, well outside it surely not; the band
    in between goes to whichever side its strongest edge in the photograph separates it from."""
    solid = mask > 0.5
    sure = ndimage.binary_erosion(solid, iterations=inside)
    # Drop sure pixels whose colour is far from their piece: the guide may overlap rope or frame.
    pieces, count = ndimage.label(sure)
    for index in range(1, count + 1):
        piece = pieces == index
        middle = np.median(photo[piece], axis=0)
        spread = np.percentile(np.abs(photo[piece] - middle).max(axis=1), 80) + 12
        sure[piece & (np.abs(photo - middle).max(axis=2) > 2.5 * spread)] = False
    markers = np.zeros(mask.shape, np.int16)
    markers[~ndimage.binary_dilation(solid, iterations=outside)] = 1
    markers[sure] = 2
    gradient = edges(photo)
    gradient = np.clip(gradient / np.percentile(gradient, 99.5) * 1000, 0, 1000).astype(np.uint16)
    fabric = ndimage.watershed_ift(gradient, markers) == 2
    # A shaded fold inside the fabric can read as an edge: the guide's own interior stays fabric.
    fabric |= ndimage.binary_erosion(solid, iterations=4)
    fabric = ndimage.binary_opening(fabric, iterations=1)
    soft = Image.fromarray((fabric * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.7))
    return np.asarray(soft).astype(float) / 255


def recolour(light, core, fabric, label, lowest=0.5):
    """Fabric in the reference tone, keeping its folds; each piece normalised on its own."""
    tone = np.zeros(light.shape + (3,))
    target = np.array(REFERENCE[fabric], dtype=float)
    for index in range(1, label.max() + 1):
        piece = label == index
        inside = piece & core
        if inside.sum() < 50:
            inside = piece
        middle = np.median(light[inside])
        own = np.percentile(light[inside], 95) / middle
        power = float(np.clip(np.log(HIGHLIGHT[fabric]) / np.log(max(own, 1.01)), lowest, 1.0))
        shade = (np.maximum(light, 1) / middle) ** power
        tone[piece] = target * shade[piece][:, None]
    return np.where(tone > 228, 255 - 27 * np.exp((228 - tone) / 27), tone)


def fringe(mask, photo, width=8):
    """The outline's soft pixels, where the light fabric blends into the white backdrop.

    Returns how much of each of them is fabric (0..1) and the nearest solid fabric pixel, so
    the new tone can blend into the backdrop the same way instead of leaving a pale rim."""
    solid = mask > 0.5
    ring = ndimage.binary_dilation(solid, iterations=width) & ~solid
    _, nearest = ndimage.distance_transform_edt(~solid, return_indices=True)
    # A soft outline pixel is the backdrop's white mixed with its piece's usual fabric colour.
    pieces, count = ndimage.label(solid)
    usual = np.zeros((count + 1, 3))
    for index in range(1, count + 1):
        usual[index] = np.median(photo[pieces == index], axis=0)
    own = usual[pieces[nearest[0], nearest[1]]]
    away, theirs = 255 - photo, 255 - own
    share = np.clip((away * theirs).sum(axis=2) / np.maximum((theirs ** 2).sum(axis=2), 1), 0, 1)
    residual = np.abs(away - share[..., None] * theirs).max(axis=2)
    # Only where the outline meets the backdrop, never against a pillow or the frame.
    backdrop = ndimage.binary_dilation(photo.min(axis=2) >= 250, iterations=width)
    blend = ring & backdrop & (share > 0.1) & (residual < 24)
    # Only an unbroken run outwards from the fabric: a cast shadow further out stays as it is.
    blend = ndimage.binary_propagation(solid, mask=blend | solid) & ~solid
    return np.where(blend, share, 0), nearest


def save(image, path):
    image.save(path, 'WEBP', quality=90, method=4)
    for width in (400, 800):
        height = round(image.height * width / image.width)
        image.resize((width, height), Image.LANCZOS).save(path.replace('.webp', f'-w{width}.webp'), 'WEBP', quality=82, method=4)


def build(product_id, check_dir=None):
    photo_path, guide_name, fabrics, shading = PRODUCTS[product_id]
    source = Image.open(os.path.join(ROOT, 'public', 'product-images', photo_path + '.webp'))
    photo = np.asarray(source.convert('RGB')).astype(float)
    guide = np.asarray(Image.open(os.path.join(GUIDES, guide_name + '.jpg')).convert('RGB')).astype(float)
    guide, scale = align_pieces(guide, photo)
    for size, step, limit in ((192, 48, 40), (96, 24, 14)):
        guide = refine(guide, photo, step, size, limit)
    mask = blue_mask(guide)
    h, w = mask.shape
    for x0, y0, x1, y1 in KEEP.get(product_id, []):
        mask[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] = 0
    mask = watershed(mask, photo)
    chroma = photo.max(axis=2) - photo.min(axis=2)
    if product_id in SATURATED:
        # Teak and other strongly coloured parts are never this product's fabric.
        mask[chroma > SATURATED[product_id]] = 0
    if product_id in NEUTRAL:
        most, least = NEUTRAL[product_id]
        frame = ndimage.binary_opening((chroma < most) & (photo.min(axis=2) > least), iterations=2)
        mask[frame] = 0
        # The cushions' thin side seams sit between fabric and frame: tinted, so they are fabric too.
        seam = ndimage.binary_dilation(mask > 0.5, iterations=3) & (chroma >= most + 2) & ~frame
        mask = np.maximum(mask, seam.astype(float))
    if product_id in SEEN_THROUGH:
        near = ndimage.binary_dilation(mask > 0.5, iterations=60)
        seen = ndimage.binary_opening(SEEN_THROUGH[product_id](photo) & near, iterations=1)
        mask = np.maximum(mask, seen.astype(float))
    # The guide is redrawn by a model and can be larger than the piece. The backdrop is pure
    # white: never paint over it, or the study would change the furniture's outline.
    backdrop = ndimage.binary_opening((photo.min(axis=2) >= 251) & (chroma <= 4), iterations=1)
    # Only broad white areas are backdrop: a white fleck in a printed fabric is still fabric.
    areas, _ = ndimage.label(backdrop)
    sizes = np.bincount(areas.ravel())
    backdrop &= sizes[areas] > 0.002 * backdrop.size
    mask[ndimage.binary_dilation(backdrop, iterations=1)] = 0
    # Those cuts are hard-edged: soften them like the rest of the outline, never onto the backdrop.
    mask = np.minimum(mask, ndimage.gaussian_filter(mask, 0.7) * 1.15)
    mask = np.clip(mask, 0, 1)
    edge, nearest = fringe(mask, photo)
    core = mask > 0.9
    label, _ = ndimage.label(ndimage.binary_closing(mask > 0.5, iterations=2))
    light = (photo if shading == 'photo' else guide) @ LUMA
    if shading == 'guide':
        # The guide is blue: its luminance is darker than a neutral fabric, so use its value channel.
        light = guide.max(axis=2) * 0.7 + light * 0.3
    for fabric in fabrics:
        tone = recolour(light, core, fabric, label, LOWEST.get(product_id, 0.5))
        result = photo * (1 - mask[..., None]) + tone * mask[..., None]
        rim = tone[nearest[0], nearest[1]]
        result = np.where(edge[..., None] > 0, 252 * (1 - edge[..., None]) + rim * edge[..., None], result)
        out = Image.fromarray(np.clip(result, 0, 255).astype('uint8'), 'RGB')
        if source.mode == 'RGBA':
            out.putalpha(source.getchannel('A'))
        save(out, os.path.join(STUDIO, f'study-{product_id}-{fabric}.webp'))
    if check_dir:
        tint = photo.copy()
        tint[..., 0] = tint[..., 0] * (1 - mask) + 255 * mask
        Image.fromarray(np.clip(tint, 0, 255).astype('uint8')).save(os.path.join(check_dir, f'mask-{guide_name}.jpg'), quality=88)
    print(f'{product_id}: {len(fabrics)} fabrics, fabric area {core.mean():.3f}, guide scale {scale[0]:.3f}/{scale[1]:.3f}')


if __name__ == '__main__':
    wanted = [arg for arg in sys.argv[1:] if not arg.startswith('-')]
    for product_id in PRODUCTS:
        if not wanted or product_id in wanted or PRODUCTS[product_id][1] in wanted:
            build(product_id, os.environ.get('TABLE_CHECK_DIR'))
