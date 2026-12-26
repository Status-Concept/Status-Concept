import { withDisplayOverride } from './displayOverrides'
import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { collectionOriginals } from './collectionOriginals'
import { publicSearchProducts } from './productCatalog'
import { traySideTable } from './traySideTable'

it('links the supplied studio views to distinct public product pages', () => {
  expect(new Set(collectionOriginals.map(({ id }) => id)).size).toBe(collectionOriginals.length)
  const views = collectionOriginals.flatMap(p => p.images)
  expect(views).not.toHaveLength(0)
  // The table and the chair of the Bella set share its photograph and the preview of its other colour.
  expect(views.filter((view, index) => views.indexOf(view) !== index)).toEqual(['/product-images/catalogue-photos/bella-dining-1.webp', '/product-images/studio/local-product-951bb7c63b93-dark-dark.webp'])
  // Views that repeated the first photograph or showed another chair, set or sofa stay out.
  for (const view of [
    'berlin-coffee-table-3', 'berlin-side-table-3', 'berlin-sun-lounger-3', 'berlin-nature-grey-set-3', 'antigua-two-seater-2',
    'antigua-sofa-pair-2', 'antigua-sofa-pair-3', 'berlin-three-seater-3', 'berlin-armchair-3',
    'white-brown-taupe-4', 'white-brown-white-3', 'white-grey-white-2', 'white-white-taupe-3', 'white-white-white-3', 'charcoal-white-grey-3',
  ]) expect(views.filter(path => path.endsWith('/' + view + '.webp')), view).toEqual([])
  for (const product of collectionOriginals) {
    expect(publicSearchProducts.filter(p => p.id === product.id)).toEqual([expect.objectContaining(withDisplayOverride(product))])
    expect(product.images[0]).toBe(product.img)
    expect(product.ptName).toBeTruthy()
    for (const path of product.images) {
      expect(existsSync('public' + path), path).toBe(true)
      if (path.includes('collection-originals') || path.includes('lisbon-chair')) {
        for (const width of [400,800]) expect(existsSync('public' + path.replace('.webp','-w'+width+'.webp')),path).toBe(true)
      }
    }
  }
})

it('ships every Tray Side Table picture with its small copies', () => {
  const pictures = Object.values(traySideTable.photosByFrame).flat()
  expect(pictures).not.toHaveLength(0)
  for (const path of pictures) for (const size of ['', '-w400', '-w800'])
    expect(existsSync('public' + path.replace('.webp', size + '.webp')), path + size).toBe(true)
})
