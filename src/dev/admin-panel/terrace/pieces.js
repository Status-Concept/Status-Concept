import { pageProduct } from '../../../data/productPages'
import { ptSpecValue } from '../../../data/portuguese'
import { dimensionColumns, dimensionRows } from '../../../utils/dimensions'
import { rangeById } from './range'
import { canopySize, footprint } from './layout'
import about from './views/about.json'

const views = import.meta.glob('./views/*.webp', { eager: true, query: '?url', import: 'default' })

// Each piece has its own picture from above, in `views`. For a product with measurements the names follow the order of
// its lines; "-" at the end means the same picture seen in a mirror, and no name means that nothing shows that piece.
const names = {
  'sicily-modular-set': ['0', '1', '2'], 'sicily-chaise': ['sicily-modular-set--0', 'sicily-modular-set--1', 'sicily-modular-set--2'],
  'local-product-2c87b088d9e8': ['0', '1', '2'], 'bali-lounge-2': ['0', '1'], bali: ['0'], 'berlin-modular-sofa': ['0', '', '2', '3', '4', '5'],
  berlin: ['0', '1'], 'berlin-nature-grey-set': ['0', '1'], 'berlin-three-seater': ['berlin--1'], 'berlin-armchair': ['berlin--0'],
  'antigua-sofa-pair': ['antigua-two-seater--0', 'antigua-three-seater--0'], 'antigua-three-seater': ['0'], 'antigua-two-seater': ['0'],
  'antigua-xl-lounge': ['0', '0-', '2', '3', '4'], gibraltar: ['0'], 'aruba-s-lounge': ['0', '1', '2', '3', '4'], 'bora-bora-slim': ['0'],
  'dunbar-lounge': ['0', '1', '2'], 'santorini-lounge': ['0', '1', '2'], 'tokyo-lounge': ['0', '1', '2', '3'],
  'versailles-lounge': ['0', '1', '1-', '3'], 'crete-sun-lounger': ['0'],
}
// The pieces of the products that publish no measurements, as their photographs show them.
const parts = {
  duna: ['Poltrona', 'Sofá de três lugares', 'Mesa de centro'], 'luanda-2': ['Sofá de canto', 'Mesa de centro', 'Cama', 'Poltrona'],
  luanda: [['Sofá de canto', 'luanda-2--a'], ['Mesa de centro', 'luanda-2--b']], manila: ['Poltrona', 'Sofá de dois lugares', 'Mesa de apoio'],
  'local-product-d4a5fba0f1ba': ['Poltrona', 'Sofá', 'Mesa de centro alta', 'Mesa de centro baixa'], 'oxford-2': ['Poltrona', 'Sofá', 'Mesa de centro'],
  'oxford-modular-sofa': ['Poltrona', 'Sofá modular', 'Pufe', 'Mesa de centro'], 'armona-lounge': ['Sofá de canto', 'Mesa de centro'],
  'bella-reclining-sofa-set': ['Poltrona', 'Sofá de dois lugares', 'Mesa de centro'],
  'bella-reclining-sofa-set-dining-set': [['Poltrona', 'bella-reclining-sofa-set--a'], ['Sofá de dois lugares', 'bella-reclining-sofa-set--b'], ['Mesa ajustável', 'bella-reclining-sofa-set-dining-set--c']],
  'cairo-sofa-set': ['Sofá castanho', 'Sofá creme', 'Poltrona', 'Pufe com mesa'], dakkar: ['Sofá modular', 'Mesa de centro'], dijon: ['Poltrona', 'Sofá de dois lugares'],
  bern: ['Mesa de jantar', ['Cadeira com braços', 'bern-dining-armchair--a']], 'bella-reclining-dining-set': ['Mesa de jantar', 'Cadeira reclinável', 'Repousa-pés'],
  seville: ['Poltrona', 'Repousa-pés'], 'tahiti-2': [['Sofá de canto', 'tahiti-2--a'], ['Mesa de centro', 'tahiti-coffee-table--a']], zagreb: ['Poltrona', 'Repousa-pés'],
}
// Covered in fabric from end to end, so another fabric can be tried on the whole picture.
const covered = new Set(['sicily-modular-set', 'sicily-chaise', 'berlin-modular-sofa', 'berlin', 'berlin-nature-grey-set', 'berlin-three-seater', 'berlin-armchair', 'antigua-sofa-pair', 'antigua-three-seater', 'antigua-two-seater', 'antigua-xl-lounge', 'aruba-s-lounge', 'dunbar-lounge', 'santorini-lounge', 'versailles-lounge'])
// These modules exist with the arm on either side.
const either = new Set(['berlin-modular-sofa:3', 'berlin-modular-sofa:4', 'local-product-e1b6a6b0bc6b:a', 'milan-able:d'])
// A version with its own page address and photographs, and no measurements.
const versions = { bali: [['double', 'Espreguiçadeira dupla']] }

