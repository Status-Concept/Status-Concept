// Preserve old bookmarks, including the pictured finish when a product was merged.
export const catalogueAliases = new Map([
  ['local-product-c2e35caa3462', { id: 'local-product-3bc4a92b4f03' }],
  ['local-product-762049aaaf37', { id: 'local-product-7bd1a805d19d' }],
  ['local-product-1bf503a491a7', { id: 'local-product-6dd2e58eb56e', query: 'finish=charcoal' }],
  ['local-product-6a8edd6b2635', { id: 'local-product-6dd2e58eb56e', query: 'finish=permateak' }],
  ['antigua-white-frame-sofa', { id: 'antigua-sofa-pair', query: 'fabric=10040' }],
  // Withdrawn Antigua listings: the Antigua Sofa Set (antigua-sofa-pair) replaces them.
  ['antigua-lounge', { id: 'antigua-sofa-pair' }],
  ['antigua-three-seater', { id: 'antigua-sofa-pair' }],
  ['antigua-lisbon', { id: 'antigua-sofa-pair' }],
  ['local-product-5ddee67aa08e', { id: 'local-product-e1b6a6b0bc6b', query: 'finish=right' }],
  ['local-product-7794651d9fa7', { id: 'local-product-0b480251a4ef' }],
  ['local-product-cca8c97d28dc', { id: 'local-product-0b480251a4ef' }],
  ['local-product-2b4c98b554df', { id: 'local-product-0b480251a4ef' }],
])

export function catalogueRedirect(id, search) {
  const alias = catalogueAliases.get(id)
  if (!alias) return null
  const params = new URLSearchParams(alias.query)
  for (const [key, value] of new URLSearchParams(search)) params.set(key, value)
  return '/product/' + alias.id + (params.size ? '?' + params : '')
}
