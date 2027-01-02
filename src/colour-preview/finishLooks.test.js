import { existsSync, readdirSync } from 'node:fs'
import { expect, it } from 'vitest'
import sharp from 'sharp'
import { fixedFrames } from '../data/fixedFrames'
import { routableProducts } from '../data/productCatalog'
import { copyWidths, productSrcSet } from '../utils/imageVariants'
import { chosenFinishes, productGallery } from '../utils/productGallery'
import { currentPhoto, editableProduct, fabricCode, inLanguage, selectionDetails } from '../utils/terrace'
import { finishLooks, lookFabrics, lookOf, lookRopes } from './finishLooks'
import { baseFrames } from './variants'

const galleryOf = (id, query) => {
  const product = routableProducts.find(item => item.id === id)
  const params = new URLSearchParams(query)
  return productGallery({ id, product, table: null, choice: chosenFinishes(id, product, params), params, settingFailed: false, setFirst: 0, activeImg: 0 })
}
const query = (frame, rope, fabric) => new URLSearchParams(Object.entries({ frame, rope, fabric: fabric && fabricCode(fabric) }).filter(([, value]) => value)).toString()
const miami = 'local-product-d4a5fba0f1ba'
// Every fabric a page can show on the photograph of the look, and the page as it opens.
const fabricsOf = id => (id === miami ? ['', 'Lead Chine', 'Nature Grey', 'Sooty'] : ['', ...lookFabrics(id), ...Object.keys(finishLooks.get(id).others || {})])

it.each([...finishLooks.keys()])('%s has a picture for every colour that its page offers', async id => {
  const wrong = []
  const seen = new Set()
  for (const fabric of fabricsOf(id)) {
    const look = lookOf(id, fabric)
    const photograph = await sharp('public' + look.original).metadata()
    for (const frame of ['', ...baseFrames]) for (const rope of ['', ...(look.rope ? lookRopes.map(({ name }) => name) : [])]) {
      const asked = query(frame, rope, fabric)
      const { images, originals } = galleryOf(id, asked)
      const own = (!frame || frame === look.frame) && !rope
      const image = images[0]
      if (originals[0] !== look.original) wrong.push(asked + ': another photograph goes first')
      if (own && image.includes('/finishes-')) wrong.push(asked + ': not the photograph')
      // The saved piece shows what the page shows.
      const route = `/product/${id}?${asked}`
      if (!own && currentPhoto({ id: route, productId: id, route }) !== image) wrong.push(asked + ': another picture on the terrace')
      if (seen.has(image)) continue
      seen.add(image)
      if (id !== miami && !own && !image.startsWith(`/product-images/finishes-${look.key}/`)) wrong.push(asked + ': ' + image)
      if (!existsSync('public' + image)) { wrong.push('missing ' + image); continue }
      if (!image.includes('/finishes-')) continue
      const { width, height } = await sharp('public' + image).metadata()
      if (Math.abs(height / width - photograph.height / photograph.width) > 0.003 || width > photograph.width) wrong.push('shape of ' + image)
      if (!productSrcSet(image).endsWith(` ${width}w`)) wrong.push('width of ' + image)
      for (const size of copyWidths('finishes', width)) if (!existsSync('public' + image.replace('.webp', `-w${size}.webp`))) wrong.push(`no ${size} copy of ${image}`)
    }
  }
  expect(wrong).toEqual([])
  expect(editableProduct({ id, productId: id })).toBe(id)
}, 60_000)

it('keeps no picture that no page shows', () => {
  const folders = readdirSync('public/product-images').filter(name => name.startsWith('finishes-')).sort()
  const keys = [...finishLooks.values()].flatMap(look => [look.key, ...Object.values(look.others || {}).map(([key]) => key)])
  expect(folders).toEqual(keys.map(key => 'finishes-' + key).sort())
})

it('leaves out the pieces that come in one frame only', () => {
  expect([...finishLooks.keys()].filter(id => fixedFrames.has(id))).toEqual([])
})

it('ignores a colour that the address made up', () => {
  const plain = galleryOf('dijon', '').images
  expect(galleryOf('dijon', 'frame=Gold').images[0]).toBe(plain[0])
  expect(galleryOf('dijon', 'rope=Sooty').images).toEqual(plain)
  expect(galleryOf('laguna-dining-chair', 'rope=Gold').images).toEqual(galleryOf('laguna-dining-chair', '').images)
})

it('opens the fabrics of the Laguna chair on their own photograph, after the one with the metal', () => {
  const both = galleryOf('laguna-dining-chair', 'frame=White&fabric=' + fabricCode('Sooty'))
  expect(both.images[0]).toBe('/product-images/finishes-laguna-chair/white-frame-v1.webp')
  expect(both.images[1]).toContain('/studio/study-')
})

it('says the chosen rope in both languages, and asks the showroom to confirm it', () => {
  const route = '/product/laguna-dining-chair?frame=White&rope=Ivory+White'
  const saved = { id: route, productId: 'laguna-dining-chair', route }
  expect(selectionDetails(inLanguage(saved, true), true)).toContain('Corda a confirmar: Branco-marfim')
  expect(selectionDetails(inLanguage(saved, false), false)).toContain('Rope to confirm: Ivory White')
})
