import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { catalogueRedirect } from './catalogueAliases'
import { inspirationSets, renoBarSet, setsWithoutPage } from './inspirationSets'
import { publicSearchProducts, routableProducts } from './productCatalog'
import { movedProduct } from './productPages'
import { getProductFacets } from './productTaxonomy'
import { currentPhoto, inLanguage, savedState } from '../utils/terrace'
import { productSlug } from '../utils/productSlugs'
import { productThumbnail } from '../utils/productThumbnail'

const record = id => routableProducts.find(product => product.id === id)
const offered = id => publicSearchProducts.find(product => product.id === id)

it('shows nine sets with the names the catalogue gives them and to their pieces', () => {
  expect(inspirationSets).toHaveLength(9)
  for (const { id, name, ptName, image, pieces, scene } of inspirationSets) {
    expect(record(id), id).toMatchObject({ name, ptName })
    expect(existsSync('public' + image), image).toBe(true)
    expect(existsSync('public' + scene), scene).toBe(true)
    expect(scene).toContain('/terrace/')
    for (const piece of pieces) {
      expect(offered(piece.id), piece.id).toMatchObject({ name: piece.name, ptName: piece.ptName })
      expect(existsSync('public' + piece.thumbnail), piece.thumbnail).toBe(true)
      if (piece.query) expect(piece.thumbnail).toContain(new URLSearchParams(piece.query).get('finish'))
      else expect(piece.thumbnail).toBe(productThumbnail(offered(piece.id)))
    }
  }
  // The showroom has not said whether the pieces of these are sold on their own.
  expect(inspirationSets.filter(({ pieces }) => pieces.length < 2).map(({ id }) => id)).toEqual(['bern', 'bella-reclining-dining-set'])
})

it('keeps the sets out of the products and leads each old address to its place on Inspiration', () => {
  for (const { id } of inspirationSets) {
    expect(offered(id), id).toBeUndefined()
    for (const address of new Set([id, productSlug(id)])) expect(movedProduct(address)).toBe('/images#' + productSlug(id))
    // The choices of the page of a set mean nothing there.
    expect(movedProduct(id, '?finish=dark-dark')).toBe('/images#' + productSlug(id))
  }
  expect(movedProduct(renoBarSet)).toBe('/product/local-product-3bc4a92b4f03')
  expect(movedProduct('zanzibar-2')).toBe('/images#dining')
  // An older listing of a set goes there in one step too.
  expect(movedProduct('local-product-762049aaaf37')).toBe('/images#laguna-dining-table-reno-armchairs')
  expect(movedProduct('local-product-762049aaaf37', '?part=chair')).toBe('/product/reno-dining-chair')
  // The only table left among the products together with its chairs is a bar table of one photograph.
  expect(publicSearchProducts.filter(product => getProductFacets(product).productType.includes('dining-set'))).toEqual([])
})

it('opens the chair of the round table in the colours of the picture', () => {
  const { pieces } = inspirationSets.find(({ id }) => id === 'local-product-26644af809e8')
  expect(pieces[1]).toMatchObject({ query: '?finish=charcoal-grey-grey', thumbnail: '/product-images/lisbon-chair/charcoal-grey-grey-2.webp' })
})

it('leads the table and the chair of a set to the pages they have now', () => {
  // Not the picture of the set on Inspiration: the old address keeps the colours it had.
  const parts = {
    'local-product-951bb7c63b93': ['bella-dining-table?finish=beige-beige', 'bella-dining-armchair?finish=beige-beige'],
    'local-product-7bd1a805d19d': ['laguna-dining-table', 'reno-dining-chair'],
    'local-product-26644af809e8': ['round-dining-table', 'lisbon-dining-armchair?finish=old-grey-grey-grey'],
    [renoBarSet]: ['local-product-3bc4a92b4f03', 'reno-bar-chair'],
  }
  for (const [id, [table, chair]] of Object.entries(parts)) {
    expect(movedProduct(productSlug(id), '?part=table')).toBe('/product/' + table)
    expect(movedProduct(productSlug(id), '?part=chair')).toBe('/product/' + chair)
    for (const piece of [table, chair]) expect(offered(piece.split('?')[0]), piece).toBeTruthy()
  }
  expect(catalogueRedirect('local-product-7bd1a805d19d', '?part=table&top=C2&frame=P1')).toBe('/product/laguna-dining-table?top=C2&frame=P1')
  expect(catalogueRedirect('local-product-951bb7c63b93', '?part=table&finish=dark-dark')).toBe('/product/bella-dining-table?finish=dark-dark')
  expect(catalogueRedirect(renoBarSet, '?part=chair&fabric=10201')).toBe('/product/reno-bar-chair?fabric=3756')
})

it('still shows a set that was saved in My Terrace, with its name and its photograph', () => {
  for (const id of setsWithoutPage) {
    const saved = { id, productId: id, name: 'Saved name' }
    expect(savedState(saved), id).toBe('offered')
    expect(inLanguage(saved, false).name).toBe(record(id).name)
    expect(existsSync('public' + currentPhoto(saved)), id).toBe(true)
  }
})

it('calls each piece in the title of a set what its own page calls it', () => {
  // A chair whose page does not say armchair is not one in the title either.
  for (const { name, ptName, pieces } of inspirationSets) {
    if (/armchairs/i.test(name)) expect(pieces.some(piece => /armchair/i.test(piece.name)), name).toBe(true)
    if (/com braços/.test(ptName)) expect(pieces.some(piece => /com braços/.test(piece.ptName)), ptName).toBe(true)
  }
})
