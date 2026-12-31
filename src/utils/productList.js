import { isIllustration } from '../data/illustratedPhotos'
import sicilyCornerImg from '../assets/images/sicily-corner.jpg'
import sicilyCentreImg from '../assets/images/sicily-centre.jpg'
import sicilyOttomanImg from '../assets/images/sicily-ottoman.jpg'
import { collectionCovers, collectionScenes } from '../data/collectionCovers'

import { brandsOf } from '../data/furnitureBrands'
import { noImageProducts } from '../data/productImageStatus'
import { SHADE_FAMILIES } from '../data/shadeFamilies'
import { PRODUCT_CATEGORIES, getProductFacets } from '../data/productTaxonomy'
import { sicilyPartNames } from '../data/sicilyModules'
import { listScene } from '../data/terraceScenes'
import { productCollectionLabel } from './productLabels'
import { slug } from './productLinks'
import { productThumbnail } from './productThumbnail'

// Which products a list shows, in which order, and what each card says and pictures.

// In these lists a collection of two pieces or more is one card. Dining, the sun loungers and the daybeds are always all in sight.
export const JOINED_CATEGORIES = new Set(['lounge', 'tables'])
const familyOf = product => slug(product.collectionName || product.collection || '')
const inFamily = (product, key) => familyOf(product) === key || familyOf(product).startsWith(`${key}-`)
  || (Object.hasOwn(SHADE_FAMILIES, key) && SHADE_FAMILIES[key].includes(product.id))

export const SUBCATEGORIES = {
  lounge: [
    { key: 'upholstered', label: 'Upholstered' },
    { key: 'rope', label: 'Rope' },
    { key: 'aluminium', label: 'Aluminium' },
    { key: 'teak', label: 'Teak' },
  ],
  dining: [
    { key: 'upholstered', label: 'Upholstered' },
    { key: 'rope', label: 'Rope' },
    { key: 'aluminium', label: 'Aluminium' },
    { key: 'teak', label: 'Teak' },
    { key: 'ceramic', label: 'Ceramic' },
  ],
  shade: [
    { key: 'pergolas', label: 'Pergolas' },
    { key: 'parasols', label: 'Parasols' },
    { key: 'awnings', label: 'Awnings' },
  ],
  kitchen: PRODUCT_CATEGORIES.find(({ key }) => key === 'kitchen').types.map(({ value, label }) => ({ key: value, label })),
}
// Types as old links and the menus of other sites write them.
const TYPE_ALIASES = { bar: 'bar-stool', coffee: 'coffee-table', side: 'side-table', daybed: 'day-bed', bed: 'day-bed', lounger: 'sun-lounger', corner: 'modular' }
// The type comes from the address: an object also answers to names such as "constructor".
export const typeNamed = type => (Object.hasOwn(TYPE_ALIASES, type) ? TYPE_ALIASES[type] : type)
const KNOWN_TYPES = new Set(['sofa', 'modular', 'armchair', 'pouf', 'chair', 'table', 'bar-stool', 'bar-table', 'coffee-table', 'side-table', 'sun-lounger', 'day-bed'])

const SHADE_TYPES = { pergolas: 'pergola', parasols: 'parasol', awnings: 'awning' }

export const matchesSubcategory = (product, key) => {
  const facets = getProductFacets(product)
  if (facets.category === 'kitchen') return facets.productType.includes(key)
  if (facets.category === 'shade') return facets.productType.includes(SHADE_TYPES[key] || key)
  return facets.materialFamilies.includes(key)
}


// What a card calls a set: several pieces of furniture that share one photograph, as the name of the product says.
// Kitchen names say "with" of the worktop, and those are single modules.
export const isSet = product => !product.part
  && !['kitchen', 'shade'].includes(getProductFacets(product).category) && /\b(?:set|with)\b|&/i.test(product.name)

