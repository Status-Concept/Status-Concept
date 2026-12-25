"""Beige (P4) aluminium colour study of the Duna set.

Duna is sold in beige aluminium only (owner, 25 December 2026). Its photograph shows a brown one that
is no longer offered, so it is kept in docs/photography/originals and never shown on the site.
Only the metal of that photograph is repainted, in the light warm beige of the Lisbon, Florida and
Laguna tables. Every surface keeps its own light and shade. The wooden armrests, the rope, the
cushions, the table top, the rubber feet and the white background stay as photographed.

The outlines are drawn by hand on the photograph, in its own pixels.

  python scripts/duna-beige-study.py [folder]         writes to the site's pictures, or to another folder
  python scripts/fabric-previews.py study-duna-beige  makes its fabric previews again afterwards
Needs what scripts/requirements.txt lists.
"""
import os
import sys

import cv2
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IMAGES = os.path.join(ROOT, 'public', 'product-images')
PHOTOGRAPH = os.path.join(ROOT, 'docs', 'photography', 'originals', 'duna-brown.webp')
NAME = 'study-duna-beige'
# Lightness (0 to 100) of the brown metal and of the beige it turns into. The lit parts come out at
# (173, 162, 147) like the tables; the shade is deeper but still beige, and contact shadows stay dark.
TONE = PchipInterpolator(
    [0, 6, 10, 14, 18, 22, 26, 30, 34, 37, 40, 43, 47, 52, 58, 65, 75, 88, 100],
    [0, 9, 17, 29, 41, 48.5, 53, 57, 61.2, 64.2, 66.6, 68.2, 70, 72.2, 74.6, 77, 80, 88, 100])
# The colour of that beige (a and b in Lab) at each lightness: a little warmer in the shade.
STEPS = [0, 12, 25, 40, 50, 60, 64, 67, 72, 80, 100]
TINT = {1: PchipInterpolator(STEPS, [0, .8, 1.5, 1.8, 1.7, 1.6, 1.6, 1.6, 1.5, 1.2, 0]),
        2: PchipInterpolator(STEPS, [0, 3.6, 7.2, 9.8, 10.3, 10, 9.4, 8.9, 8.6, 7.4, 0])}

