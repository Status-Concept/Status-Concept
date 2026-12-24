import { withDisplayOverride } from './displayOverrides'
import { ptKitchenNames } from './kitchenNamesPt'
import { kitchenCopy } from './kitchenCopy'
import { kitchenRangeName } from '../utils/productLabels'
import { approvedWhitePhoto, selectedCatalogueIds } from './approvedWhitePhotos'
import { catalogueAliases } from './catalogueAliases'
import { cataloguePhotos, distinctNames } from './cataloguePhotos'
import { collectionOriginals, originalById } from './collectionOriginals'
import { catalogueName } from '../utils/catalogueName'
import { catalogProducts } from './catalogProducts'
import { glatzList } from './glatzDetails'
import { shortTexts } from './productTexts'
import { kitchenProducts } from './kitchenProducts'
import { demoProducts } from './demoProducts'
import { publishedCorrectionImages, publishedLocalProducts } from './publishedCorrections.generated'
import { isRattanProduct, isWithdrawnSet } from './productExclusions'
import { discontinuedCatalogueProductIds } from './discontinuedCatalogueProducts'
import { minimalProductHeroes } from './minimalProductHeroes.generated'
import { baliProducts, baliProductById, retiredBaliProductIds } from './baliCollection'
import { floridaProducts, floridaProductById, retiredFloridaProductIds } from './floridaCollection'
import { berlinProducts, berlinProductById, retiredBerlinProductIds } from './berlinCollection'
import sicilyModularSetFullImg from '../assets/images/sicily-modular-set-full.webp'
import sicilyCornerImg from '../assets/images/sicily-corner.jpg'
import sicilyCentreImg from '../assets/images/sicily-centre.jpg'
import sicilyOttomanImg from '../assets/images/sicily-ottoman.jpg'
import { frameStudies, localColourPages, getLocalColourProduct } from '../colour-preview/targets'

const sicilyModularSet = {
  id: 'sicily-modular-set',
  name: 'Sicily Modular Set',
  collection: 'Sicily',
  collectionName: 'Sicily',
  category: 'lounge',
  categoryLabel: 'Lounge',
  // Keep the catalogue surface isolated and quiet. The lifestyle image is
  // reserved for the Talenti-style hover reveal on product cards.
  img: sicilyCornerImg,
  heroImage: sicilyModularSetFullImg,
  images: [sicilyCornerImg, sicilyCentreImg, sicilyOttomanImg],
  subcategories: ['upholstered', 'aluminium'],
  tag: 'Popular',
  desc: shortTexts['sicily-modular-set'][0],
}

// Written by hand, on top of the datasets that were imported. It is where the site's catalogue is put together;
// the pages read its public side, in publicCatalogue.js.
const sourceProducts = [
  sicilyModularSet,
  ...glatzList,
  ...kitchenProducts,
  ...catalogProducts.filter((product) => product.category !== 'kitchen' && !originalById.has(product.id)),
]

const catalogueProducts = sourceProducts.filter((product) => !isRattanProduct(product))
const localProducts = publishedLocalProducts.filter((product) => !catalogueAliases.has(product.id) && !isRattanProduct(product) && !retiredBaliProductIds.has(product.id) && !retiredFloridaProductIds.has(product.id) && !retiredBerlinProductIds.has(product.id))

// The prepared list below keeps the parasols as they were imported.
const glatzTexts = new Map(glatzList.map(({ id, desc, tagline }) => [id, { desc, tagline }]))

const withCorrectionImage = (record) => {
  const product = { ...record, name: catalogueName(record.name), ...distinctNames.get(record.id) }
  if (ptKitchenNames[record.id]) product.ptName = ptKitchenNames[record.id]
  if (record.category === 'kitchen') product.collectionName = kitchenRangeName(record.collectionName)
  if (kitchenCopy[record.id]) product.desc = kitchenCopy[record.id][0]
  if (glatzTexts.has(record.id)) Object.assign(product, glatzTexts.get(record.id))
  if (cataloguePhotos.has(product.id)) return { ...product, ...cataloguePhotos.get(product.id) }
  const configuredProduct = getLocalColourProduct(product.id)
  if (configuredProduct) return { ...product, ...configuredProduct }
  if (product.id === 'macau-lounge') return {
    ...product,
    standalone: true, originalPhotos: true, curatedImages: true, fit: 'contain',
    img: '/product-images/macau-original/sofa.webp',
    heroImage: '/product-images/macau-original/setting-white.webp',
    images: ['sofa', 'setting-white', 'setting-grey', 'detail']
      .map((name) => `/product-images/macau-original/${name}.webp`),
  }
  if (baliProductById.has(product.id)) return baliProductById.get(product.id)
  if (floridaProductById.has(product.id)) return floridaProductById.get(product.id)
  if (berlinProductById.has(product.id)) return berlinProductById.get(product.id)
  const image = publishedCorrectionImages[product.id]
  const corrected = image ? { ...product, img: image, images: [image], fit: 'contain', publishedCorrection: true } : product
  const heroImage = minimalProductHeroes[corrected.id] || (corrected.fit === 'contain' && corrected.id
    ? `/product-images/hero/${corrected.id}.webp`
    : corrected.heroImage || null)
  return heroImage ? { ...corrected, heroImage } : corrected
}