// The set shows all its modules on the card, then each module by itself.
export const SICILY_MODULES = [
  { id: 'sicily-corner-module', part: 'corner', img: sicilyCornerImg, productType: ['modular', 'corner'] },
  { id: 'sicily-centre-module', part: 'centre', img: sicilyCentreImg, productType: ['modular', 'centre'] },
  { id: 'sicily-ottoman', part: 'ottoman', img: sicilyOttomanImg, productType: ['ottoman', 'pouf'] },
].map(piece => ({
  ...piece,
  setId: 'sicily-modular-set',
  name: sicilyPartNames[piece.part][0],
  ptName: sicilyPartNames[piece.part][1],
  collection: 'Sicily',
  collectionName: 'Sicily',
  category: 'lounge',
  categoryLabel: 'Lounge',
  fit: 'contain',
  route: `/product/sicily-modular-set?part=${piece.part}`,
}))

export const expandProductCollection = (products, collection) => (collection !== 'sicily' ? products
  : products.flatMap(product => (product.id !== 'sicily-modular-set' ? [product] : SICILY_MODULES.map(piece => ({
    ...piece,
    subcategories: product.subcategories,
    materialFamilies: getProductFacets(product).materialFamilies,
  })))))

export const refineProductResults = (products, { category, collection, subcategory, type, brand, builtIn = false }) => {
  if (category === 'kitchen' && builtIn) return []
  const canonicalType = typeNamed(type)
  const inCategory = product => !category || getProductFacets(product).category === category
  const inCollection = product => !collection || (product.category === 'kitchen' ? product.collection === collection : inFamily(product, collection))
  const ofType = product => !type || getProductFacets(product).productType.includes(canonicalType)
    || (type === 'sofa' && getProductFacets(product).productType.includes('modular'))
    || (!KNOWN_TYPES.has(canonicalType) && `${product.name} ${product.collectionName || ''}`.toLowerCase().includes(type.replace(/-/g, ' ')))
  const candidates = category === 'lounge' && type === 'pouf' && !collection
    ? expandProductCollection(products, 'sicily')
    : products
  return candidates.filter(product => inCategory(product) && inCollection(product)
    && (!subcategory || matchesSubcategory(product, subcategory)) && ofType(product)
    && (!brand || brandsOf(product).some(name => name.toLowerCase() === brand)))
}

// Kitchen and shade products keep their supplied catalogue imagery. Their main
// shots are intentionally contextual, so the white-background classifier should
// not replace them with a showroom placeholder.
export const productHasImage = product => product.curatedImages || product.publishedCorrection || product.category === 'kitchen' || product.category === 'shade' || !noImageProducts.has(product.id)

export const isSicilySetCard = product => product.id === 'sicily-modular-set' && !product.part

// The same product in a setting, shown when the pointer is on its white card.
// Kitchens keep the white photo: the setting is only shown on the product page.
// A parasol without an illustration shows the maker's own outdoor photograph.
// The Sicily set shows all its modules on the card, then one module by itself.
// A table or a chair photographed with its set shows the set, unless both would show the same picture side by side.
export const ambientPhoto = product => (product.category === 'kitchen' ? undefined
  : isSicilySetCard(product) ? '/product-images/studio/base-sicily.webp'
  : listScene(product.id) || product.settingImage || (product.id?.startsWith('glatz-') ? product.images?.[0] : undefined))

const CATEGORY_LABELS = {
  lounge: 'Lounge',
  dining: 'Dining',
  tables: 'Coffee & side tables',
  sunlounger: 'Sun loungers',
  shade: 'Shade',
  kitchen: 'Outdoor kitchens',
  decor: 'Decor',
  statues: 'Statues',
}

export const productBrandLabel = product => product.supplier?.trim()
  || (product.category === 'kitchen' ? productCollectionLabel(product) || CATEGORY_LABELS[product.category] : CATEGORY_LABELS[product.category] || product.categoryLabel || 'Outdoor living')

export const titleOf = (product, pt) => (pt && product.ptName) || product.name
/** The card shows a picture made with AI, not a photograph. */
export const isIllustrated = product => isIllustration(productThumbnail(product))

