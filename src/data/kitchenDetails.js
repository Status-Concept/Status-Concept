import { kitchenProductDetails } from './kitchenProducts'
import { kitchenCopy } from './kitchenCopy'
import { catalogueName } from '../utils/catalogueName'
import { parseDimensions } from '../utils/parseDimensions'

// Corrections of the imported kitchen details, by product id. kitchenProducts.js stays as imported.
// Only what is certain is here: mistyped units, one cut-off type, and the granite top that the name and the
// photograph of ten cabinets show but the material left out. The other doubtful values wait for the supplier
// in docs/kitchen-measurements.csv.
const graniteTop = { material: '304-grade black stainless steel, granite top' }
export const confirmed = new Map([
  // DRA5566: the width said "115m".
  ['teak-carbon-line-modular-outdoor-kitchen-add-on-double-shelf', { dimensions: '115cm (W) x 60.8cm (H) x 23cm (D)' }],
  // DRA5579 and DRA5580: the width had no unit.
  ['teak-carbon-line-black-solid-stainless-single-fridge-cabinet-with-ceramic-top', { dimensions: '59.8cm (W) x 85.2cm (H) x 52cm (D)' }],
  ['teak-carbon-line-solid-stainless-steel-single-fridge-cabinet-with-ceramic-top', { dimensions: '85.2cm (H) x 59.8cm (W) x 52cm (D)' }],
  // DRA5573: the type said "mod". The other cabinets of the range all say this.
  ['teak-carbon-line-black-double-fridge-cabinet-with-ceramic-top', { type: 'Outdoor Kitchen > Module' }],
  ...['double-fridge-cabinet', 'sink-and-fridge-cabinet', 'single-fridge-cabinet', 'sink-cabinet', 'large-3-drawer-cabinet',
    'double-door-cabinet', 'triple-drawer-cabinet', 'sear-station', 'single-cabinet', '90-degree-corner']
    .map(module => [`black-stainless-steel-${module}-with-granite-top`, graniteTop]),
])

const correct = (product, fix) => fix
  ? { ...product, specs: product.specs.map(spec => ({ ...spec, value: fix[spec.label.toLowerCase()] || spec.value })) }
  : product

// The import writes the whole measurement in one column and mixes the type and the
// heat output into the materials. Both are already under "Specs".
const arrange = record => {
  const product = { ...record, name: catalogueName(record.name) }
  const value = label => product.specs.find(spec => spec.label === label)?.value
  const text = value('Dimensions')
  const read = parseDimensions(text)
  const cell = side => side ? side + (read.exact ? '' : '*') : '-'
  return {
    ...product,
    tagline: kitchenCopy[record.id]?.[0] || product.tagline,
    dims: read ? [{ piece: product.name, w: cell(read.w), d: cell(read.d), h: cell(read.h), sh: '-', ...(read.exact ? {} : { note: text }) }] : [],
    materials: [value('Material')].filter(Boolean),
  }
}

export const kitchenDetails = Object.fromEntries(
  Object.entries(kitchenProductDetails).map(([id, product]) => [id, arrange(correct(product, confirmed.get(id)))]))
