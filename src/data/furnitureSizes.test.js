import { expect, it } from 'vitest'
import { furnitureSizes } from './furnitureSizes'
import { publicSearchProducts } from './productCatalog'
import { ptSpecValues } from './productCopyPt'
import { pageProduct } from './productPages'
import { tableModels } from './tableFinishes'

const published = new Set(publicSearchProducts.map(product => product.id))

it.each(Object.entries(furnitureSizes))('shows the sizes of %s on its page, with a Portuguese name for every piece', (id, rows) => {
  expect(published.has(id)).toBe(true)
  expect(pageProduct(id).dims).toEqual(rows)
  expect(new Set(rows.map(row => row.piece)).size).toBe(rows.length)
  const sides = Object.keys(rows[0]).filter(side => side !== 'note')
  for (const { piece, note, ...sizes } of rows) {
    if (note) expect(ptSpecValues[note], note).toBeTruthy()
    expect(ptSpecValues[piece], piece).toBeTruthy()
    // One kind of table for each page: width and depth, or length and width.
    expect(['piece', ...Object.keys(sizes)]).toEqual(sides)
    // Only an ottoman has no seat height of its own.
    for (const [side, size] of Object.entries(sizes)) expect(size, piece).toMatch(side === 'sh' && piece === 'Ottoman' ? /^-$/ : /^[1-9]\d{1,2} cm$/)
  }
})

it('gives the Lisbon table the lengths it can be ordered in', () => {
  const lengths = tableModels.get('local-product-2c87b088d9e8').sizes.map(size => size.label)
  expect(furnitureSizes['local-product-2c87b088d9e8'].map(row => row.l)).toEqual(lengths)
})

it.each(['sicily-modular-set', 'sicily-chaise'])('keeps the sizes of the measured Sicily drawings on %s', id => {
  expect(pageProduct(id).dims.map(({ w, d, h, sh }) => [w, d, h, sh])).toEqual([
    ['110 cm', '110 cm', '62 cm', '41 cm'], ['105 cm', '110 cm', '62 cm', '41 cm'], ['110 cm', '110 cm', '41 cm', '-'],
  ])
})
