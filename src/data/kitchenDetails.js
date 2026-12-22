import { kitchenProductDetails } from './kitchenProducts'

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

const correct = (id, product) => {
  const texts = new Map(product.specs
    .map(({ label, value }) => [value, confirmed.get(id)?.[label.toLowerCase()]])
    .filter(([, text]) => text))
  if (!texts.size) return product
  const fix = text => texts.get(text) || text
  return {
    ...product,
    specs: product.specs.map(spec => ({ ...spec, value: fix(spec.value) })),
    dims: product.dims.map(row => ({ ...row, w: fix(row.w) })),
    materials: product.materials.map(fix),
  }
}

export const kitchenDetails = Object.fromEntries(
  Object.entries(kitchenProductDetails).map(([id, product]) => [id, correct(id, product)]))
