import { expect, it } from 'vitest'
import { publicSearchProducts } from './productCatalog'
import { pageProduct } from './productPages'

it('sends nobody the photographs taken in the showroom or on the black rug', () => {
  for (const id of ['corsica', 'lisbon-dining-table-lisbon-armchair', 'luanda-2']) {
    const page = JSON.stringify([publicSearchProducts.find(product => product.id === id), pageProduct(id)])
    expect(page).toContain(`"${id}"`)
    expect(page).not.toMatch(/catalog\/(corsica|lisbon-dining-table-lisbon-armchair|luanda-2)\/01/)
  }
})

it('fills the gallery with photographs of the piece alone', () => {
  expect(pageProduct('lisbon-dining-table-lisbon-armchair').images).toEqual(['/product-images/catalogue-white/D10-v2.webp'])
  expect(pageProduct('corsica').images.join()).not.toMatch(/0[67]\.webp/)
})
