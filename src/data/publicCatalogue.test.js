import { expect, it } from 'vitest'
import { asModule, PUBLIC_DATA } from '../../scripts/public-data.mjs'
import { glatzProducts } from './glatzProducts'
import { kitchenRanges } from './kitchenRanges'
import { isWithdrawn, routableProducts as source } from './productCatalog.source'
import { pageProduct } from './productPages'
import { pageProduct as sourcePage } from './productPages.source'
import { productSheets, retiredPaths } from './productSheets'
import { productRecords } from './publicCatalogue'
import { getProductFacets, sourceFacets } from './productTaxonomy'
import { productThumbnails as publicThumbnails } from './publicThumbnails'
import { shadeModels } from './shadeModels'
import { withdrawnProductIds } from './discontinuedCatalogueProducts'
import { setsWithoutPage } from './inspirationSets'

const sent = { kitchenRanges, productRecords, productSheets, retiredPaths, shadeModels }

it('sends no note of the import, and a brand only where the site shows it', () => {
  expect(JSON.stringify(sent)).not.toMatch(/"(sourcePath|sourceCollection|url|sourceUrl)"|based on the [^"]+ model|\((Able|Deka|Divano)\)/)
  const branded = productRecords.filter(product => product.supplier)
  expect(branded.length).toBeGreaterThan(0)
  expect(branded.every(({ id }) => !isWithdrawn(id))).toBe(true)
})

it('sends only the name and the category of a product we no longer offer, and pieces that look like it', () => {
  const gone = productRecords.filter(product => product.withdrawn)
  expect(gone.map(({ id }) => id).sort()).toEqual([...withdrawnProductIds].sort())
  const offered = new Set(productRecords.filter(product => !product.withdrawn).map(({ id }) => id))
  for (const { id, name, ptName, category, ...more } of gone) {
    expect({ name, ptName, category }, id).toEqual({ name: sourcePage(id).name, ptName: sourcePage(id).ptName, category: sourceFacets(sourcePage(id)).category })
    expect(more, id).toEqual({ withdrawn: true })
    expect(Object.keys(productSheets[id]), id).toEqual(['similar'])
    // The spare castor has no other piece of its category.
    expect(productSheets[id].similar.length > 0, id).toBe(id !== 'local-product-72fcff5f1b7f')
    expect(productSheets[id].similar.every(item => offered.has(item)), id).toBe(true)
  }
  const pictures = JSON.stringify([sent, publicThumbnails])
  for (const id of withdrawnProductIds) expect(pictures, id).not.toMatch(new RegExp(`/${id}[/.-]`))
})

it('says the same of each product as the catalogue it comes from', () => {
  expect(productRecords.map(({ id }) => id)).toEqual(source.map(({ id }) => id))
  source.forEach((product, index) => {
    if (isWithdrawn(product.id)) return
    for (const field of ['category', 'subcategory', 'productType', 'materialFamilies', 'collection', 'specs', 'images']) {
      expect(getProductFacets(productRecords[index])[field], `${product.id} ${field}`).toEqual(sourceFacets(product)[field])
    }
    // The address of a set leads to Inspiration, so it has no page to compare.
    if (setsWithoutPage.has(product.id)) return
    for (const field of ['name', 'ptName', 'images', 'specs', 'dims', 'finishes', 'sizeOptions']) {
      expect(pageProduct(product.id)[field], `${product.id} ${field}`).toEqual(sourcePage(product.id)[field])
    }
    for (const field of ['desc', 'tagline']) expect(pageProduct(product.id)[field], `${product.id} ${field}`).toBe(sourcePage(product.id)[field])
  })
})

it('has no page for an address that is not a product', () => {
  for (const id of ['nothing-here', 'constructor', '__proto__']) expect(pageProduct(id)).toBeUndefined()
})

it('shows every parasol model on the page of the brand', () => {
  expect(shadeModels.map(({ id }) => id)).toEqual(glatzProducts.map(({ id }) => id))
})

it.each(PUBLIC_DATA)('keeps %s in a form the build can write', async name => {
  expect(asModule(await import(`./${name}.js`))).toMatch(/^(import .*\n)*export const /)
})

it('writes the values as a module, with the pictures of the site as imports', () => {
  expect(asModule({ list: [{ id: 'a', img: '/src/assets/a.webp', ptName: undefined, images: ['/src/assets/a.webp', '/b.webp'] }] })).toBe([
    'import picture0 from "/src/assets/a.webp"',
    'export const list = [{"id":"a","img":picture0,"ptName":undefined,"images":[picture0,"/b.webp"]}]',
    '',
  ].join('\n'))
  expect(() => asModule({ list: [{ sourcePath: 'x' }] })).toThrow('must stay out')
  expect(() => asModule({ list: [() => 1] })).toThrow('not plain data')
})
