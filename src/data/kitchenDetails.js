import { kitchenProductDetails } from './kitchenProducts'
import { parseDimensions } from '../utils/parseDimensions'

// Corrections of the imported kitchen details, by product id. kitchenProducts.js stays as imported.
// Only the units that were certainly mistyped are here. The other doubtful values wait
// for the supplier in docs/kitchen-measurements.csv.
export const confirmed = new Map([
  // DRA5566: the width said "115m".
  ['teak-carbon-line-modular-outdoor-kitchen-add-on-double-shelf', { dimensions: '115cm (W) x 60.8cm (H) x 23cm (D)' }],
  // DRA5579 and DRA5580: the width had no unit.
  ['teak-carbon-line-black-solid-stainless-single-fridge-cabinet-with-ceramic-top', { dimensions: '59.8cm (W) x 85.2cm (H) x 52cm (D)' }],
  ['teak-carbon-line-solid-stainless-steel-single-fridge-cabinet-with-ceramic-top', { dimensions: '85.2cm (H) x 59.8cm (W) x 52cm (D)' }],
])

const correct = (product, fix) => fix
  ? { ...product, specs: product.specs.map(spec => ({ ...spec, value: fix[spec.label.toLowerCase()] || spec.value })) }
  : product

// The import writes the whole measurement in one column and mixes the type and the
// heat output into the materials. Both are already under "Specs".
const arrange = product => {
  const value = label => product.specs.find(spec => spec.label === label)?.value
  const text = value('Dimensions')
  const read = parseDimensions(text)
  const cell = side => side ? side + (read.exact ? '' : '*') : '-'
  return {
    ...product,
    dims: read ? [{ piece: product.name, w: cell(read.w), d: cell(read.d), h: cell(read.h), sh: '-', ...(read.exact ? {} : { note: text }) }] : [],
    materials: [value('Material')].filter(Boolean),
  }
}

export const kitchenDetails = Object.fromEntries(
  Object.entries(kitchenProductDetails).map(([id, product]) => [id, arrange(correct(product, confirmed.get(id)))]))
