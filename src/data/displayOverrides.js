import { approvedWhitePhoto, chairSets, parasolPhoto } from './approvedWhitePhotos'
import { familyName } from './collectionNames'
import { furnitureMaterials } from './furnitureMaterials'
import { withoutLeftOut } from './leftOutPhotos'

// Hand-written display data. Generated sources stay as imported.
const type = (...productType) => ({ productType })
const pt = ptName => ({ ptName })
// Materials the text of the piece or its choice of fabrics and frames already states. The photograph alone is not enough.
const madeOf = (...materialFamilies) => ({ materialFamilies })
const describe = text => ({ desc: text, tagline: text })
const glatz = (model, ...photos) => photos.map(photo => `/product-images/glatz/${model}/${photo}.webp`)
// A parasol with a drawn white picture: lists show it, and the maker's photographs come after it on the page.
const parasol = (model, name, ...photos) => ['glatz-' + model, { name, img: parasolPhoto('glatz-' + model), images: glatz(model, ...photos) }]
const snooze = 'A low outdoor chair with a reclined back, an open-weave seat, slim armrests and crossed legs.'
// The parts of the set as the previous website listed them. The pictures show its ottoman in place of a coffee table.
const santorini = 'A modular corner sofa upholstered in Sunbrella fabric, with medium-firm seats and backrests. The set has a left arm, a right arm, a corner and three single seats. The ottoman, which also serves as a coffee table, and the scatter cushions are available separately.'

// Slots 3 to 5 of the maker's folder are colour samples.
const creteFabrics = {
  images: ['/product-images/studio/base-crete-sun-lounger-v1.webp', '/product-images/catalog/crete-sun-lounger/01.webp', '/product-images/catalog/crete-sun-lounger/02.webp'],
  photosByFabric: {
    Sooty: ['/product-images/studio/base-crete-sun-lounger-v1.webp', '/product-images/catalog/crete-sun-lounger/01.webp', '/product-images/catalog/crete-sun-lounger/02.webp'],
    'Lead Chine': ['/product-images/catalogue-white/crete-lead-chine.webp'],
  },
}

