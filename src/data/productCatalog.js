import { catalogueAliases } from './catalogueAliases'
import { cataloguePhotos, distinctNames } from './cataloguePhotos'
import { collectionOriginals, originalById } from './collectionOriginals'
import { catalogueName } from '../utils/catalogueName'
import { catalogProducts } from './catalogProducts'
import { glatzProducts } from './glatzProducts'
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
import { localColourPages, getLocalColourProduct } from '../dev/colour-preview/targets'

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
  desc: 'A contemporary modular lounge system for generous outdoor living areas.',
}

// This file is intentionally hand-authored. The source datasets are generated,
// while this module provides the single catalogue view used by product discovery.
const sourceProducts = [
  sicilyModularSet,
  ...glatzProducts,
  ...kitchenProducts,
  ...catalogProducts.filter((product) => product.category !== 'kitchen' && !originalById.has(product.id)),
]

const catalogueProducts = sourceProducts.filter((product) => !isRattanProduct(product))
const localProducts = publishedLocalProducts.filter((product) => !catalogueAliases.has(product.id) && !isRattanProduct(product) && !retiredBaliProductIds.has(product.id) && !retiredFloridaProductIds.has(product.id) && !retiredBerlinProductIds.has(product.id))

const withCorrectionImage = (record) => {
  const product = { ...record, name: catalogueName(record.name), ...distinctNames.get(record.id) }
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
  img: '/videos/duna-collection-hero-20261105-poster.jpg',
  images: ['/videos/duna-collection-hero-20261105-poster.jpg'],
  heroVideo: '/videos/duna-collection-hero-20261105.mp4',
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
].filter(isCanonical)

// A spare castor and a tabletop close-up are archive references. Keep old links working.
export const referenceOnlyIds = new Set(['local-product-72fcff5f1b7f', 'local-product-ab6eb75f4a18'])
export const publicSearchProducts = routableProducts.filter(({ id }) => !discontinuedCatalogueProductIds.has(id) && !referenceOnlyIds.has(id))

const expectedCorrectionCount = Object.keys(publishedCorrectionImages).filter((id) => !isWithdrawnSet({ id }) && !catalogueAliases.has(id) && !isRattanProduct({ id }) && !retiredBaliProductIds.has(id) && !retiredFloridaProductIds.has(id) && !retiredBerlinProductIds.has(id)).length
if (import.meta.env.DEV && correctedIds.size !== expectedCorrectionCount) {
  throw new Error(`Expected ${expectedCorrectionCount} corrected public products, found ${correctedIds.size}`)
}

export { isRattanProduct } from './productExclusions'

