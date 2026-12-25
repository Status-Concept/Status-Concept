import { isDiningSet } from '../data/diningPieces'
import { getProductFacets } from '../data/productTaxonomy'
import { aluminium, tableModels } from '../data/tableFinishes'
import { CATEGORY_TITLES } from './siteMetadata'

// What visitors call each kind of piece. The search turns Portuguese words into these.
const TYPES = {
  sofa: 'sofa', modular: 'modular', armchair: 'armchair', chair: 'chair', pouf: 'ottoman',
  table: 'table', 'coffee-table': 'coffeetable', 'side-table': 'sidetable', 'bar-table': 'bar table', 'bar-stool': 'bar chair stool',
  'dining-set': 'diningset set table chair', 'sun-lounger': 'sun lounger chaise', 'day-bed': 'daybed chaise', parasol: 'parasol',
  bbq: 'barbecue', fridge: 'fridge', sink: 'sink', storage: 'storage worktop', corner: 'corner module', accessories: 'accessory',
}
const MATERIALS = {
  rope: 'rope', upholstered: 'fabric upholstered', aluminium: 'aluminium', teak: 'teak wood', ceramic: 'ceramic', granite: 'granite',
  'stainless-steel': 'stainless steel', 'black-stainless-steel': 'black stainless steel',
}
const CATEGORIES = {
  lounge: 'lounge outdoor furniture', dining: 'dining outdoor furniture', tables: 'table outdoor furniture',
  sunlounger: 'lounger pool outdoor furniture', shade: 'shade outdoor solution', kitchen: 'kitchen outdoor',
}

// The words of a product that its name and text may not say.
export function searchWords(product) {
  const { category, productType, materialFamilies } = getProductFacets(product)
  const table = tableModels.get(product.id)
  return [
    CATEGORIES[category], ...productType.map(type => TYPES[type]), isDiningSet(product) && TYPES['dining-set'],
    /\bbar\b.*\bchairs\b/i.test(product.name) && TYPES['bar-stool'],
    ...materialFamilies.map(material => MATERIALS[material]), product.fabricMaker,
    ...(table ? [...aluminium.flatMap(({ code, name, pt }) => [code, name, pt]), ...(table.sizes || []).map(({ sku }) => sku)] : []),
  ].filter(Boolean).join(' ')
}

// Names the menus used before, still typed by visitors who know the site.
const EARLIER_NAMES = {
  sunlounger: ['Sun Loungers & Day Beds', 'Espreguiçadeiras e daybeds'], kitchen: ['Cozinhas exteriores'], tables: ['Mesas de centro e apoio'],
}

// The names of its category on the menus, for whoever types one of them whole.
export const categoryNames = product => {
  const { category } = getProductFacets(product)
  return [...(CATEGORY_TITLES[category] || []), ...(EARLIER_NAMES[category] || [])]
}
