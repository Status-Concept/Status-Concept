// @vitest-environment node
import { expect, it } from 'vitest'
import { withdrawnPictures } from './pages-assets.mjs'

it('publishes only the catalogue folders the site names', () => {
  const unused = withdrawnPictures('"/product-images/catalog/athens/01.webp"')
  expect(unused('C:\\site\\public\\product-images\\catalog')).toBe(false)
  expect(unused('C:\\site\\public\\product-images\\catalog\\athens')).toBe(false)
  expect(unused('/site/public/product-images/catalog/athens/01-w400.webp')).toBe(false)
  expect(unused('/site/public/product-images/catalog/athens-two')).toBe(true)
  expect(unused('/site/public/product-images/catalog/athens-two/01.webp')).toBe(true)
  // The other folders keep what they have.
  expect(unused('/site/public/product-images/terrace/anything.webp')).toBe(false)
})
