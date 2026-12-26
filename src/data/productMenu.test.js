import { expect, it } from 'vitest'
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