METAL = [
    # Left armchair: rear leg, back rail, front leg, near arm, right leg, seat rail, far arm, far leg upper, far leg lower.
    [(169, 248.4), (178.6, 248.4), (177.6, 260), (176.6, 272), (173.8, 288), (171.2, 301), (168.3, 306), (168.6, 311),
     (173, 315.4), (177.8, 316.5), (176.2, 328), (172.6, 345), (170.4, 355), (166.4, 380.8), (165.4, 385.5),
     (157.6, 427.5), (137.6, 427), (142.6, 400), (146.2, 380), (152.6, 340), (159.4, 304), (163, 280)],
    [(168.8, 360), (170.5, 356), (174, 353.6), (180, 353), (187, 354), (212, 361.6), (238, 370.2), (238, 395),
     (232.6, 393.8), (186, 380.5), (164, 381), (164, 366)],
    [(255.4, 256.5), (276, 258.6), (276, 270), (274.5, 280), (271.2, 300), (268.6, 315), (265.2, 335), (261.2, 360),
     (259.6, 370), (257, 386), (253.3, 403.4), (251.2, 415), (247.2, 438), (244, 455.6), (222.4, 455), (225.3, 438.3),
     (230.3, 411.7), (233.3, 395), (236.2, 376.7), (238.6, 355), (240.3, 340), (244, 320), (248.6, 300), (252.3, 280),
     (253.8, 268), (254.6, 262)],
    [(255.4, 256.5), (270, 257.3), (286, 258.2), (318, 255.2), (350, 252.3), (385, 248.9), (420, 245.5), (451, 242.6),
     (482, 239.6), (487.3, 239.2), (487.6, 252), (466.8, 251.2), (420, 256.3), (392, 258.6), (357, 261.7),
     (320, 265.4), (298.7, 267.2), (278, 269.8), (256, 269)],
    [(466.8, 250), (487.6, 250), (488.4, 262), (489.8, 298), (491, 338), (491.8, 371.7), (494.6, 432), (473.2, 432.6),
     (472, 396.7), (471.2, 375), (470.4, 361.7), (469.2, 346.7), (468, 305), (467.4, 280)],
    [(258.6, 373), (265.3, 371.6), (298.7, 368.8), (320, 366.6), (360, 361.4), (400, 356.4), (440, 351.4),
     (470.6, 347.8), (472, 375.6), (430, 366), (400, 370.3), (360, 375.2), (320, 380.4), (266.8, 386.4),
     (265.6, 397.4), (253, 403.8), (256.4, 386)],
    [(326.2, 230.9), (340, 229.3), (360, 226.9), (374.7, 224.9), (375.2, 242.6), (356, 244.4), (355.8, 237),
     (328.8, 239)],
    [(357, 261.4), (376.4, 259.8), (376.8, 273.4), (366, 274.2), (357.6, 275.6)],
    [(359.6, 374.6), (378.8, 372.2), (379.8, 403.2), (360.2, 403.4)],
    # Sofa: left leg, left arm, left rear upright, rails, left back leg, right back leg, right leg, right arm, right rear upright.
    [(531.8, 205.2), (547.2, 205), (547, 251), (545.4, 256), (544.8, 275), (545.4, 290), (546, 306), (545.8, 319),
     (545.4, 363.6), (530.2, 363.4)],
    [(546, 204.8), (564.8, 198), (564.8, 205.6), (547, 213.4)],
    [(559.6, 208), (563.6, 206.4), (563.6, 222), (562, 236), (561.2, 243.6), (559.6, 244.6)],
    [(546, 302), (548, 298), (553, 295), (690, 295.4), (892, 295), (1050, 294), (1056, 296), (1061, 301), (1061, 318),
     (690, 319), (545, 319.2)],
    [(562.2, 318), (575.2, 318), (575.4, 337.4), (562.6, 337.8)],
    [(1032.8, 317), (1046.2, 317), (1046.2, 336), (1032.8, 336)],
    [(1060.2, 204.7), (1075.4, 204.7), (1075.4, 362.6), (1060.4, 363), (1060.2, 318), (1060.6, 290), (1062.6, 275),
     (1061.6, 255), (1060.2, 249)],
    [(1044.8, 198.9), (1061, 205.1), (1061, 212.4), (1044.8, 206)],
    [(1044.4, 207), (1049.2, 208.6), (1049.2, 243.4), (1046.4, 241.4), (1046, 232), (1044.4, 224)],
    # Table: frame, left knob, right knob, left bracket, right bracket, left column upper, left column,
    # right column upper, right column, base.
    [(615, 214.4), (700, 214.8), (800, 214.4), (900, 213.6), (1000, 211.8), (995, 216), (986, 218.4), (975, 219.4),
     (940, 220), (800, 221), (640, 221), (627, 219.6), (620, 217.4)],
    [(673, 220.6), (680.6, 220.6), (680, 223.6), (677, 225.4), (674, 223.8)],
    [(933.6, 219.6), (943, 219.6), (942, 222), (939, 223.6), (936, 222.8)],
    [(719.6, 220.6), (728, 220.6), (724, 224), (720.6, 226)],
    [(880.6, 220.4), (896, 220.4), (896, 226), (891, 224.6)],
    [(692.8, 220.4), (719.8, 220.4), (720, 260.6), (693, 260.6)],
    [(690.6, 260), (719.6, 260), (719.8, 257.2), (722, 257.2), (721.9, 260), (722, 320), (722.8, 394.8), (690.4, 395),
     (689.2, 380), (689.6, 320)],
    [(895.4, 220), (920.4, 220), (920.4, 260), (895.4, 260)],
    [(891.2, 257.2), (893.8, 257.2), (894.6, 259.6), (922.4, 259.6), (923.6, 320), (924, 380), (923.4, 394.6),
     (893, 394.6), (890.6, 390), (890.4, 320)],
    [(647, 400), (648.4, 395), (652, 389.8), (657.3, 386), (667.3, 383.6), (689, 382.6), (723, 382), (784, 381),
     (824, 380.8), (940.7, 380.8), (955.7, 383.6), (964, 389), (968.2, 395), (969.2, 400), (968.8, 405), (964, 409.6),
     (955.7, 412), (900, 413), (784, 414), (690, 413.6), (660.7, 413), (651, 411), (646.6, 406.4)],
    # Right armchair: far arm, near arm, front leg, rear leg, seat rail, front bars, far front leg, far back leg.
    [(1166.4, 216), (1180, 216.7), (1240, 218.4), (1315.4, 220.6), (1313.4, 229.4), (1240, 227.4), (1183, 225.8),
     (1181, 262.8), (1172, 264), (1164.2, 266), (1165.4, 240)],
    [(1212.6, 234), (1270, 235.5), (1328, 237), (1380, 239.2), (1425, 240.9), (1449.8, 240.9), (1449.4, 251),
     (1380, 249.8), (1328, 247.5), (1231, 244.8), (1212, 246)],
    [(1212, 240), (1231.4, 240), (1231.2, 250), (1230, 291.7), (1228.3, 336.7), (1227.4, 358.3), (1225, 421.6),
     (1205, 421.4), (1207, 361.7), (1208, 321.7), (1210, 280)],
    [(1433.6, 249), (1449.4, 249), (1458, 290), (1463.8, 320), (1472.2, 360), (1484, 418.4), (1463.4, 419.2),
     (1456.3, 383.3), (1454.6, 375), (1452.2, 359.2), (1450.4, 351.7), (1446.2, 326.7), (1441.2, 301.7),
     (1438, 291.7)],
    [(1227.6, 341), (1260, 342), (1308, 344), (1374.7, 347.4), (1434.7, 349), (1440, 345.8), (1448, 350),
     (1450.4, 354.2), (1450, 358), (1448.4, 361), (1452, 361.6), (1455, 375.8), (1436.3, 373.8), (1424, 367.4),
     (1411.3, 360.4), (1391, 360), (1328, 356.8), (1227.6, 352.2)],
    [(1160.2, 322), (1160.2, 318), (1162.4, 316.2), (1172, 321.8), (1186, 330), (1196, 336), (1202, 338.2),
     (1208, 338.6), (1208, 361.8), (1177.2, 343.8), (1166.3, 337.6), (1161, 326)],
    [(1161.4, 324), (1168, 327), (1177.4, 343), (1176, 385), (1158.8, 385)],
    [(1391.4, 359), (1410, 359.6), (1413.8, 385), (1396.4, 385.2)],
]
# A see-through gap between those of the right armchair.
GAP = [(1448.2, 357.9), (1451.6, 357.9), (1451.6, 361.2), (1448.2, 361.2)]
# Where each leg ends on its rubber foot, and the table base on its dark lower edge.
FEET = [(137.6, 427, 157.6, 427.5), (222.4, 455, 244, 455.6), (473.2, 432.6, 494.6, 432), (360.2, 403.4, 379.8, 403.2),
        (530.2, 363.4, 545.4, 363.6), (562.6, 337.8, 575.4, 337.4), (1032.8, 336, 1046.2, 336), (1060.4, 363, 1075.4, 362.6),
        (1205, 421.4, 1225, 421.6), (1463.4, 419.2, 1484, 418.4), (1158.8, 385, 1176, 385), (1396.4, 385.2, 1413.8, 385)]
