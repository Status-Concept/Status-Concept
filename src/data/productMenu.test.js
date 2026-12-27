import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { productSrcSet } from '../utils/imageVariants'
import { PRODUCT_MENU } from './productMenu'
import { publicSearchProducts } from './productCatalog'
import { refineProductResults } from '../utils/productList'

function count(to) {
  const query = new URL(to, 'http://localhost').searchParams
  const category = query.get('cat')
  const type = query.get('type') || ''
  return refineProductResults(publicSearchProducts, {
    category, collection: '', subcategory: query.get('subcat') || '', type, builtIn: query.get('mode') === 'built-in',
  }).length
}

const links = PRODUCT_MENU.flatMap(category => [category.to, ...category.items.map(item => item.to)])
  .filter(to => to.startsWith('/products?'))

it.each(links)('menu link returns products: %s', (to) => {
  expect(count(to)).toBeGreaterThan(0)
})

it('has local photographs at every advertised width for all product types', () => {
  for (const { items } of PRODUCT_MENU) for (const { image, ptName } of items) {
    expect(ptName).toBeTruthy()
    for (const candidate of productSrcSet(image).split(', ')) {
      const file = 'public' + candidate.split(' ')[0]
      expect(existsSync(file), file).toBe(true)
    }
  }
})