// One entry for each product: a second one with the same id would replace the first.
const overrides = new Map([
  // Types read from the photographs, for products whose name does not say what they are.
  ['snooze-emu', { name: 'Snooze Deck Chair', ...describe(snooze), category: 'lounge', categoryLabel: 'Lounge', ...type('armchair'), ...pt('Cadeira de repouso Snooze'), img: '/product-images/catalog/snooze-emu/01-v2.webp',
    images: ['01', '02', '03', '04', '05', '06', '07', '08'].map(n => `/product-images/catalog/snooze-emu/${n}-v2.webp`) }],
  ['bora-bora-slim', { name: 'Bora Bora Slim Bar Table & Chairs', category: 'dining', categoryLabel: 'Dining', ...type('bar-table'), ...madeOf('aluminium', 'upholstered'), ...pt('Mesa alta e cadeiras Bora Bora Slim') }],
  ['bella-reclining-dining-set', { ...type('dining-set'), ...pt('Conjunto de jantar Bella com cadeiras reclináveis') }],
  ['bern', { name: 'Bern Dining Set', ...type('dining-set'), ...pt('Conjunto de jantar Bern') }],
  ['laguna-dining-set', { ...type('dining-set'), ...pt('Conjunto de jantar Laguna') }],
  ['orland-dining-set', { name: 'Florida Dining Table & Orlando Armchairs', ...type('dining-set'), ...pt('Mesa de jantar Florida e cadeiras com braços Orlando') }],
  ['zanzibar-2', { name: 'Zanzibar Dining Set · Teak Table', ...type('dining-set'), ...pt('Conjunto de jantar Zanzibar · Mesa em teca') }],
  ['zanzibar-dinning', { name: 'Lisbon Dining Table & Zanzibar Armchairs', ...type('dining-set'), ...pt('Mesa de jantar Lisbon e cadeiras com braços Zanzibar') }],
  // Dining chairs on their own. Rope and fabric as the text of their page says.
  ['orlando-dining-armchair', { ...type('chair', 'armchair'), ...madeOf('rope'), ...pt('Cadeira de jantar Orlando com braços'), img: '/product-images/list-covers/orlando-dining-armchair.webp', images: ['/product-images/list-covers/orlando-dining-armchair.webp', ...['02', '03', '04', '05'].map(n => `/product-images/catalog/orlando-dining-armchair/${n}.webp`)] }],
  ['zanzibar-dining-armchair', { ...type('chair', 'armchair'), ...madeOf('upholstered'), ...pt('Cadeira de jantar Zanzibar com braços'), img: '/product-images/list-covers/zanzibar-dining-armchair.webp', images: ['/product-images/list-covers/zanzibar-dining-armchair.webp', ...['02', '03', '04', '05'].map(n => `/product-images/catalog/zanzibar-dining-armchair/${n}.webp`)] }],
  ['bern-dining-armchair', { ...type('chair', 'armchair'), ...madeOf('upholstered'), ...pt('Cadeira de jantar Bern com braços'), img: '/product-images/list-covers/bern-dining-armchair-v2.webp', images: ['/product-images/list-covers/bern-dining-armchair-v2.webp', ...['01', '03', '04', '05'].map(n => `/product-images/catalog/bern-dining-armchair/${n}.webp`)] }],
  ['miami-dining-chair', { ...type('chair', 'armchair'), ...madeOf('rope'), ...pt('Cadeira de jantar Miami'), img: '/product-images/list-covers/miami-dining-chair.webp', images: ['/product-images/list-covers/miami-dining-chair.webp', '/product-images/catalog/miami-dining-chair/02.webp'] }],
  ['laguna-dining-chair', { ...type('chair', 'armchair'), ...madeOf('rope'), ...pt('Cadeira de jantar Laguna'), img: '/product-images/list-covers/laguna-dining-chair.webp', images: ['/product-images/list-covers/laguna-dining-chair.webp', '/product-images/catalogue-white/D07.webp'] }],
  ['reno-dining-chair', { ...type('chair', 'armchair'), ...madeOf('rope'), ...pt('Cadeira de jantar Reno'), img: '/product-images/list-covers/reno-dining-chair.webp', images: ['/product-images/list-covers/reno-dining-chair.webp', '/product-images/catalog/reno-dining-chair/02.webp'] }],
  ['oxford-2', { ...type('sofa', 'armchair'), ...madeOf('upholstered') }],
  // Sets that include armchairs, a pouf or a footstool.
  ['luanda-2', type('sofa', 'modular', 'armchair')],
  ['manila', type('sofa', 'armchair')],
  ['berlin-nature-grey-set', { ...type('sofa', 'armchair'), ...madeOf('upholstered') }],
  ['bella-reclining-sofa-set', type('sofa', 'armchair')],
  ['bella-reclining-sofa-set-dining-set', type('sofa', 'armchair')],
  ['tokyo-lounge', { ...type('sofa', 'armchair'), ...madeOf('aluminium', 'upholstered') }],
  ['versailles-lounge', type('sofa', 'armchair', 'pouf')],
  ['cairo-sofa-set', type('sofa', 'pouf')],
  ['antigua-sofa-pair', { ...type('sofa', 'pouf'), ...madeOf('upholstered') }],
  ['sicily-chaise', { ...type('pouf'), ...madeOf('upholstered') }],
  ['local-product-d4a5fba0f1ba', madeOf('aluminium', 'rope', 'upholstered')],
  ['local-product-curated-celia-living-armchair-artie-ivory-white-dune', { category: 'lounge', categoryLabel: 'Lounge', ...madeOf('rope', 'upholstered') }],
  ['local-product-curated-celia-dining-armchair-artie-ivory-white-dune', madeOf('rope')],
  // The maker's photograph, with the marks on its paper backdrop taken out.
  ['dijon', { name: 'Dijon Lounge Set', ...type('sofa', 'armchair'), ...madeOf('upholstered'), ...pt('Conjunto Dijon'), images: ['/product-images/catalog/dijon/01-v2.webp'] }],
  // The second photograph is the maker's, without the person on the stairs behind the sofa.
  ['dunbar-lounge', { name: 'Dunbar Lounge Set', ...type('sofa', 'armchair', 'pouf'), ...madeOf('upholstered'), ...pt('Conjunto Dunbar'), images: ['01', '02-v2', '03', '04', '05'].map(name => `/product-images/catalog/dunbar-lounge/${name}.webp`) }],
  ['maui', { name: 'Maui Sun Lounger', ...pt('Espreguiçadeira Maui') }],
  ['duna', { name: 'Duna Lounge Set', ...type('sofa', 'armchair'), ...madeOf('aluminium', 'upholstered'), ...pt('Conjunto Duna') }],
  ['santorini-lounge', { name: 'Santorini Modular Sofa', ...describe(santorini), ...type('sofa', 'modular', 'pouf'), ...pt('Sofá modular Santorini') }],
  ['zagreb', { name: 'Zagreb Lounge Armchair & Footstool', ...type('armchair', 'pouf'), ...madeOf('upholstered'), ...pt('Poltrona lounge e repousa-pés Zagreb') }],
  // Taupe is its fabric, not its family.
  ['local-product-e1b6a6b0bc6b', { collection: 'Bali', collectionName: 'Bali' }],
  // The supplier's file writes the registered sign as (R).
  // The third photograph has text printed on it.
  ['glatz-castello-pro', { name: 'CASTELLO® Pro', images: glatz('castello-pro', '01', '02', '04', '05') }],
  ['glatz-palazzo-noblesse', { name: 'PALAZZO® Noblesse', images: glatz('palazzo-noblesse', '02', '01', '03', '04') }],
  ['glatz-sombrano-s-plus', { name: 'SOMBRANO® S+', images: glatz('sombrano-s-plus', '01', '02', '03', '04') }],
  // The supplier's files also hold repeats, other models and scenes with wicker chairs.
  ['glatz-alu-smart', { images: glatz('alu-smart', '01', '02', '06') }],
  ['glatz-alu-twist', { images: glatz('alu-twist', '01', '02', '04', '06', '07') }],
  // Left out too: the photographs with a credit or an advertisement printed on them, and the ones without the parasol.
  parasol('alexo', 'ALEXO®', '04', '02', '05', '06', '07'),
  parasol('ambiente-nova', 'AMBIENTE Nova', '01', '04', '02'),
  parasol('fortano', 'FORTANO®', '04', '03', '06', '05'),
  parasol('fortello-led', 'FORTELLO® LED', '01', '03', '04'),
  parasol('fortero-pro', 'FORTERO® Pro', '01', '03', '04', '05', '06'),
  parasol('fortino-pro', 'FORTINO® Pro', '01', '03', '04'),
  parasol('palazzo-royal', 'PALAZZO® Royal', '04', '03'),
  parasol('palazzo-style', 'PALAZZO® Style', '02', '01', '04'),
  parasol('pendalex-p-plus', 'PENDALEX® P+', '03', '04', '05', '02'),
  parasol('piazza', 'PIAZZA®', '02', '01', '03', '06', '05'),
  parasol('sunwing-casa', 'SUNWING® Casa', '04', '02'),
  parasol('teakwood', 'TEAKWOOD', '05', '03', '07', '06', '02', '01'),
  parasol('vita-piana', 'VITA® Piana', '01', '02', '03', '09'),
  parasol('vita-sfera', 'VITA® Sfera', '01', '04', '05'),
  parasol('vita-torna', 'VITA® Torna', '01', '03'),
  // Portuguese names, for products that only had the English one.
  // Without the photograph that shows loose cushions, which do not come with the bed. This one shows it in Lead Chiné.
  ['antalya-daybed', {
    ...pt('Cama de exterior Antalya'),
    images: ['/product-images/catalog/antalya-daybed/02-v4.webp'],
  }],
  ['antigua-xl-lounge', { ...madeOf('upholstered'), ...pt('Sofá de canto Antigua') }],
  ['athens', pt('Espreguiçadeira Athens')],
  // Its page offers aluminium frames and ceramic tops.
  ['florida-dining', madeOf('aluminium', 'ceramic')],
  ['bali', { ...type('sun-lounger', 'double'), ...pt('Espreguiçadeira Bali') }],
  // The catalogue starts with the hotel. The page starts with the piece alone.
  ['conrad', { ...pt('Espreguiçadeira Conrad'), allPhotos: true, img: '/product-images/list-covers/conrad.webp', images: ['/product-images/list-covers/conrad.webp', ...['06', '01', '02', '03', '04', '07', '08'].map(n => `/product-images/catalog/conrad/${n}.webp`)] }],
  // "Reinforced 2 mm aluminium frame", in the catalogue.
  ['bali-lounge-2', { ...type('armchair', 'pouf'), ...madeOf('aluminium', 'upholstered'), ...pt('Poltrona lounge e repousa-pés Bali') }],
  ['berlin-modular-sofa', { ...type('sofa', 'modular', 'armchair'), ...madeOf('upholstered'), ...pt('Sofá modular Berlin') }],
  ['corsica', { ...pt('Espreguiçadeira Corsica'), img: '/product-images/studio/base-corsica-white-v1.webp', images: ['/product-images/studio/base-corsica-white-v1.webp', '/product-images/catalog/corsica/08-v2.webp'] }],
  ['crete-lounger', { name: 'Crete Daybed', ...pt('Cama de exterior Crete') }],
  // The page opens on one lounger alone, in Sooty. The lighter photograph shows Lead Chiné: a light body with a grey stripe.
  ['crete-sun-lounger', {
    ...pt('Espreguiçadeira Crete'), img: '/product-images/studio/base-crete-sun-lounger-v1.webp', ...creteFabrics, photographedFabric: 'Sooty',
    copy: [
      'Thick upholstered sun lounger with a lighter stripe along its length. The back reclines, and there is a small round bolster.',
      'Espreguiçadeira grossa e estofada, com uma faixa mais clara ao comprido. O encosto é reclinável e há uma pequena almofada em rolo.',
    ],
  }],
  ['gibraltar', { ...type('sun-lounger', 'double'), ...pt('Espreguiçadeira dupla Gibraltar') }],
  ['lisbon-dining-table-lisbon-armchair', { name: 'Lisbon Dining Table & Armchairs', ...pt('Mesa de jantar e cadeiras com braços Lisbon') }],
  ['oxford-modular-sofa', { ...madeOf('upholstered'), ...pt('Sofá modular Oxford') }],
  // The page opens on the chair in Lead Chiné, then the set in other colours. Slots 3 to 6 are colour samples.
  ['seville', {
    ...type('armchair', 'pouf'), ...madeOf('upholstered'), ...pt('Poltrona lounge e repousa-pés Seville'),
    images: ['/product-images/catalogue-white/B07-v2.webp', '/product-images/catalog/seville/01-v2.webp', '/product-images/catalog/seville/02.webp'],
  }],
  // A sofa made of modules, one of them an ottoman.
  ['sicily-modular-set', { ...type('sofa', 'modular', 'pouf'), ...pt('Conjunto modular Sicily') }],
  // The maker's photograph, with the loungers shown in Lead Chiné.
  ['tahiti', { images: ['/product-images/catalog/tahiti/01-v2.webp'] }],
])