BASE = ([640, 646.6, 651, 660.7, 690, 784, 900, 955.7, 964, 968.8, 975],
        [404, 406.4, 411, 413, 413.6, 414, 413, 412, 409.6, 405, 402])
# Where the table top rests on its frame.
TOP = ([600, 615, 700, 800, 900, 1000, 1020],
       [214.4, 214.4, 214.8, 214.4, 213.6, 211.8, 211.4])
# Dark lines that belong to the metal: under the top, where the columns telescope or pass the sofa, and
# where the left armchair's rail meets its leg.
JOINTS = [(606, 208, 1012, 228), (684, 298, 694, 324), (718, 298, 728, 324), (886, 298, 896, 324), (920, 298, 930, 324),
          (686, 250, 726, 266), (888, 250, 926, 266), (251, 378, 264, 394)]
# The sides of the columns in front of the sofa's rail.
COLUMNS = [(684, 692), (720, 727), (887, 894), (921, 928)]


def lab(image):
    return cv2.cvtColor(np.clip(image, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)


def rgb(image):
    return cv2.cvtColor(image.astype(np.float32), cv2.COLOR_LAB2RGB)


def rise(x, a, b):
    """0 up to a, 1 from b on, and smooth in between."""
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def carried(image, where):
    """The colour of the marked pixels, carried outwards from them."""
    where, total, weight = where.astype(np.float32), 0, 0
    for size, part in ((1.3, 1), (2.6, 1e-3), (5.2, 1e-6)):
        total = total + cv2.GaussianBlur(image * where[..., None], (0, 0), size) * part
        weight = weight + cv2.GaussianBlur(where, (0, 0), size) * part
    return total / np.maximum(weight, 1e-12)[..., None]


def outline(shape, fine=8):
    """Distance to the drawn edge of the metal in pixels, positive inside, and the metal's share of each pixel."""
    drawn = np.zeros((shape[0] * fine, shape[1] * fine), np.uint8)
    for part in METAL:
        cv2.fillPoly(drawn, [np.round(np.array(part) * fine).astype(np.int32)], 1)
    drawn = cv2.morphologyEx(drawn, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    cv2.fillPoly(drawn, [np.round(np.array(GAP) * fine).astype(np.int32)], 0)
    edge = (cv2.distanceTransform(drawn, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - drawn, cv2.DIST_L2, 5)) / fine
    soft = cv2.GaussianBlur(drawn.astype(np.float32), (0, 0), fine / 2)
    return [cv2.resize(layer, shape[::-1], interpolation=cv2.INTER_AREA) for layer in (edge, soft)]


def beige(image, inside):
    """The metal in beige: its light through TONE with the grain kept, and a trace of its own colour changes."""
    old = lab(image)
    light = old[..., 0]
    broad = cv2.bilateralFilter(light, 7, 6, 2.2)
    new = np.empty_like(old)
    new[..., 0] = np.clip(TONE(broad) + (light - broad) * np.clip(TONE.derivative()(broad), .85, 1.25), 0, 100)
    for channel, tint in TINT.items():
        usual = {}
        for level in range(101):
            like = inside & (abs(light - level) < 2.5)
            if like.sum() > 40:
                usual[level] = np.median(old[..., channel][like])
        own = old[..., channel] - np.interp(light, list(usual), list(usual.values()))
        new[..., channel] = tint(new[..., 0]) + .22 * np.clip(own, -4, 4)
    return rgb(new)


def study(photo):
    p = photo.astype(np.float32) / 255
    y, x = np.mgrid[0:p.shape[0], 0:p.shape[1]] + .5
    edge, soft = outline(p.shape[:2])

    # The metal's own colour, also under its soft edge, and the colour of whatever lies beside it.
    core = edge >= 1.2
    core |= (edge >= .45) & (cv2.dilate(core.astype(np.uint8), np.ones((5, 5), np.uint8)) == 0)
    metal, beside = carried(p, core), carried(p, edge <= -1.9)
    whole = np.maximum(rise(edge, .9, 1.9), core & (edge < 1.2))[..., None]
    pure = p * whole + metal * (1 - whole)
    light, metal_light, beside_light = (lab(image)[..., 0] for image in (p, metal, beside))
    white = rise(beside_light, 92, 97)

    # The rubber feet and the dark lower edge of the table base are not metal.
    base = np.interp(x[0], *BASE)[None]
    foot = (x > 652) & (x < 962) & (y > base - .2) & (y < 422)
    for x0, y0, x1, y1 in FEET:
        foot |= (x > x0 - 4) & (x < x1 + 4) & (y > y0 + (y1 - y0) * (x - x0) / (x1 - x0) - .2) & (y < max(y0, y1) + 9)

    # How much of each pixel is metal: read from the photograph where the surroundings are clearly
    # lighter, from the drawn outline elsewhere.
    apart = beside - metal
    read = np.clip(((beside - p) * apart).sum(2) / np.maximum((apart ** 2).sum(2), 1e-6), 0, 1)
    clear = rise(light - metal_light, -7, -1) * (1 - white) + rise(light - metal_light, -19, -14) * white
    clear = clear * ~((abs(y - base) < 1.6) & (x > 652) & (x < 964))
    trust = rise(beside_light - metal_light, 16, 28) * clear * rise(edge, -2.8, -1.9) * ~foot
    share = np.where(edge > 1.9, 1, trust * read + (1 - trust) * soft)
    share[share < .012] = 0

    # Shadow on the edge. The photograph was sharpened, so its thin dark outline is softened; real shadow is kept.
    mixed = share[..., None] * metal + (1 - share[..., None]) * beside
    shade = np.where(edge > 1.9, 1, np.clip(p.sum(2) / np.maximum(mixed.sum(2), 1e-4), 0, 1))
    softer = shade + rise(shade, .6, .8) * (1 - (1 - shade) * .3 - shade)
    keep = np.clip(1 - abs(y - base + .6) / 2.4, 0, 1) ** .5 * ((x > 650) & (x < 966))
    softer = softer * (1 - keep) + shade * keep
    for x0, x1 in COLUMNS:
        softer[298:322, x0:x1] = np.maximum(softer[298:322, x0:x1], .86)

    inside = edge > 1.5
    painted, flat = beige(pure, inside), beige(metal, inside)
    a, shade, softer = share[..., None], shade[..., None], softer[..., None]
    new = p + a * (softer * painted - shade * pure)
    # Against the white background the edge is built up again, without its brown fringe.
    rebuilt = (white * rise(-edge, -1.9, -.9) * rise(light - metal_light, -19, -14) * ~foot)[..., None]
    new = new * (1 - rebuilt) + (a * painted * softer + (1 - a) * beside) * rebuilt

    # Dark seams between a cushion and its frame stay the photograph's own: the beige fades in from them.
    dark = (light < metal_light - 8) & (edge > -2.6) & (edge < 2.4) & (white < .5) & ~foot
    seam = cv2.GaussianBlur(cv2.dilate(dark.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.1)
    seam = np.clip(seam * 1.35, 0, 1) * (1 - rise(edge, 2, 3.2)) * rise(edge, -3.2, -2.2)
    for x0, y0, x1, y1 in JOINTS:
        joint = np.zeros_like(soft)
        joint[y0:y1, x0:x1] = 1
        seam = seam * (1 - cv2.GaussianBlur(joint, (0, 0), .8))
    gain = flat / np.maximum(metal, .02) - 1
    seam = seam[..., None]
    new = new * (1 - seam) + p * (1 + rise(edge, .1, 2)[..., None] * gain) * seam

    # The shadow between the table top and its frame: one even line along the whole table.
    below = y - np.interp(x[0], *TOP)[None]
    line = np.clip(1 - abs(below - .3) / 2.2, 0, 1) ** .5 * ((x > 612) & (x < 1003))
    line = (cv2.GaussianBlur(line.astype(np.float32), (0, 0), .5) * (abs(below - .3) < 2.6))[..., None]
    new = new * (1 - line) + p * (1 + rise(below, -1, 1.4)[..., None] * gain) * line
    below, edge = below[..., None], edge[..., None]
    a = np.where((below > -1) & (line > .02), np.maximum(a, line), a)
    a = np.where((below <= -1) & (line > 0), 0, a)

    # What is left of the photograph is copied, not computed.
    a = np.where(edge < .1, a * (1 - seam), np.maximum(a, seam))
    a = np.where((a < .035) | (edge < -2.3), 0, a)
    new = lab(np.where(a > 0, new, p))
    for x0, x1 in COLUMNS:
        # No edge of a column brighter than the lit metal.
        area = np.s_[295:320, x0:x1]
        new[area][..., 0] = np.where(a[area][..., 0] > .5, np.minimum(new[area][..., 0], 79), new[area][..., 0])
    return np.where(a > 0, np.clip(np.round(rgb(new) * 255), 0, 255), photo).astype(np.uint8)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(IMAGES, 'studio')
    photo = np.asarray(Image.open(PHOTOGRAPH).convert('RGB'))
    image = Image.fromarray(study(photo))
    path = os.path.join(out, NAME)
    # Lossless: the fabric previews are made from this picture, and what is not metal stays exact.
    image.save(path + '.webp', 'WEBP', lossless=True, quality=100, method=6)
    for width in (400, 800):
        size = (width, round(image.height * width / image.width))
        image.resize(size, Image.LANCZOS).save(f'{path}-w{width}.webp', 'WEBP', quality=84, method=6)
    print(path + '.webp', image.size, os.path.getsize(path + '.webp') // 1000, 'KB')