const missing = 'Sem medidas publicadas. Escreva-as em centímetros para a pôr na planta.'
const view = name => {
  const mirror = name.endsWith('-')
  const key = mirror ? name.slice(0, -1) : name
  return { src: views[`./views/${key}.webp`], mirror, light: about[key]?.light, solid: about[key]?.solid }
}
/** The measurement of a kitchen unit. In the teak ranges some lines measure only the barbecue or the fridge that goes inside. */
function unit(product, page) {
  const inside = /^Teak Carbon Line.*(Fridge|BBQ)|^Teak Modular.*Barbecue/.test(product.nameEn) || product.id.startsWith('teak-modular-outdoor-kitchen-corner')
  const text = (page.specs || []).find(line => line.label === 'Dimensions')?.value || ''
  const read = letter => parseFloat(new RegExp(`([\\d.]+)cm\\s*\\(${letter}`).exec(text)?.[1] || new RegExp(`\\(${letter}\\)([\\d.]+)cm`).exec(text)?.[1])
  const [w, d] = [read('W') || read('L'), read('D')]
  return !inside && w && d ? { w, d } : undefined
}

/**
 * The pieces of a product that can go on the plan, each one on its own with its own measurements. A product gives no number
 * of units, so nothing is ever added as a whole set. `typed` holds the measurements a person wrote for a piece that has none:
 * without them the piece comes without a size and stays in the list.
 */
export function planPieces(id, typed = {}) {
  const product = rangeById[id]
  const page = pageProduct(id) || {}
  const piece = (key, part, look, size) => ({ key: `${id}:${key}`, id, name: product.name, part, look, solid: look.solid, over: false, ...(size || typed[`${id}:${key}`]), unmeasured: !size })
  if (product.pieces) {
    const roof = product.category === 'shade' || product.category === 'pergola'
    const pieces = product.pieces.map(([name, from, w, d], index) => {
      const letter = 'abcdefgh'[index]
      return { ...piece(letter, name || product.name, { ...view(from), either: either.has(`${id}:${letter}`), canopy: roof, base: product.category === 'shade' }, w && { w, d }), over: roof }
    })
    return { product, pieces, ...(pieces[0].w && !pieces[0].unmeasured ? { sizes: true } : { reason: missing }) }
  }
  if (product.category === 'shade') {
    const pieces = (page.sizeOptions || []).flatMap(({ sku, label }) => {
      const size = canopySize(label)
      return size ? [{ ...piece(sku, 'Chapéu de sol', { ...view(`${id}--${size.round ? 'round' : size.w === size.d ? 'square' : 'rect'}`), canopy: true, base: true }, size), over: true }] : []
    })
    return { product, pieces, sizes: true }
  }
  if (product.category === 'kitchen') {
    const shelf = /Add-On (Slatted|Double)/.test(product.nameEn)
    const one = { ...piece('k', 'Módulo', view(`${id}--k`), unit(product, page)), over: shelf }
    return { product, pieces: [one] }
  }
  const lines = dimensionColumns(page).length ? dimensionRows(page) : []
  const pieces = lines.flatMap((row, index) => {
    const size = footprint(row)
    const name = names[id]?.[index]
    // A lounger is measured from head to foot, and its head goes to the top of the plan.
    const along = ['bali', 'crete-sun-lounger', 'gibraltar', 'bali-lounge-2'].includes(id)
    const look = { ...(name ? view(name.includes('--') ? name : `${id}--${name}`) : {}), cloth: covered.has(id), either: either.has(`${id}:${index}`) }
    return size ? [piece(index, ptSpecValue(row.piece), look, along ? { w: size.d, d: size.w } : size)] : []
  }).concat((versions[id] || []).map(([key, name]) => piece(key, name, view(`${id}--${key}`))))
  // The table is one piece in several sizes. Everywhere else the lines are different pieces.
  if (pieces.length) return { product, pieces, sizes: id === 'local-product-2c87b088d9e8' }
  return { product, reason: missing, pieces: (parts[id] || ['']).map((part, index) => {
    const letter = 'abcd'[index]
    const [name, from] = Array.isArray(part) ? part : [part, `${id}--${letter}`]
    return piece(letter, name || product.name, { ...view(from), either: either.has(`${id}:${letter}`) })
  }) }
}

export const sizeName = ({ w, d, round }) => round ? `Ø ${metric(w)} cm` : `${metric(w)} × ${metric(d)} cm`
const metric = value => value.toLocaleString('pt-PT')