const registered = text => text?.replace(/\(R\)/g, '®')

// Kitchens and parasols keep the maker's name for the range.
const withFamily = product => {
  const name = product.collectionName || product.collection
  if (!name || product.category === 'kitchen' || product.category === 'shade') return product
  const collectionName = familyName(name)
  return collectionName === product.collectionName ? product : { ...product, collectionName }
}

// The lists, the filters and the search read the materials too, not only the page.
const withMaterials = product => (Object.hasOwn(furnitureMaterials, product.id) ? { ...product, materials: furnitureMaterials[product.id] } : product)

const withSetPhoto = product => {
  const photo = Object.hasOwn(chairSets, product.id) && approvedWhitePhoto(chairSets[product.id])
  return photo && !product.images.includes(photo) ? { ...product, images: [...product.images, photo] } : product
}

// The first photograph moves too when the one it was is no longer shown.
const withoutLeftOutPhotos = product => {
  if (!product.images) return product
  const images = withoutLeftOut(product.images, approvedWhitePhoto(product.id))
  return { ...product, images, img: product.img && withoutLeftOut([product.img], images[0])[0] }
}

export const withDisplayOverride = record => {
  if (!record) return record
  const product = withoutLeftOutPhotos(withSetPhoto(withMaterials(record)))
  if (!overrides.has(product.id)) return withFamily(product)
  const { desc, tagline, ...shown } = { ...product, ...overrides.get(product.id) }
  return withFamily({ ...shown, ...(desc && { desc: registered(desc) }), ...(tagline && { tagline: registered(tagline) }) })
}
