import { expect, it } from 'vitest'
import { catalogueAliases } from './catalogueAliases'
import { publicSearchProducts, routableProducts } from './productCatalog'
import { movedProduct, pageProduct } from './productPages'
import { retiredPaths } from './productSheets'
import { withLang } from '../utils/language'
import { productIdFromSlug, productSlug } from '../utils/productSlugs'

const ids = routableProducts.map(({ id }) => id)
const renamed = ids.filter(id => productSlug(id) !== id)
const slugIn = address => address.match(/\/product\/([^/?]+)/)?.[1]

it('gives every product on the site an address that can be read', () => {
  expect(publicSearchProducts.map(({ id }) => productSlug(id)).filter(slug => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
    || /^local-product|-2$|dinning|-emu$|-able$|-deka$|-divano$/.test(slug))).toEqual([])
})

it('gives no two products the same address, now or in an older link', () => {
  const slugs = ids.map(productSlug)
  expect(new Set(slugs).size).toBe(ids.length)
  const older = new Set([...ids, ...catalogueAliases.keys(), ...Object.keys(retiredPaths)])
  expect(renamed).not.toEqual([])
  expect(renamed.map(productSlug).filter(slug => older.has(slug))).toEqual([])
  for (const id of ids) expect(productIdFromSlug(productSlug(id))).toBe(id)
})

it.each(['en', 'pt'])('opens every older address at the new one, in one step and with its choice (%s)', lang => {
  const toProduct = id => !Object.hasOwn(retiredPaths, id)
  for (const id of [...renamed.filter(toProduct), ...[...catalogueAliases].filter(([, target]) => target.id && toProduct(target.id)).map(([old]) => old)]) {
    const address = withLang(movedProduct(id, '?part=corner'), lang)
    const slug = slugIn(address)
    expect(address.startsWith(`/${lang}/product/`), id).toBe(true)
    expect(new URLSearchParams(address.split('?')[1]).get('part'), id).toBe('corner')
    expect(movedProduct(slug), id).toBeNull()
    expect(pageProduct(productIdFromSlug(slug)), id).toBeTruthy()
  }
})

it('leaves the address in use where it is', () => {
  for (const id of ids) if (!catalogueAliases.has(id) && !Object.hasOwn(retiredPaths, id)) expect(movedProduct(productSlug(id)), id).toBeNull()
})

it('writes the address of a saved piece that still carries the id', () => {
  expect(withLang('/product/local-product-2c87b088d9e8?frame=Brown', 'pt')).toMatch(/^\/pt\/product\/lisbon-dining-table\/?\?frame=Brown$/)
})
