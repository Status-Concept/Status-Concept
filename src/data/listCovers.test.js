import { existsSync } from 'node:fs'
import sharp from 'sharp'
import { expect, it } from 'vitest'
import { listCover, publicPhoto } from './listCovers'
import { publicSearchProducts } from './productCatalog'
import { productThumbnail } from '../utils/productThumbnail'

const chairs = [
  'bella-dining-armchair', 'bern-dining-armchair', 'laguna-dining-chair', 'lisbon-dining-armchair', 'local-product-curated-celia-dining-armchair-artie-ivory-white-dune',
  'miami-dining-chair', 'orlando-dining-armchair', 'reno-dining-chair', 'zanzibar-dining-armchair',
]

it('shows the closer crop in lists only, on products that exist', async () => {
  const cropped = publicSearchProducts.filter(product => listCover(product.id))
  expect(cropped.map(product => product.id)).toEqual(expect.arrayContaining(chairs))
  for (const product of cropped) {
    const cover = listCover(product.id)
    expect(productThumbnail(product)).toBe(cover)
    expect(product.images, product.id).not.toContain(cover)
    for (const suffix of ['', '-w400', '-w800']) expect(existsSync('public' + cover.replace('.webp', suffix + '.webp')), cover + suffix).toBe(true)
    // The piece fills the picture: at most a tenth of the width or height is left free on each side.
    // The dining chairs all take the same share, so that they stand at one size in the list.
    const { info } = await sharp('public' + cover).trim({ background: '#ffffff', threshold: 24 }).toBuffer({ resolveWithObject: true })
    const { width, height } = await sharp('public' + cover).metadata()
    const share = Math.max(info.width / width, info.height / height)
    if (chairs.includes(product.id)) expect(share, product.id).toBeCloseTo(.7, 2)
    else expect(share, product.id).toBeGreaterThan(.8)
  }
}, 30000)

it('gives search engines a public address for products whose main photograph is a bundled file', () => {
  for (const product of publicSearchProducts) expect(publicPhoto(product), product.id).toMatch(/^\/(?:product-images|photography)\//)
})
