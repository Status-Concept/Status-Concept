import { existsSync } from 'node:fs'
import sharp from 'sharp'
import { expect, it } from 'vitest'
import { listCover, publicPhoto } from './listCovers'
import { publicSearchProducts } from './productCatalog'
import { productThumbnail } from '../utils/productThumbnail'

it('shows the closer crop in lists only, on products that exist', async () => {
  const cropped = publicSearchProducts.filter(product => listCover(product.id))
  expect(cropped.length).toBeGreaterThan(0)
  for (const product of cropped) {
    const cover = listCover(product.id)
    expect(productThumbnail(product)).toBe(cover)
    expect(product.images, product.id).not.toContain(cover)
    for (const suffix of ['', '-w400', '-w800']) expect(existsSync('public' + cover.replace('.webp', suffix + '.webp')), cover + suffix).toBe(true)
    // The piece fills the picture: at most a tenth of the width or height is left free on each side.
    const { info } = await sharp('public' + cover).trim({ background: '#ffffff', threshold: 24 }).toBuffer({ resolveWithObject: true })
    const { width, height } = await sharp('public' + cover).metadata()
    expect(Math.max(info.width / width, info.height / height), product.id).toBeGreaterThan(.8)
  }
}, 30000)

it('gives search engines a public address for products whose main photograph is a bundled file', () => {
  for (const product of publicSearchProducts) expect(publicPhoto(product), product.id).toMatch(/^\/(?:product-images|photography)\//)
})
