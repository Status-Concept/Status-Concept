import { kitchenProductDetails } from './kitchenProducts'
import { kitchenCopy } from './kitchenCopy'
import { catalogueName } from '../utils/catalogueName'
import { parseDimensions } from '../utils/parseDimensions'
import { kitchenRangeName } from '../utils/productLabels'

// Corrections of the imported kitchen details, by product id. kitchenProducts.js stays as imported.
// Only what is certain is here: mistyped units, what a module is when only its name said so, and the granite top
// that the name and the photograph of ten cabinets show but the material left out. The other doubtful values wait for the supplier
// in docs/kitchen-measurements.csv.
const graniteTop = { material: '304-grade black stainless steel, granite top' }
const ofType = (type, more) => ({ type: 'Outdoor Kitchen > ' + type, ...more })
export const confirmed = new Map([
  // DRA5566: the width said "115m".
  ['teak-carbon-line-modular-outdoor-kitchen-add-on-double-shelf', { dimensions: '115cm (W) x 60.8cm (H) x 23cm (D)' }],
  // DRA5579 and DRA5580: the width had no unit.
  ['teak-carbon-line-black-solid-stainless-single-fridge-cabinet-with-ceramic-top', ofType('Fridges', { dimensions: '59.8cm (W) x 85.2cm (H) x 52cm (D)' })],
  ['teak-carbon-line-solid-stainless-steel-single-fridge-cabinet-with-ceramic-top', ofType('Fridges', { dimensions: '85.2cm (H) x 59.8cm (W) x 52cm (D)' })],
  // The other two ranges say what a module does. This one said "Module" for all, and "mod" for DRA5573.
  ...['black-double', 'stainless-steel-double', 'black-single', 'stainless-single', 'black-stainless-solid-double', 'solid-stainless-steel-double']
    .map(fridge => [`teak-carbon-line-${fridge}-fridge-cabinet-with-ceramic-top`, ofType('Fridges')]),
  ...['4', '6'].flatMap(count => ['black-stainless-steel', 'stainless-steel']
    .map(steel => [`teak-carbon-line-${count}-burner-${steel}-bbq-cabinet-with-ceramic-top`, ofType(count + ' Burner')])),
  ['teak-carbon-line-modular-outdoor-kitchen-sink-cabinet-with-ceramic-top', ofType('Sinks')],
  ['teak-carbon-line-side-burner-cabinet-with-ceramic-top', ofType('Side Burner')],
  ...['double-fridge-cabinet', 'single-fridge-cabinet', 'sink-cabinet', 'large-3-drawer-cabinet',
    'double-door-cabinet', 'triple-drawer-cabinet', 'single-cabinet', '90-degree-corner']
    .map(module => [`black-stainless-steel-${module}-with-granite-top`, graniteTop]),
  ['black-stainless-steel-sink-and-fridge-cabinet-with-granite-top', ofType('Sink and Fridge', graniteTop)],
  ['black-stainless-steel-sear-station-with-granite-top', ofType('Sear Station', graniteTop)],
])

const correct = (product, fix) => fix
  ? { ...product, specs: product.specs.map(spec => ({ ...spec, value: fix[spec.label.toLowerCase()] || spec.value })) }
  : product

// The import makes the labels from the names of its fields: "Sku", "Heat Output".
const labelText = label => label === 'Sku' ? 'SKU' : label[0] + label.slice(1).toLowerCase()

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
    specs: product.specs.map(spec => ({ ...spec, label: labelText(spec.label) })),
    // The finish is the range, under the name it has in the rest of the page.
    colors: product.colors.map(colour => ({ ...colour, name: kitchenRangeName(product.collection) })),
    tagline: kitchenCopy[record.id]?.[0] || product.tagline,
    dims: read ? [{ piece: product.name, w: cell(read.w), d: cell(read.d), h: cell(read.h), sh: '-', ...(read.exact ? {} : { note: text }) }] : [],
    materials: [value('Material')].filter(Boolean),
  }
}

export const kitchenDetails = Object.fromEntries(
  Object.entries(kitchenProductDetails).map(([id, product]) => [id, arrange(correct(product, confirmed.get(id)))]))
