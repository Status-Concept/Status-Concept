import { lisbonSizes } from './diningCapacity'

// Sizes of the furniture, in centimetres, as the previous website listed them for the same product.
// Approved by the owner on 24-12-2026. Pieces without a size there are left out: never fill one in by estimate.
// The two kinds of table keep their own headings, because a length is not always the width of the piece.
const cm = value => value + ' cm'
const wide = (piece, w, d, h) => ({ piece, w: cm(w), d: cm(d), h: cm(h) })
const long = (piece, l, w, h) => ({ piece, l: cm(l), w: cm(w), h: cm(h) })

const berlinArmchair = wide('Armchair', 122, 97, 58)
const berlinSofa = wide('Three-seater sofa', 273, 97, 58)
const antiguaTwoSeater = wide('Two-seater sofa', 184, 96, 70)
const antiguaThreeSeater = wide('Three-seater sofa', 253, 96, 70)
// From the measured drawings of the three modules, which both Sicily sofas are made of (owner, 24-12-2026).
// The height is the one of the back, without the cushions: the page and the comparison say so.
export const WITHOUT_CUSHIONS = 'Height without the back cushions'
const sicilyModules = [
  { ...wide('Corner Module', 110, 110, 62), sh: cm(41), note: WITHOUT_CUSHIONS },
  { ...wide('Centre Module', 105, 110, 62), sh: cm(41), note: WITHOUT_CUSHIONS },
  { ...wide('Ottoman', 110, 110, 41), sh: '-' },
]

export const furnitureSizes = {
  'sicily-modular-set': sicilyModules,
  'sicily-chaise': sicilyModules,
  berlin: [berlinArmchair, berlinSofa],
  'berlin-nature-grey-set': [berlinArmchair, berlinSofa],
  'berlin-three-seater': [berlinSofa],
  'berlin-armchair': [berlinArmchair],
  'berlin-modular-sofa': [
    wide('3-seater, right end corner', 273, 97, 58),
    wide('Chaise longue, left end', 181, 97, 58),
    wide('Corner unit', 97, 97, 58),
    wide('3-seater, right or left end', 273, 97, 58),
    wide('2-seater, right or left end', 175, 97, 58),
    wide('Middle unit', 76, 97, 58),
  ],
  // The long ottoman of the photograph is not the square one the previous website measured.
  'antigua-sofa-pair': [antiguaTwoSeater, antiguaThreeSeater],
  'antigua-three-seater': [antiguaThreeSeater],
  'antigua-two-seater': [antiguaTwoSeater],
  'antigua-xl-lounge': [
    wide('3-seater, left arm', 230, 96, 70),
    wide('3-seater, right arm', 230, 96, 70),
    wide('3-seater, right arm and left corner', 256, 96, 70),
    wide('Corner unit', 96, 96, 70),
    wide('Centre unit', 69, 96, 70),
  ],
  'aruba-s-lounge': [
    wide('2-seater, right arm', 200, 88, 67),
    wide('3-seater, left arm and right corner', 288, 88, 67),
    wide('Two-seater sofa', 166, 88, 66),
    wide('Armchair', 98, 88, 66),
    wide('Ottoman', 68, 83, 44),
  ],
  'dunbar-lounge': [
    wide('Armchair', 110, 87, 76),
    wide('Two-seater sofa', 181, 87, 76),
    wide('Lounge bench', 148, 50, 42),
  ],
  'santorini-lounge': [
    wide('Centre unit', 70, 90, 66),
    wide('Corner unit', 90, 90, 66),
    wide('Ottoman', 90, 90, 41),
  ],
  'tokyo-lounge': [
    wide('Armchair', 84, 79, 78),
    wide('Two-seater sofa', 154, 79, 78),
    wide('Three-seater sofa', 230, 79, 78),
    wide('Coffee table', 120, 75, 26),
  ],
  'versailles-lounge': [
    wide('Centre unit', 95, 108, 65),
    wide('Unit with left arm', 135, 108, 65),
    wide('Unit with right arm', 135, 108, 65),
    wide('Ottoman', 98, 108, 39),
  ],
  'bali-lounge-2': [long('Armchair', 79, 83, 97), long('Footstool', 63, 56, 42)],
  'bora-bora-slim': [long('Bar table', 160, 66, 109)],
  // The Lisbon Dining Table: the lengths are the ones of tableFinishes.js.
  'local-product-2c87b088d9e8': lisbonSizes.map(({ length, width, seats }) => long(seats + ' seats', length, width, 76)),
  // Of the single. The double says so in baliCollection.js: the previous website did not list its size.
  bali: [long('Single sun lounger', 203, 90, 38)],
  'crete-sun-lounger': [long('Sun lounger', 213, 90, 33)],
  gibraltar: [long('Double sun lounger', 196, 161, 34)],
}
