// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import sharp from 'sharp'
import { fabricChip, fabricChipSrcSet, fabricSrcSet, isTall, materialStripSrcSet, materialZoom, productSrcSet } from './imageVariants'
import { fabrics, finishLibrary, finishSample, ropes } from '../data/fabrics'
import { aluminium, ceramic } from '../data/tableFinishes'
import { publicSearchProducts } from '../data/productCatalog'
import { productThumbnail } from './productThumbnail'
import { terraceScenes } from '../data/terraceScenes'
import { picturesNamedInCode } from '../../scripts/generate-image-widths.mjs'
import { isWithdrawnPicture } from '../data/discontinuedCatalogueProducts'

describe('material image variants', () => {
  const surfaces = [...fabrics, ...aluminium, ...ceramic, ...ropes.filter(r => r.image)]
  const sources = surfaces.flatMap(f => (f.sizes || [f]).map(sample => sample.image))

  it('keeps the original aspect ratio and identity of all 31 enlargements, including every rope size', async () => {
    expect(new Set(sources.map(materialZoom)).size).toBe(31)
    for (const src of sources) {
      const original = await sharp('public' + src).metadata()
      const zoom = await sharp('public' + materialZoom(src)).metadata()
      expect(zoom.width).toBeGreaterThanOrEqual(4096)
      expect(zoom.width * original.height).toBe(zoom.height * original.width)
      expect(fabricSrcSet(src)).not.toContain(materialZoom(src))
    }
    expect(finishSample(ropes.find(r => r.name === 'Carbon Grey'))).toBeUndefined()
    expect(finishSample(finishLibrary.base.find(f => f.name === 'Beige'))).toBe('/materials/table/P4-v2.webp')
  })

  it('uses the right pixel widths for strips, comparisons and fixed-scale product swatches', async () => {
    const sets = [...sources.map(fabricSrcSet), ...surfaces.map(item => materialStripSrcSet(item.image))]
    for (const set of sets) for (const candidate of set.split(', ')) {
      const [file, width] = candidate.split(' ')
      const copy = await sharp('public' + file).metadata()
      expect(width, file).toBe(copy.width + 'w')
      if (file.includes('-strip-')) expect(copy.height * 17).toBe(copy.width * 6)
    }
    for (const fabric of fabrics) for (const candidate of [fabricChip(fabric.image) + ' 1x', ...fabricChipSrcSet(fabric.image).split(', ')]) {
      const [file, density] = candidate.split(' ')
      const { width, height } = await sharp('public' + file).metadata()
      expect([width, height]).toEqual([264 * parseInt(density, 10), 120 * parseInt(density, 10)])
    }
  })
})

describe('productSrcSet', () => {
  it('offers a phone, a tablet and a computer a copy each, and the whole picture last', () => {
    expect(productSrcSet('/product-images/new-folder/01.webp')).toBe(
      '/product-images/new-folder/01-w400.webp 400w, /product-images/new-folder/01-w600.webp 600w, /product-images/new-folder/01-w800.webp 800w, /product-images/new-folder/01-w1200.webp 1200w, /product-images/new-folder/01.webp 1600w',
    )
  })
  it('declares the real width and shape of every picture in the catalogue, and only copies that exist', async () => {
    const pictures = new Set([...publicSearchProducts.flatMap(product => [product.img, productThumbnail(product), ...(product.images || [])]), ...Object.values(terraceScenes), ...await picturesNamedInCode()]
      .filter(src => productSrcSet(src) && !isWithdrawnPicture(src) && existsSync('public' + src)))
    expect(pictures.size).toBeGreaterThan(300)
    const wrong = []
    await Promise.all([...pictures].map(async src => {
      const { width, height } = await sharp('public' + src).metadata()
      const entries = productSrcSet(src).split(', ').map(entry => entry.split(' '))
      if (entries.at(-1).join(' ') !== `${src} ${width}w` || entries.some(([file]) => !existsSync('public' + file))
        || isTall(src) !== (src.startsWith('/product-images/') && width > 800 && height >= width * 1.1)) wrong.push(src)
    }))
    expect(wrong).toEqual([])
  })
  it('gives the wide illustrations of the dining pieces a copy for phones', async () => {
    for (const [name, width] of [['bella-table-v2', 864], ['bella-chair-v2', 864]]) {
      const src = `/photography/dining/${name}.webp`
      expect(productSrcSet(src)).toBe(`/photography/dining/${name}-w800.webp 800w, ${src} ${width}w`)
      expect((await sharp('public' + src).metadata()).width).toBe(width)
      expect(existsSync(`public/photography/dining/${name}-w800.webp`)).toBe(true)
    }
    expect(productSrcSet('/photography/dining/bella-chair.webp')).toBeUndefined()
  })
  it('adds a 1600 px copy to the very wide pictures, for the copies laid on white too', () => {
    // This one comes from another folder than the rest of the pictures on white.
    expect(productSrcSet('/product-images/catalogue-opaque/berlin-nature-grey-set-1.webp')).toMatch(/-w1200\.webp 1200w, \S+ 1448w$/)
    const table = 'table-florida-240-P1-snow-mountain-v3'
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
