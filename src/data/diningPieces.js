import { roundSetChair } from './catalogueAliases'
import { tableChoice } from './tableFinishes'

// A component is a view of a set, not a new SKU. Keep the parent route and
// original photos for context, and never infer pricing or availability.
const sets = new Map([
  ['local-product-951bb7c63b93', ['bella', 'Bella', 'Bella', 'Bella', 'Bella']],
  ['local-product-7bd1a805d19d', ['laguna', 'Laguna', 'Laguna', 'Reno', 'Reno']],
  ['local-product-26644af809e8', ['round', 'Round', 'redonda', 'Lisbon · Old Grey', 'Lisbon · Old Grey']],
  ['local-product-694810e0af53', ['oporto-white', 'Oporto · White', 'Oporto · Branco', 'Oporto · White', 'Oporto · Branco', true]],
  ['local-product-4a1b5ebc7ca3', ['oporto-charcoal', 'Oporto · Charcoal', 'Oporto · Antracite', 'Oporto · Charcoal', 'Oporto · Antracite', true]],
  ['local-product-c014dbcbcb5b', ['reno', 'Reno', 'Reno', 'Reno', 'Reno', true]],
])

// Match the finish in the set. Use the actual photograph wherever possible.
const originals = {
  'oporto-white-chair': 'oporto-white-1',
  'oporto-charcoal-chair': 'oporto-charcoal-permateak',
  'oporto-charcoal-table': 'oporto-bar-charcoal-teak',
  'round-chair': 'lisbon-old-grey',
  'reno-table': 'reno-bar-table-1',
}
const revisedIllustrations = { 'oporto-white-table': '-v2', 'round-table': '-v2', 'reno-chair': '-v3', 'laguna-chair': '-v3', 'bella-chair': '-v2', 'bella-table': '-v2' }

// Only what the text of the set says of each piece, or the finishes its page offers.
const materials = {
  'bella-table': ['ceramic'], 'bella-chair': ['upholstered'], 'round-table': ['ceramic'], 'laguna-table': ['aluminium', 'ceramic'],
}

export function diningPieces(id) {
  if (!sets.has(id)) return []
  const [key, table, mesa, chair, cadeira, bar] = sets.get(id)
  return ['table', 'chair'].map(part => {
    const asset = key + '-' + part
    const photo = originals[asset]
    const isTable = part === 'table'
    const type = bar ? (isTable ? 'bar-table' : 'bar-stool') : part
    // The dining chairs all have armrests: "Lisbon Dining Armchair · Old Grey".
    const armchair = (before, after) => chair.replace(/^\S+/, model => before + model + after)
    const name = isTable ? table + (bar ? ' Bar Table' : ' Dining Table') : bar ? chair + ' Bar Chair' : armchair('', ' Dining Armchair')
    const ptName = isTable ? (bar ? 'Mesa alta ' : 'Mesa de jantar ') + mesa : bar ? 'Cadeira alta ' + cadeira : armchair('Cadeira de jantar ', ' com braços')
    // A table with a choice of finishes shows the one its page opens on.
    const preview = tableChoice(id, new URLSearchParams({ part }))?.image
    return {
      id: id + '-' + part, parentId: id, part, category: 'dining', productType: [type], name, ptName,
      img: isTable && preview ? preview : photo ? '/product-images/catalogue-photos/' + photo + '.webp'
        : '/photography/dining/' + asset + (revisedIllustrations[asset] || '') + '.webp',
      curatedImages: true, originalPhotos: Boolean(photo),
      ...(materials[asset] && { materialFamilies: materials[asset] }),
      // The table and the chairs of a set can be of different families.
      family: isTable ? undefined : chair.split(' ')[0],
      route: part === 'chair' && key === 'round' ? roundSetChair : '/product/' + id + '?part=' + part,
    }
  })
}

export function separateDining(products) {
  const ids = new Set(products.map(product => product.id))
  return products.flatMap(product => {
    const parts = diningPieces(product.id)
    if (!parts.length) return product
    // These already have their own photographed catalogue entries.
    return parts.filter(({part}) => {
      if (product.id === 'local-product-c014dbcbcb5b' && part === 'table') return !ids.has('local-product-3bc4a92b4f03')
      if (product.id === 'local-product-694810e0af53' && part === 'chair') return !ids.has('local-product-6dd2e58eb56e')
      if (product.id === 'local-product-26644af809e8' && part === 'chair') return !ids.has('lisbon-dining-armchair')
      return true
    }).map(piece => ({ ...piece, collectionName: piece.family || product.collectionName || product.collection }))
  })
}

// Photographs of the set that show nothing of its chair.
const tableOnly = new Set(['/product-images/catalogue-photos/reno-bar-set-3-v2.webp'])
export const photosOfPiece = (piece, photos) => piece.part === 'chair' ? photos.filter(photo => !tableOnly.has(photo)) : photos

export const isDiningSet = product => sets.has(product.id)
