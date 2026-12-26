import { withQuery } from '../utils/withQuery'

// Preserve old bookmarks, including the pictured finish when a product was merged.
export const catalogueAliases = new Map([
  ['local-product-c2e35caa3462', { id: 'local-product-3bc4a92b4f03' }],
  ['local-product-762049aaaf37', { id: 'local-product-7bd1a805d19d' }],
  ['antigua-white-frame-sofa', { id: 'antigua-three-seater', query: 'fabric=10040' }],
  // Withdrawn Antigua listings: the Antigua Sofa Set (antigua-sofa-pair) replaces them.
  ['antigua-lounge', { id: 'antigua-sofa-pair' }],
  ['antigua-lisbon', { id: 'antigua-sofa-pair' }],
  ['local-product-5ddee67aa08e', { id: 'local-product-e1b6a6b0bc6b', query: 'finish=right' }],
  ['bali-double-sun-lounger', { id: 'bali', query: 'finish=double' }],
  ['local-product-7794651d9fa7', { id: 'local-product-0b480251a4ef' }],
  ['local-product-cca8c97d28dc', { id: 'local-product-0b480251a4ef' }],
  ['local-product-2b4c98b554df', { id: 'local-product-0b480251a4ef' }],
  // Withdrawn chair, without a direct replacement.
  ['local-product-0de81c3d00cb', { path: '/products?cat=dining&type=chair' }],
])

// The table and the chair of four sets were parts of their page. Each has a page of its own now.
// With the choices of the old address that the new page has too.
const setParts = new Map([
  // Both were photographed in beige. The choice is part of what a saved piece is, so it is written down.
  ['local-product-951bb7c63b93', { table: ['bella-dining-table', { query: 'finish=beige-beige', keeps: ['finish'] }], chair: ['bella-dining-armchair', { query: 'finish=beige-beige', keeps: ['finish'] }] }],
  ['local-product-7bd1a805d19d', { table: ['laguna-dining-table', { keeps: ['top', 'frame'] }], chair: ['reno-dining-chair'] }],
  // The chair of the round set is the Lisbon armchair in one of its finishes.
  ['local-product-26644af809e8', { table: ['round-dining-table'], chair: ['lisbon-dining-armchair', { query: 'finish=old-grey-grey-grey' }] }],
  // The bar chair comes in one fabric. Saved in another, it is asked for in that one.
  ['local-product-c014dbcbcb5b', { table: ['local-product-3bc4a92b4f03'], chair: ['reno-bar-chair', { keeps: ['fabric'], fabric: '3756' }] }],
])

function partRedirect(id, search) {
  const asked = new URLSearchParams(search)
  const part = asked.get('part')
  if (part !== 'table' && part !== 'chair') return null
  const [piece, { keeps = [], query, fabric } = {}] = setParts.get(id)?.[part] || []
  if (!piece) return null
  const params = new URLSearchParams(query)
  for (const key of keeps) if (asked.has(key)) params.set(key, key === 'fabric' ? fabric : asked.get(key))
  return withQuery('/product/' + piece, params)
}

export function catalogueRedirect(id, search) {
  const piece = partRedirect(id, search)
  if (piece) return piece
  const alias = catalogueAliases.get(id)
  if (!alias) return null
  if (alias.path) return alias.path
  const params = new URLSearchParams(alias.query)
  for (const [key, value] of new URLSearchParams(search)) params.set(key, value)
  return partRedirect(alias.id, params) || withQuery('/product/' + alias.id, params)
}
