import { finishLibrary, ropes } from '../data/fabrics'
import { fabricStudies } from './targets'

// Pieces whose main photograph is also shown with its aluminium, and its rope where it has one, in the other
// colours of the showroom. They are digital colour studies, each made from that exact photograph: only the metal
// or the rope changes. Which colours each model is sold in is for the showroom to confirm, and the page says so.
// Key of the pictures: [the photograph, the frame it shows, more]. The pictures of a piece are in a folder of
// its own, /product-images/finishes-<key>, all of one width.
const list = name => `/product-images/list-covers/${name}.webp`
const white = name => `/product-images/catalogue-white/${name}.webp`
const original = name => `/product-images/collection-originals/${name}.webp`
const catalogue = name => `/product-images/catalogue-photos/${name}.webp`
const rope = { rope: true }

const looks = {
  // Lounge
  'local-product-curated-celia-living-armchair-artie-ivory-white-dune': ['celia-living', catalogue('celia-living-1'), 'White', rope],
  'berlin-nature-grey-set': ['berlin-nature-grey-set', original('berlin-nature-grey-set-1'), 'Charcoal'],
  'antigua-canvas': ['antigua-canvas', original('antigua-canvas-1'), 'White'],
  'antigua-three-seater': ['antigua-three-seater', original('antigua-three-seater-1'), 'Charcoal', { fabric: 'Lead Chine', others: {
    'Nature Grey': ['antigua-three-seater-nature-grey', original('antigua-white-frame-sofa-1'), 'White'] } }],
  'antigua-sofa-pair': ['antigua-pair', original('antigua-sofa-pair-1'), 'White', { fabric: 'Lead Chine', others: {
    'Nature Grey': ['antigua-pair-nature-grey', original('antigua-sofa-pair-4'), 'White'] } }],
  'antigua-two-seater': ['antigua-two-seater', original('antigua-two-seater-1'), 'Charcoal'],
  'antigua-open-frame': ['antigua-open-frame', original('antigua-open-frame-1'), 'White'],
  'local-product-0b480251a4ef': ['luanda-corner', catalogue('luanda-corner-3'), 'White'],
  'tokyo-lounge': ['tokyo', white('L27-v2'), 'Permateak'],
  'dunbar-lounge': ['dunbar', white('L12-v2'), 'Charcoal'],
  dijon: ['dijon', white('L11-v2'), 'Beige'],
  'armona-lounge': ['armona', white('L03'), 'Charcoal'],
  'aruba-s-lounge': ['aruba-s', white('L04-v2'), 'White'],
  duna: ['duna', '/product-images/studio/study-duna-beige.webp', 'Beige'],
  zagreb: ['zagreb', white('B08'), 'Charcoal'],
  seville: ['seville', white('B07-v2'), 'White'],
  // The set has its frames and fabrics among the colour views of the studio: here only the rope is added to them.
  'local-product-d4a5fba0f1ba': ['miami-set', '/product-images/studio/miami-lead-chine-v5.webp', 'Permateak', { rope: true, onView: true, fabric: 'Lead Chine' }],
  // Sun loungers
  athens: ['athens', white('S01-v2'), 'Charcoal'],
  'antalya-daybed': ['antalya', white('P01-v3'), 'White'],
  conrad: ['conrad', list('conrad'), 'White'],
  corsica: ['corsica', '/product-images/studio/base-corsica-white-v1.webp', 'White'],
  maui: ['maui', white('P05-v2'), 'White'],
  'panama-sun-lounger': ['panama', white('P07-v3'), 'White'],
  // Dining
  'local-product-curated-celia-dining-armchair-artie-ivory-white-dune': ['celia-dining', catalogue('celia-dining-1'), 'White', rope],
  'laguna-dining-chair': ['laguna-chair', list('laguna-dining-chair'), 'Charcoal', rope],
  'orlando-dining-armchair': ['orlando-chair', list('orlando-dining-armchair'), 'Permateak', rope],
  'miami-dining-chair': ['miami-chair', list('miami-dining-chair'), 'Charcoal', rope],
  'reno-dining-chair': ['reno-chair', list('reno-dining-chair'), 'Charcoal', rope],
  'reno-bar-chair': ['reno-bar-chair', catalogue('reno-bar-chair-lead-chine-v2'), 'Charcoal', rope],
  'bern-dining-armchair': ['bern-chair', list('bern-dining-armchair-v2'), 'Charcoal'],
  'zanzibar-dining-armchair': ['zanzibar-chair', list('zanzibar-dining-armchair'), 'Charcoal'],
  'bora-bora-bar-chair': ['bora-bora-bar-chair', catalogue('bora-bora-bar-chair-1'), 'Charcoal'],
  'bora-bora-slim': ['bora-bora-slim', white('B03-v2'), 'Permateak'],
  'local-product-3bc4a92b4f03': ['reno-bar-set', catalogue('reno-bar-set-4-v2'), 'Charcoal'],
  // Tables
  'berlin-coffee-table': ['berlin-coffee-table', original('berlin-coffee-table-1'), 'White'],
  'berlin-side-table': ['berlin-side-table', original('berlin-side-table-1'), 'White'],
  'bora-bora-coffee-table': ['bora-bora-coffee-table', original('bora-bora-coffee-table-1'), 'Charcoal'],
  'santorini-coffee-table': ['santorini-coffee-table', original('santorini-coffee-table-1'), 'White'],
  'cuba-side-table': ['cuba-side-table', original('cuba-side-table-1'), 'White'],
}
const asLook = ([key, photo, frame, more]) => ({ key, original: photo, frame, ...more })
export const finishLooks = new Map(Object.entries(looks).map(([id, look]) => [id, asLook(look)]))

