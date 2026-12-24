import { baliProductById, retiredBaliProductIds } from './baliCollection'
import { berlinProductById, retiredBerlinProductIds } from './berlinCollection'
import { cataloguePhotos } from './cataloguePhotos'
import { originalById } from './collectionOriginals'
import { demoProducts } from './demoProducts'
import { withDisplayOverride } from './displayOverrides'
import { floridaProductById, retiredFloridaProductIds } from './floridaCollection'
import { furnitureSizes } from './furnitureSizes'
import { glatzDetails } from './glatzDetails'
import { kitchenDetails } from './kitchenDetails'
import { ptKitchenNames } from './kitchenNamesPt'
import { dunaProduct, isWithdrawn, publishedCorrectionProducts, selectedCatalogueProduct } from './productCatalog.source'
import { normalizeSource } from './productTaxonomy'
import { getLocalColourProduct } from '../colour-preview/targets'
import { catalogueName } from '../utils/catalogueName'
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
  // From the measured drawings of the three modules. The height is the one of the back, without the cushions.
  dims: [
    { piece: 'Corner Module', w: '110 cm', d: '110 cm', h: '62 cm', sh: '41 cm' },
    { piece: 'Centre Module', w: '105 cm', d: '110 cm', h: '62 cm', sh: '41 cm' },
    { piece: 'Ottoman', w: '110 cm', d: '110 cm', h: '41 cm', sh: '-' },
  ],
  materials: ['Sunbrella fabric', 'Interpon powder coated aluminium', 'Quick-dry foam cushions', 'Weather resistant outdoor construction'],
}

/** Where the links to the pieces of a retired collection go now. */
export const retiredCollections = [
  [retiredBaliProductIds, '/products?cat=lounge&collection=bali'],
  [retiredFloridaProductIds, '/products?cat=dining&collection=florida'],
  [retiredBerlinProductIds, '/products?cat=lounge&collection=berlin'],
]

const curatedProduct = id => originalById.get(id) || baliProductById.get(id) || floridaProductById.get(id) || berlinProductById.get(id)

function catalogueSheet(record, withdrawn) {
  const product = withDisplayOverride(normalizeSource(record))
  return {
    ...product,
    name: catalogueName(product.name),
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

function sourceProduct(id) {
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

/** Everything the page of a product shows, or undefined when there is no such product. */
export const pageProduct = id => {
  const product = withDisplayOverride(sourceProduct(id))
  return product && Object.hasOwn(furnitureSizes, id) ? { ...product, dims: furnitureSizes[id] } : product
}
