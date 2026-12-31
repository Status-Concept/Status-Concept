import { publicSearchProducts } from '../data/productCatalog'
import { formatFacetLabel, getProductFacets } from '../data/productTaxonomy'
import { portuguese } from './portuguese'
import { SICILY_MODULES, isSet } from './productList'

const CORNER = /\bcorner\b|\bsectional\b|\bl[- ]shaped\b/i

const isStandaloneDiningTable = (product, facets) => facets.category === 'dining'
  && facets.productType.includes('table')
  && !/\b(bar|coffee|side|detail|chairs?|armchairs?|armchiars?)\b/i.test(product.name)

// What somebody looking at this piece compares it with: a set with sets, an armchair with a footstool with others,
// a bar chair with what stands at a bar.
function kindOf(product, { category, productType }) {
  if (category === 'dining' && (/\bbar\b/i.test(product.name) || productType.some(type => type.startsWith('bar-')))) return 'bar'
  if (productType.join() === 'armchair,pouf') return 'armchair with footstool'
  if (isSet(product)) return productType.includes('modular') ? 'corner set' : 'set'
  return productType.find(type => type !== 'sofa') || 'sofa'
}

const isArmchair = kind => kind.startsWith('armchair')

// Chairs of any family go with a dining table. Sets and bar chairs do not.
const isStandaloneDiningChair = ({ category, productType }) => category === 'dining'
  && productType.length > 0 && productType.every(type => ['chair', 'armchair'].includes(type))

/** The other pieces worth seeing after this one, the closest first. */
export function relatedProducts(product, selectedPart) {
  // The other modules, and then the sofa made of them.
  if (product.id === 'sicily-modular-set') return [...SICILY_MODULES.filter(piece => piece.part !== selectedPart), ...publicSearchProducts.filter(({ id }) => id === 'sicily-chaise')]
  const current = getProductFacets(product)
  const isDiningTable = isStandaloneDiningTable(product, current)
  const isDiningChair = isStandaloneDiningChair(current)
  // A kitchen is put together from different modules of one range.
  const isKitchen = current.category === 'kitchen'
  const sameFamily = facets => Boolean(current.collection) && facets.collection === current.collection
  const sameType = facets => facets.productType.some(type => current.productType.includes(type))
  const kind = kindOf(product, current)
  const score = (item, facets) => (sameFamily(facets) ? 20 : 0)
    + (sameType(facets) !== isKitchen ? 6 : 0)
    + (isKitchen ? 0 : kindOf(item, facets) === kind ? 8 : isArmchair(kindOf(item, facets)) && isArmchair(kind) ? 3 : 0)
    // A dining table and its own chairs, before the lounge set of the same name.
    + (sameFamily(facets) && ((isDiningTable && isStandaloneDiningChair(facets)) || (isDiningChair && isStandaloneDiningTable(item, facets))) ? 14 : 0)
    + facets.materialFamilies.filter(material => current.materialFamilies.includes(material)).length
  // Pieces as close as each other follow the catalogue from this one on, so that the first ones are not on every page.
  const start = publicSearchProducts.findIndex(item => item.id === product.id) + 1
  return [...publicSearchProducts.slice(start), ...publicSearchProducts.slice(0, start)]
    .filter(item => item.id !== product.id && !/\bdetail\b/i.test(item.name))
    .map(item => ({ item, facets: getProductFacets(item) }))
    .filter(({ item, facets }) => (facets.category === current.category || sameFamily(facets))
      && (!isDiningTable || isStandaloneDiningTable(item, facets) || isStandaloneDiningChair(facets) || sameFamily(facets)))
    .map(({ item, facets }) => ({ item, points: score(item, facets) }))
    .sort((a, b) => b.points - a.points)
    .map(({ item }) => item)
}

export function matchesFeature(item, feature) {
  const facets = getProductFacets(item)
  if (feature === 'corner') return CORNER.test(`${item.name} ${item.tagline || ''} ${item.desc || ''}`)
  if (feature.startsWith('type:')) return facets.productType.includes(feature.slice(5))
  return facets.materialFamilies.includes(feature.slice('material:'.length))
}

/** The features of this product that at least one of the related pieces shares. */
export function relatedFeatures(product, related, pt) {
  const { category, productType, materialFamilies } = getProductFacets(product)
  const label = value => (pt && portuguese().filterLabelsPt[value]) || formatFacetLabel(value)
  const typeLabel = type => (type === 'modular' && category === 'lounge' ? (pt ? 'Sofás modulares' : 'Modular sofas') : label(type))
  const text = [product.name, product.tagline, product.desc, ...(product.specs || []).map(spec => `${spec.label} ${spec.value}`)].join(' ')
  return [
    ...(category === 'lounge' && CORNER.test(text) ? [{ key: 'corner', label: pt ? 'Sofás de canto' : 'Corner sofas' }] : []),
    ...productType.map(type => ({ key: `type:${type}`, label: typeLabel(type) })),
    ...materialFamilies.map(material => ({ key: `material:${material}`, label: (pt ? 'Material: ' : '') + label(material) })),
  ].filter(({ key }) => related.some(item => matchesFeature(item, key)))
}
