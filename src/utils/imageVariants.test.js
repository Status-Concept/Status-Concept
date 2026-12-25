import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import sharp from 'sharp'
import { productSrcSet } from './imageVariants'
import { publicSearchProducts } from '../data/productCatalog'
import { productThumbnail } from './productThumbnail'
import { terraceScenes } from '../data/terraceScenes'

describe('productSrcSet', () => {
  it('offers a phone, a tablet and a computer a copy each, and the whole picture last', () => {
    expect(productSrcSet('/product-images/new-folder/01.webp')).toBe(
      '/product-images/new-folder/01-w400.webp 400w, /product-images/new-folder/01-w800.webp 800w, /product-images/new-folder/01-w1200.webp 1200w, /product-images/new-folder/01.webp 1600w',
    )
  })
  it('declares the real width of every picture in the catalogue, and only copies that exist', async () => {
    const pictures = new Set([...publicSearchProducts.flatMap(product => [product.img, productThumbnail(product), ...(product.images || [])]), ...Object.values(terraceScenes)]
      .filter(src => productSrcSet(src)))
    expect(pictures.size).toBeGreaterThan(300)
    const wrong = []
    await Promise.all([...pictures].map(async src => {
      const { width } = await sharp('public' + src).metadata()
      const entries = productSrcSet(src).split(', ').map(entry => entry.split(' '))
      if (entries.at(-1).join(' ') !== `${src} ${width}w` || entries.some(([file]) => !existsSync('public' + file))) wrong.push(src)
    }))
    expect(wrong).toEqual([])
  })
  it('adds a 1600 px copy to the very wide pictures, for the copies laid on white too', () => {
    // This one comes from another folder than the rest of the pictures on white.
    expect(productSrcSet('/product-images/catalogue-opaque/berlin-nature-grey-set-1.webp')).toMatch(/-w1200\.webp 1200w, \S+ 1448w$/)
    const table = 'table-florida-240-P1-snow-mountain-v2'
    expect(productSrcSet(`/product-images/studio/${table}.webp`)).toContain(`${table}-w1600.webp 1600w, /product-images/studio/${table}.webp 2496w`)
    expect(productSrcSet(`/product-images/catalogue-opaque/${table}.webp`)).toContain(`/product-images/catalogue-opaque/${table}.webp 2496w`)
  })
  it('returns undefined for module-imported / hashed assets', () => {
    expect(productSrcSet('/assets/foo-a1b2c3.webp')).toBeUndefined()
    expect(productSrcSet('/src/assets/hero.webp')).toBeUndefined()
  })
  it('returns undefined for non-webp and nullish input', () => {
    expect(productSrcSet('/product-images/x/01.jpg')).toBeUndefined()
    expect(productSrcSet(undefined)).toBeUndefined()
    expect(productSrcSet(null)).toBeUndefined()
  })
  it('returns undefined for a file that is already a sized variant', () => {
    expect(productSrcSet('/product-images/x/01-w800.webp')).toBeUndefined()
    expect(productSrcSet('/product-images/x/01-w400.webp')).toBeUndefined()
  })
})
