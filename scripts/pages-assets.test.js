// @vitest-environment node
import { expect, it } from 'vitest'
import { withdrawnPictures } from './pages-assets.mjs'

it('publishes only the corrected photographs the site names, with their smaller copies', () => {
  const unused = withdrawnPictures('"/product-images/corrections/12-bella.webp"')
  expect(unused('/site/public/product-images/corrections')).toBe(false)
  expect(unused('/site/public/product-images/corrections/12-bella.webp')).toBe(false)
  expect(unused('C:\\site\\public\\product-images\\corrections\\12-bella-w800.webp')).toBe(false)
  expect(unused('/site/public/product-images/corrections/13-bella-two-w800.webp')).toBe(true)
})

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

it('leaves out the photographs the pages no longer show, also when their folder is still used', () => {
  const unused = withdrawnPictures('"/product-images/catalog/bora-bora-slim/02.webp"')
  expect(unused('C:\\site\\public\\product-images\\catalog\\bora-bora-slim\\01.webp')).toBe(true)
  expect(unused('/site/public/product-images/catalog/bora-bora-slim/01-w400.webp')).toBe(true)
  expect(unused('/site/public/product-images/catalog/bora-bora-slim/02-w400.webp')).toBe(false)
})

it('publishes only the parasol photographs and the large pictures the site names', () => {
  const unused = withdrawnPictures('"/product-images/glatz/alexo/02.webp" "/product-images/hero/one.webp"')
  for (const folder of ['glatz', 'glatz/alexo', 'hero', 'hero-minimal']) expect(unused('/site/public/product-images/' + folder), folder).toBe(false)
  expect(unused('/site/public/product-images/glatz/alexo/02-w800.webp')).toBe(false)
  expect(unused('C:\\site\\public\\product-images\\glatz\\alexo\\03.webp')).toBe(true)
  expect(unused('/site/public/product-images/glatz/alexo/0.webp')).toBe(true)
  expect(unused('/site/public/product-images/hero/one-w400.webp')).toBe(false)
  expect(unused('/site/public/product-images/hero-minimal/one.webp')).toBe(true)
})
