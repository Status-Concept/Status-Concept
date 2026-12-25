import { withQuery } from '../utils/withQuery'

// Preserve old bookmarks, including the pictured finish when a product was merged.
export const catalogueAliases = new Map([
  ['local-product-c2e35caa3462', { id: 'local-product-3bc4a92b4f03' }],
  ['local-product-762049aaaf37', { id: 'local-product-7bd1a805d19d' }],
  ['antigua-white-frame-sofa', { id: 'antigua-sofa-pair', query: 'fabric=10040' }],
  // Withdrawn Antigua listings: the Antigua Sofa Set (antigua-sofa-pair) replaces them.
  ['antigua-lounge', { id: 'antigua-sofa-pair' }],
  ['antigua-three-seater', { id: 'antigua-sofa-pair' }],
  ['antigua-lisbon', { id: 'antigua-sofa-pair' }],
  ['local-product-5ddee67aa08e', { id: 'local-product-e1b6a6b0bc6b', query: 'finish=right' }],
  ['local-product-7794651d9fa7', { id: 'local-product-0b480251a4ef' }],
  ['local-product-cca8c97d28dc', { id: 'local-product-0b480251a4ef' }],
  ['local-product-2b4c98b554df', { id: 'local-product-0b480251a4ef' }],
  // Withdrawn chair, without a direct replacement.
  ['local-product-0de81c3d00cb', { path: '/products?cat=dining&type=chair' }],
])

// The chair of the round set is the Lisbon armchair in one of its finishes.
export const roundSetChair = '/product/lisbon-dining-armchair?finish=old-grey-grey-grey'

export function catalogueRedirect(id, search) {
  if (id === 'local-product-26644af809e8' && new URLSearchParams(search).get('part') === 'chair') return roundSetChair
  const alias = catalogueAliases.get(id)
  if (!alias) return null
  if (alias.path) return alias.path
  const params = new URLSearchParams(alias.query)
  for (const [key, value] of new URLSearchParams(search)) params.set(key, value)
  return withQuery('/product/' + alias.id, params)
}
