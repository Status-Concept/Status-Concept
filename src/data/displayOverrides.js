// Hand-written display data. Generated sources stay as imported.
const type = (...productType) => ({ productType })
const pt = ptName => ({ ptName })
const describe = text => ({ desc: text, tagline: text })
const snooze = 'A low outdoor chair with a reclined back, an open-weave seat, slim armrests and crossed legs, shown in several colours.'

// One entry for each product: a second one with the same id would replace the first.
const overrides = new Map([
  // Types read from the photographs, for products whose name does not say what they are.
  ['snooze-emu', { name: 'Snooze Sun Lounger', ...describe(snooze), ...type('sun-lounger'), ...pt('Espreguiçadeira Snooze') }],
  ['bora-bora-slim', { category: 'dining', categoryLabel: 'Dining', ...type('dining-set'), ...pt('Mesa alta e cadeiras Bora Bora Slim') }],
  ['bella-reclining-dining-set', { ...type('dining-set'), ...pt('Conjunto de refeição reclinável Bella') }],
  ['bern', type('dining-set')],
  ['laguna-dining-set', { ...type('dining-set'), ...pt('Conjunto de refeição Laguna') }],
  ['orland-dining-set', { ...type('dining-set'), ...pt('Conjunto de refeição Orland') }],
  ['zanzibar-2', type('dining-set')],
  ['zanzibar-dinning', { ...type('dining-set'), ...pt('Conjunto de refeição Zanzibar') }],
  ['oxford-2', type('sofa', 'armchair')],
  ['dijon', type('sofa', 'armchair')],
  ['dunbar-lounge', { ...type('sofa', 'armchair'), ...pt('Conjunto Dunbar') }],
  ['duna', type('sofa', 'armchair')],
  ['santorini-lounge', { ...type('modular'), ...pt('Sofá modular Santorini') }],
  ['zagreb', type('armchair')],
  // The supplier's file writes the registered sign as (R).
  ['glatz-castello-pro', { name: 'CASTELLO® Pro' }],
  ['glatz-palazzo-noblesse', { name: 'PALAZZO® Noblesse' }],
  ['glatz-sombrano-s-plus', { name: 'SOMBRANO® S+' }],
  // Portuguese names, for products that only had the English one.
  ['antalya-daybed', pt('Cama de exterior Antalya')],
  ['antigua-xl-lounge', pt('Sofá de canto Antigua')],
  ['athens', pt('Espreguiçadeira Athens')],
  ['bali', pt('Espreguiçadeira Bali')],
  ['bali-double-sun-lounger', pt('Espreguiçadeira dupla Bali')],
  ['bali-lounge-2', pt('Poltrona lounge e repousa-pés Bali')],
  ['berlin-modular-sofa', pt('Sofá modular Berlin')],
  ['corsica', pt('Espreguiçadeira Corsica')],
  ['crete-lounger', pt('Cama de exterior Crete')],
  ['crete-sun-lounger', pt('Espreguiçadeira Crete')],
  ['gibraltar', pt('Espreguiçadeira dupla Gibraltar')],
  ['lisbon-dining-table-lisbon-armchair', pt('Mesa de jantar e cadeiras com braços Lisbon')],
  ['oxford-modular-sofa', pt('Sofá modular Oxford')],
  ['seville', pt('Poltrona lounge e repousa-pés Seville')],
  ['sicily-modular-set', pt('Conjunto modular Sicily')],
])

const registered = text => text?.replace(/\(R\)/g, '®')

export const withDisplayOverride = product => {
  if (!product || !overrides.has(product.id)) return product
  const { desc, tagline, ...shown } = { ...product, ...overrides.get(product.id) }
  return { ...shown, ...(desc && { desc: registered(desc) }), ...(tagline && { tagline: registered(tagline) }) }
}
