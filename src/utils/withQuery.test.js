// @vitest-environment node
import { afterAll, beforeAll, expect, it } from 'vitest'
import { catalogueRedirect } from '../data/catalogueAliases'
import { canonicalSavedId } from '../data/savedViews'
import { terraceItem } from './terrace'
import { withQuery } from './withQuery'

// iPhones on iOS 16 and earlier have no URLSearchParams.size.
const size = Object.getOwnPropertyDescriptor(URLSearchParams.prototype, 'size')
beforeAll(() => { delete URLSearchParams.prototype.size })
afterAll(() => { Object.defineProperty(URLSearchParams.prototype, 'size', size) })

it('keeps the choice in the address on a phone without URLSearchParams.size', () => {
  expect(new URLSearchParams('a=1').size).toBeUndefined()
  expect(withQuery('/products', new URLSearchParams('cat=lounge&sort=name'))).toBe('/products?cat=lounge&sort=name')
  expect(withQuery('/products', new URLSearchParams())).toBe('/products')
  expect(catalogueRedirect('antigua-white-frame-sofa', '')).toBe('/product/antigua-three-seater?fabric=10040')
  expect(canonicalSavedId('/product/berlin-armchair?view=1&fabric=3756')).toBe('/product/berlin-armchair?fabric=3756')
  const item = terraceItem({ product: { id: 'berlin-armchair' }, name: 'Berlin', colour: { name: 'Lead Chine' } })
  expect([item.id, item.route]).toEqual(Array(2).fill('/product/berlin-armchair?fabric=3756'))
})
