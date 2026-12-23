import { baliProductById, retiredBaliProductIds } from './baliCollection'
import { berlinProductById, retiredBerlinProductIds } from './berlinCollection'
import { cataloguePhotos } from './cataloguePhotos'
import { originalById } from './collectionOriginals'
import { demoProducts } from './demoProducts'
import { discontinuedCatalogueProductIds } from './discontinuedCatalogueProducts'
import { withDisplayOverride } from './displayOverrides'
import { floridaProductById, retiredFloridaProductIds } from './floridaCollection'
import { glatzDetails } from './glatzDetails'
import { kitchenDetails } from './kitchenDetails'
import { ptKitchenNames } from './kitchenNamesPt'
import { dunaProduct, publishedCorrectionProducts, referenceOnlyIds, selectedCatalogueProduct } from './productCatalog'
import { normalizeProduct } from './productTaxonomy'
import { getLocalColourProduct } from '../colour-preview/targets'
import sicilyCornerImg from '../assets/images/sicily-corner.jpg'
import sicilyCentreImg from '../assets/images/sicily-centre.jpg'
import sicilyOttomanImg from '../assets/images/sicily-ottoman.jpg'

const sicilySet = {
  id: 'sicily-modular-set',
  name: 'Sicily Modular Set',
  collection: 'Sicily',
  collectionSlug: 'sicily',
  category: 'lounge',
  tag: 'Popular',
  tagline: 'A contemporary modular outdoor sofa with generous proportions and flexible configurations.',
  images: [sicilyCornerImg, sicilyCentreImg, sicilyOttomanImg],
  specs: [
    { label: 'Type', value: 'Modular Sofa Set' },
    { label: 'Frame', value: 'Premium Aluminium' },
    { label: 'Coating', value: 'Interpon Powder Coated' },
    { label: 'Upholstery', value: 'Sunbrella Acrylic Fabric' },
    { label: 'Cushion Fill', value: 'Quick-dry Foam Core' },
    { label: 'Use', value: 'Outdoor Lounge' },
  ],
  dims: [
    { piece: 'Corner Module', w: '85', d: '85', h: '68', sh: '42' },
    { piece: 'Centre Module', w: '75', d: '85', h: '68', sh: '42' },
    { piece: 'Ottoman', w: '75', d: '75', h: '42', sh: '-' },
  ],
  materials: ['Sunbrella fabric', 'Interpon powder coated aluminium', 'Quick-dry foam cushions', 'Weather resistant outdoor construction'],
}

// An old link to a product we no longer offer still opens its page, without the buttons to ask for it.
export const isWithdrawn = id => discontinuedCatalogueProductIds.has(id) || referenceOnlyIds.has(id)

/** Where the links to the pieces of a retired collection go now. */
export function retiredCollectionPath(id) {
  if (retiredBaliProductIds.has(id)) return '/products?cat=lounge&collection=bali'
  if (retiredFloridaProductIds.has(id)) return '/products?cat=dining&collection=florida'
  if (retiredBerlinProductIds.has(id)) return '/products?cat=lounge&collection=berlin'
  return null
}

const curatedProduct = id => originalById.get(id) || baliProductById.get(id) || floridaProductById.get(id) || berlinProductById.get(id)

function catalogueSheet(record, withdrawn) {
  const product = withDisplayOverride(normalizeProduct(record))
  return {
    ...product,
    collection: product.collectionName,
    collectionSlug: product.collection,
    tagline: product.tagline || product.desc,
    specs: [
      ...product.specs,
      { label: 'Category', value: product.categoryLabel },
      { label: 'Collection', value: product.collectionName },
      product.supplier && !withdrawn ? { label: 'Supplier', value: product.supplier } : null,
      record.sku ? { label: 'SKU', value: record.sku } : null,
      withdrawn ? null : { label: 'Availability', value: 'Through the showroom team' },
    ].filter(Boolean),
    dims: product.dimensions,
  }
}

// The sheet of the product: its text, specifications and measurements.
function productSheet(id) {
  if (id === sicilySet.id) return sicilySet
  const record = selectedCatalogueProduct(id) || demoProducts.find(product => product.id === id)
  if (record?.category === 'kitchen') return kitchenDetails[id] && { ...kitchenDetails[id], ptName: ptKitchenNames[id] }
  if (record?.category === 'shade') return glatzDetails[id]
  return record && catalogueSheet(record, isWithdrawn(id))
}

/** Everything the page of a product starts from, or undefined when there is no such product. */
export function pageProduct(id) {
  const curated = curatedProduct(id)
  const correction = curated || publishedCorrectionProducts.find(item => item.id === id)
  const sheet = productSheet(id)
  if (!correction) return sheet || getLocalColourProduct(id) || (id === dunaProduct.id ? dunaProduct : undefined)
  return {
    ...sheet,
    ...(curated || cataloguePhotos.get(id)),
    ptName: correction.ptName,
    id: correction.id,
    name: correction.name,
    category: correction.category,
    collection: correction.collectionName || correction.collection,
    images: correction.images,
    image: correction.img,
    standalone: correction.standalone,
    publishedCorrection: !correction.originalPhotos,
  }
}
