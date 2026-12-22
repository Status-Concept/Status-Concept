// Hand-written display data. Generated sources stay as imported.
const type = (...productType) => ({ productType })

const overrides = new Map([
  // Types read from the photographs, for products whose name does not say what they are.
  ['snooze-emu', type('sun-lounger')],
  ['bora-bora-slim', { category: 'dining', categoryLabel: 'Dining', ...type('dining-set') }],
  ['bella-reclining-dining-set', type('dining-set')],
  ['bern', type('dining-set')],
  ['laguna-dining-set', type('dining-set')],
  ['orland-dining-set', type('dining-set')],
  ['zanzibar-2', type('dining-set')],
  ['zanzibar-dinning', type('dining-set')],
  ['oxford-2', type('sofa', 'armchair')],
  ['dijon', type('sofa', 'armchair')],
  ['dunbar-lounge', type('sofa', 'armchair')],
  ['duna', type('sofa', 'armchair')],
  ['santorini-lounge', type('modular')],
  ['zagreb', type('armchair')],
])

export const withDisplayOverride = product =>
  product && overrides.has(product.id) ? { ...product, ...overrides.get(product.id) } : product