export const publishedCorrectionProducts = [
  ...catalogueProducts.filter((product) => publishedCorrectionImages[product.id]).map(withCorrectionImage),
  ...localProducts.map(withCorrectionImage),
].filter(item => !isWithdrawnSet(item))

const isCanonical = product => !catalogueAliases.has(product.id) && !isWithdrawnSet(product)
export const allProducts = [...collectionOriginals, ...catalogueProducts.map(withCorrectionImage), ...localProducts.map(withCorrectionImage)].filter(isCanonical)

const correctedIds = new Set(publishedCorrectionProducts.map((product) => product.id))
export const dunaProduct = {
  id: 'duna', name: 'Duna', category: 'lounge', collection: 'Duna', standalone: true,
  img: '/product-images/catalogue-white/duna.webp',
  images: ['/product-images/catalogue-white/duna.webp'],
  // The aluminium comes in brown, as photographed, and in beige (owner, 23-12-2026).
  photographedFrame: 'Brown',
  photosByFrame: { Brown: ['/product-images/catalogue-white/duna.webp'], Beige: [frameStudies.duna.Beige.original] },
  studyFrames: ['Beige'],
  heroVideoPoster: '/videos/duna-collection-hero-20261105-poster.jpg',
  curatedImages: true, fit: 'contain',
  heroVideo: '/videos/duna-collection-hero-20261105.mp4',
}

// Only the specifically reviewed public legacy models are reintroduced.
const selectedCatalogueNames = {
  'tahiti-2': 'Tahiti Lounge',
  tahiti: 'Tahiti Sun Lounger',
}
const selectedCataloguePtNames = {
  'tahiti-2': 'Conjunto lounge Tahiti',
  tahiti: 'Espreguiçadeira Tahiti',
}
// The evening photograph with its blue cast taken out.
const originalPanamaPhoto = '/product-images/catalogue-white/P07-evening.webp'
export const selectedCatalogueProducts = [
  ...catalogProducts.filter(p => selectedCatalogueIds.has(p.id) && !discontinuedCatalogueProductIds.has(p.id) && !isRattanProduct(p)),
  {
    id: 'panama-sun-lounger', name: 'Panama Sun Lounger', ptName: 'Espreguiçadeira Panama',
    category: 'sunlounger', collection: 'panama', collectionName: 'Panama',
    img: originalPanamaPhoto, images: [originalPanamaPhoto], fit: 'contain',
  },
].filter(isCanonical).map(p => ({
  // Public product identity and photos only; the import's truncated copy,
  // historical specifications and any commercial fields stay unpublished.
  id: p.id, name: selectedCatalogueNames[p.id] || p.name, ptName: selectedCataloguePtNames[p.id] || p.ptName,
  category: p.category, categoryLabel: p.categoryLabel,
  collection: p.collection, collectionName: p.collectionName,
  img: p.img, images: p.images,
  curatedImages: true, standalone: true, fit: 'contain',
  ...cataloguePhotos.get(p.id),
}))
const selectedCatalogueById = new Map(selectedCatalogueProducts.map(p => [p.id, p]))
export const selectedCatalogueProduct = id => selectedCatalogueById.get(id)
const withPrimaryPhoto = product => {
  const img = approvedWhitePhoto(product.id)
  return img ? { ...product, img } : product
}

export const routableProducts = [
  dunaProduct,
  ...demoProducts.filter((product) => !isRattanProduct(product) && !retiredBaliProductIds.has(product.id) && !baliProductById.has(product.id) && !retiredFloridaProductIds.has(product.id) && !floridaProductById.has(product.id) && !retiredBerlinProductIds.has(product.id) && !berlinProductById.has(product.id)).map(withCorrectionImage),
  ...publishedCorrectionProducts.filter((product) => !demoProducts.some((demo) => demo.id === product.id)),
  ...baliProducts,
  ...floridaProducts,
  ...berlinProducts,
  ...collectionOriginals,
  ...Object.keys(localColourPages).filter(id => !demoProducts.some(product => product.id === id) && !publishedCorrectionProducts.some(product => product.id === id)).map(getLocalColourProduct),
  ...selectedCatalogueProducts.filter(p => !publishedCorrectionProducts.some(item => item.id === p.id)),
].filter(isCanonical).map(withPrimaryPhoto).map(withDisplayOverride)

// A spare castor and a tabletop close-up are archive references. Keep old links working.
export const referenceOnlyIds = new Set(['local-product-72fcff5f1b7f', 'local-product-ab6eb75f4a18'])
// An old link to a product we no longer offer still opens its page, without the buttons to ask for it.
export const isWithdrawn = id => discontinuedCatalogueProductIds.has(id) || referenceOnlyIds.has(id)

const expectedCorrectionCount = Object.keys(publishedCorrectionImages).filter((id) => !isWithdrawnSet({ id }) && !catalogueAliases.has(id) && !isRattanProduct({ id }) && !retiredBaliProductIds.has(id) && !retiredFloridaProductIds.has(id) && !retiredBerlinProductIds.has(id)).length
if (import.meta.env.DEV && correctedIds.size !== expectedCorrectionCount) {
  throw new Error(`Expected ${expectedCorrectionCount} corrected public products, found ${correctedIds.size}`)
}

export { isRattanProduct } from './productExclusions'

