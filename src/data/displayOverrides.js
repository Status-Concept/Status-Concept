// Hand-written display data. Generated sources stay as imported.
const type = (...productType) => ({ productType })
const pt = ptName => ({ ptName })
const describe = text => ({ desc: text, tagline: text })
const glatz = (model, ...photos) => photos.map(photo => `/product-images/glatz/${model}/${photo}.webp`)
const snooze = 'A low outdoor chair with a reclined back, an open-weave seat, slim armrests and crossed legs, shown in several colours.'
// The parts of the set as the previous website listed them. The pictures show its ottoman in place of a coffee table.
const santorini = 'A modular corner sofa upholstered in Sunbrella fabric, with medium-firm seats and backrests. The set has a left arm, a right arm, a corner and three single seats. The ottoman, shown here as a coffee table, and the scatter cushions are available separately.'

// One entry for each product: a second one with the same id would replace the first.
const overrides = new Map([
  // Types read from the photographs, for products whose name does not say what they are.
  ['snooze-emu', { name: 'Snooze Deck Chair', ...describe(snooze), ...type('sun-lounger'), ...pt('Cadeira de repouso Snooze') }],
  ['bora-bora-slim', { category: 'dining', categoryLabel: 'Dining', ...type('dining-set'), ...pt('Mesa alta e cadeiras Bora Bora Slim') }],
  ['bella-reclining-dining-set', { ...type('dining-set'), ...pt('Conjunto de refeição reclinável Bella') }],
  ['bern', type('dining-set')],
  ['laguna-dining-set', { ...type('dining-set'), ...pt('Conjunto de refeição Laguna') }],
  ['orland-dining-set', { ...type('dining-set'), ...pt('Conjunto de refeição Orland') }],
  ['zanzibar-2', type('dining-set')],
  ['zanzibar-dinning', { ...type('dining-set'), ...pt('Conjunto de refeição Zanzibar') }],
  ['oxford-2', type('sofa', 'armchair')],
  // The maker's photograph, with the marks on its paper backdrop taken out.
  ['dijon', { ...type('sofa', 'armchair'), images: ['/product-images/catalog/dijon/01-v2.webp'] }],
  ['dunbar-lounge', { ...type('sofa', 'armchair'), ...pt('Conjunto Dunbar') }],
  ['duna', type('sofa', 'armchair')],
  ['santorini-lounge', { ...describe(santorini), ...type('modular'), ...pt('Sofá modular Santorini') }],
  ['zagreb', type('armchair')],
  // The supplier's file writes the registered sign as (R).
  ['glatz-castello-pro', { name: 'CASTELLO® Pro' }],
  ['glatz-palazzo-noblesse', { name: 'PALAZZO® Noblesse', images: glatz('palazzo-noblesse', '02', '01', '03', '04') }],
  ['glatz-sombrano-s-plus', { name: 'SOMBRANO® S+', images: glatz('sombrano-s-plus', '01', '02', '03', '04') }],
  // The supplier's files also hold repeats, other models and scenes with wicker chairs.
  ['glatz-alu-smart', { images: glatz('alu-smart', '01', '02', '06') }],
  ['glatz-alu-twist', { images: glatz('alu-twist', '01', '02', '04', '06', '07') }],
  ['glatz-pendalex-p-plus', { img: glatz('pendalex-p-plus', '03')[0] }],
  ['glatz-sunwing-casa', { img: glatz('sunwing-casa', '02')[0] }],
  ['glatz-fortano', { img: glatz('fortano', '04')[0] }],
  // Portuguese names, for products that only had the English one.
  // Its third file repeats the first photograph.
  ['antalya-daybed', {
    ...pt('Cama de exterior Antalya'),
    images: ['/product-images/catalog/antalya-daybed/01.webp', '/product-images/catalog/antalya-daybed/02-v2.webp'],
  }],
  ['antigua-xl-lounge', pt('Sofá de canto Antigua')],
  ['athens', pt('Espreguiçadeira Athens')],
  ['bali', pt('Espreguiçadeira Bali')],
  ['bali-double-sun-lounger', pt('Espreguiçadeira dupla Bali')],
  ['bali-lounge-2', pt('Poltrona lounge e repousa-pés Bali')],
  ['berlin-modular-sofa', pt('Sofá modular Berlin')],
  ['corsica', pt('Espreguiçadeira Corsica')],
  ['crete-lounger', pt('Cama de exterior Crete')],
  // The lighter photograph shows Lead Chiné: a light body with a grey stripe. Slots 3 to 5 are colour samples.
  ['crete-sun-lounger', {
    ...pt('Espreguiçadeira Crete'),
    images: ['/product-images/catalogue-white/crete-lead-chine.webp', '/product-images/catalog/crete-sun-lounger/01.webp', '/product-images/catalog/crete-sun-lounger/02.webp'],
  }],
  ['gibraltar', pt('Espreguiçadeira dupla Gibraltar')],
  ['lisbon-dining-table-lisbon-armchair', pt('Mesa de jantar e cadeiras com braços Lisbon')],
  ['oxford-modular-sofa', pt('Sofá modular Oxford')],
  // The page opens on the chair in Lead Chiné, then the set in other colours. Slots 3 to 6 are colour samples.
  ['seville', {
    ...pt('Poltrona lounge e repousa-pés Seville'),
    images: ['/product-images/catalogue-white/B07-v2.webp', '/product-images/catalog/seville/01-v2.webp', '/product-images/catalog/seville/02.webp'],
  }],
  ['sicily-modular-set', pt('Conjunto modular Sicily')],
])

const registered = text => text?.replace(/\(R\)/g, '®')

export const withDisplayOverride = product => {
  if (!product || !overrides.has(product.id)) return product
  const { desc, tagline, ...shown } = { ...product, ...overrides.get(product.id) }
  return { ...shown, ...(desc && { desc: registered(desc) }), ...(tagline && { tagline: registered(tagline) }) }
}