const frameNames = finishLibrary.base.map(item => item.name)
/** The ropes with a sample to show: the colour in the pictures is the one of that sample. */
export const lookRopes = ropes.filter(({ image }) => image)
const ropeNames = lookRopes.map(({ name }) => name)
const slug = text => text.toLowerCase().replaceAll(' ', '-')

/** The look of a product in a fabric: a fabric with photographs of its own has one of its own too. */
export const lookOf = (id, fabric) => {
  const look = finishLooks.get(id)
  const other = look?.others?.[fabric]
  return other ? asLook(other) : look
}

/** The fabrics that the same photograph is shown in. Another photograph of the piece may have more. */
export const lookFabrics = (id, look = finishLooks.get(id)) => {
  const study = fabricStudies[id]
  return study?.original === look?.original ? study?.colours || [] : []
}

/** What an address asks of a look, without the names it does not have. */
export function chosenLook(id, frame, ropeName) {
  const look = finishLooks.get(id)
  return {
    frame: look && !look.onView && frameNames.includes(frame) ? frame : '',
    rope: look?.rope && ropeNames.includes(ropeName) ? ropeName : '',
  }
}

/** The picture of a look in a frame, a rope and a fabric. None when the photograph itself shows that choice. */
export function lookImage(look, { frame, rope: ropeName, fabric }) {
  const parts = [
    frame && frame !== look.frame && slug(frame) + '-frame',
    ropeName && slug(ropeName) + '-rope',
  ].filter(Boolean)
  if (!parts.length || (look.onView && !ropeName)) return undefined
  if (fabric && fabric !== look.fabric) parts.push(slug(fabric))
  return `/product-images/finishes-${look.key}/${parts.join('-')}-v1.webp`
}

/** The picture of a saved or opened choice, or nothing when another photograph of the piece shows it. */
export function chosenLookImage(id, { frame, rope: ropeName, fabric }) {
  const look = lookOf(id, fabric)
  if (!look) return undefined
  const chosen = look.onView ? { frame: frameNames.includes(frame) ? frame : '', rope: chosenLook(id, '', ropeName).rope } : chosenLook(id, frame, ropeName)
  return lookImage(look, { ...chosen, fabric: look.onView || lookFabrics(id, look).includes(fabric) ? fabric : undefined })
}
