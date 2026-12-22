import { expect, it } from 'vitest'
import { PRODUCT_MENU } from './productMenu'
import { publicSearchProducts } from './productCatalog'
import { separateDining } from './diningPieces'
import { isSoldAsSet, refineProductResults } from '../pages/status-concept-products'

// These answer with a "contact the showroom" message on purpose.
const showroomOnly = new Set(['/products?cat=kitchen&mode=built-in', '/products?cat=decor', '/products?cat=statues'])

function count(to) {
  const query = new URL(to, 'http://localhost').searchParams
  const category = query.get('cat')
  const type = query.get('type') || ''
  const pool = category !== 'dining' ? publicSearchProducts
    : type === 'sets' ? publicSearchProducts.filter(isSoldAsSet) : separateDining(publicSearchProducts)
  return refineProductResults(pool, {
    category, collection: '', subcategory: query.get('subcat') || '',
    type: type === 'sets' ? '' : type, builtIn: query.get('mode') === 'built-in',
  }).length
}

const links = PRODUCT_MENU.flatMap(category => [category.to, ...category.items.map(item => item.to)])
  .filter(to => to.startsWith('/products?') && !showroomOnly.has(to))

it.each(links)('menu link returns products: %s', (to) => {
  expect(count(to)).toBeGreaterThan(0)
})