// In a list with tabs, the pieces of each tab stand together.
const TYPE_ORDER = { dining: ['chair', 'table', 'bar-stool', 'bar-table'], sunlounger: ['sun-lounger', 'day-bed'] }

/** The order of the list: by name, from the narrowest kitchen module, or as the catalogue features them. */
export function sortProducts(products, { by, hasSearch, category, pt }) {
  const typeOrder = product => TYPE_ORDER[category]?.indexOf(getProductFacets(product).productType[0]) ?? 0
  return [...products].sort((a, b) => {
    // Products without a clean white-bg image always sink to the bottom.
    const missing = (productHasImage(a) ? 0 : 1) - (productHasImage(b) ? 0 : 1)
    if (missing) return missing
    const names = () => titleOf(a, pt).localeCompare(titleOf(b, pt), pt ? 'pt' : 'en', { numeric: true })
    if (by === 'name') return names()
    // Those without a width go last.
    if (by === 'width') return (a.width || Infinity) - (b.width || Infinity) || names()
    if (hasSearch) return 0
    return typeOrder(a) - typeOrder(b) || (b.tag ? 1 : 0) - (a.tag ? 1 : 0)
  })
}


/**
 * All the pieces of a collection, whatever their category. With one given, its pieces come first, and a
 * collection without any there has none to show.
 */
export function collectionPieces(products, key, category) {
  const pieces = expandProductCollection(products, key).filter(product => product.category !== 'kitchen' && inFamily(product, key))
  if (!category) return pieces
  const here = pieces.filter(product => getProductFacets(product).category === category)
  return here.length ? [...here, ...pieces.filter(product => !here.includes(product))] : []
}

/** The collections of a category, each with its name, picture, all its pieces and how many of them the category has. */
export function collectionGroups(products, category) {
  if (!category || category === 'kitchen') return []
  const nameOf = product => product.collectionName || product.collection
  const firstWord = name => name.trim().split(/\s+/)[0]
  const members = products.filter(product => getProductFacets(product).category === category && nameOf(product))
  const names = [...new Set(members.map(nameOf))]
  const shared = new Set(names.map(firstWord).filter((word, index, words) => words.indexOf(word) !== index))
  const groups = new Map(members.map(product => {
    const name = shared.has(firstWord(nameOf(product))) ? firstWord(nameOf(product)) : nameOf(product)
    const key = slug(name)
    return [key, { key, name, productId: product.standalone ? product.id : null, image: collectionCovers.get(key) || productThumbnail(product) }]
  }))
  return [...groups.values()].map(group => {
    const ofCategory = members.filter(product => inFamily(product, group.key))
    const here = ofCategory.length
    return {
      ...group, here, pieces: collectionPieces(products, group.key, category),
      // Only a collection of one piece is that piece.
      productId: here > 1 ? null : group.productId,
      // Among the tables a collection shows its table, not its sofas.
      image: category === 'tables' ? productThumbnail(ofCategory[0]) : group.image,
      ambient: (category === 'lounge' && collectionScenes.get(group.key)) || ambientPhoto(ofCategory[0]),
    }
  })
}

/**
 * The list of a category, where a collection with two pieces or more there is one entry, with its `pieces`.
 * The collections come first, or by name among the products.
 */
export function joinCollections(products, category, groups, { by, pt }) {
  const joined = JOINED_CATEGORIES.has(category) ? groups.filter(group => group.here > 1) : []
  const list = [...joined, ...products.filter(product => !joined.some(({ key }) => inFamily(product, key)))]
  if (by !== 'name' || !joined.length) return list
  const nameOf = entry => (entry.pieces ? entry.name : titleOf(entry, pt))
  const last = entry => (entry.pieces || productHasImage(entry) ? 0 : 1)
  return list.sort((a, b) => last(a) - last(b) || nameOf(a).localeCompare(nameOf(b), pt ? 'pt' : 'en', { numeric: true }))
}
