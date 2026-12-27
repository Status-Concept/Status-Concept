import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { publicSearchProducts } from '../data/productCatalog'
import { pageProduct } from '../data/productPages'
import { expandProductCollection } from './productList'
import { fabricVariants } from './collectionFabrics'

it('resolves the same fabric photos on list and detail pages, including every individual module', () => {
  const pieces = expandProductCollection(publicSearchProducts, 'sicily')
  const choices = pieces.map(piece => {
    const options = fabricVariants(piece)
    expect(options, piece.id).toEqual(fabricVariants(pageProduct(piece.setId || piece.id), piece.part))
    expect(new Set(options.map(option => option.name)).size, piece.id).toBe(options.length)
    expect(new Set(options.map(option => option.src)).size, piece.id).toBe(options.length)
    for (const { src, swatch } of options) {
      expect(existsSync('public' + src), src).toBe(true)
      expect(existsSync('public' + swatch), swatch).toBe(true)
    }
    return options.length
  })
  expect(choices.filter(count => count > 1)).toHaveLength(48)
  expect(choices.filter(count => count === 3)).toHaveLength(39)
  expect(choices.filter(count => count === 2)).toHaveLength(9)
})

it.each([
  ['sicily-corner-module', 'sicily'],
  ['sicily-centre-module', 'sicily-centre'],
  ['sicily-ottoman', 'sicily-ottoman'],
  ['sicily-chaise', 'study-sicily-chaise'],
])('keeps the shape of %s for all three Sicily fabrics', (id, prefix) => {
  const options = fabricVariants({ id })
  expect(options.map(option => option.name)).toEqual(['Savane Whisper', 'Lungo 002', 'Lead Chine'])
  expect(options.map(option => option.src)).toEqual(
    ['savane-whisper-v7', 'lungo-002-v5', 'lead-chine-v5'].map(file => `/product-images/studio/${prefix}-${file}.webp`),
  )
})

it('does not replace a whole set, an unknown module or an unrelated item with the corner', () => {
  const set = pageProduct('sicily-modular-set')
  expect(fabricVariants(set)).toEqual([])
  expect(fabricVariants(set, 'constructor')).toEqual([])
  expect(fabricVariants({ id: 'lisbon-dining-armchair' })).toEqual([])
  expect(fabricVariants()).toEqual([])
  expect(fabricVariants(pageProduct('crete-lounger')).map(item => item.name)).toEqual(['Lead Chine'])
})

it('keeps both photographed fabrics and the originals that complement one-colour studies', () => {
  const files = id => fabricVariants(pageProduct(id)).map(({ src }) => src.split('/').pop())
  expect(files('antigua-sofa-pair')).toEqual(['antigua-sofa-pair-1.webp', 'antigua-sofa-pair-4.webp'])
  expect(files('antigua-three-seater')).toEqual(['antigua-three-seater-1.webp', 'antigua-white-frame-sofa-1.webp'])
  expect(files('antigua-open-frame')).toEqual(['antigua-open-frame-1.webp', 'study-antigua-open-frame-lead-chine-v5.webp'])
  expect(files('antigua-two-seater')).toEqual(['antigua-two-seater-1.webp', 'study-antigua-two-seater-nature-grey-v5.webp'])
  expect(files('crete-sun-lounger')).toEqual(['base-crete-sun-lounger-v1.webp', 'crete-lead-chine.webp'])
})

it.each([
  ['orlando-dining-armchair', 'orland-dining-set'],
  ['zanzibar-dining-armchair', 'zanzibar-dinning'],
])('finds the prepared photos for %s beyond the initial gallery', (id, set) => {
  const options = fabricVariants(pageProduct(id))
  expect(options.map(({ src }) => src)).toEqual(
    ['lead-chine', 'sooty', 'nature-grey'].map(file => `/product-images/studio/study-${set}-${file}-v5.webp`),
  )
})
