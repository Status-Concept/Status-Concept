import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import sharp from 'sharp'
import { fixedFrames } from '../data/fixedFrames'
import { studioLayers } from '../data/studioLayers'
import { currentPhoto } from '../utils/terrace'
import { colourTargets, framePreviews, getColourTarget, productColourViews } from './targets'
import { baseFrames, colourConfigurations, getFabricView, offeredFrame } from './variants'

const target = key => colourTargets.find(item => item.key === key)
// The Miami set opens on a picture that is a cut-out already.
const layerOf = original => (original.startsWith('/product-images/studio/') ? 'public' + original
  : `public/product-images/studio/${studioLayers[original.replace(/^\/assets\//, '/src/assets/')]}.webp`)
const otherFrames = key => baseFrames.filter(name => name !== framePreviews[key])

it('shows every view of a product with a frame choice in all four base finishes', () => {
  const offered = Object.keys(productColourViews).filter(id => !fixedFrames.has(id))
  expect(offered).toHaveLength(8)
  // The side views of the Berlin sofas have their pictures too, and the pages leave them out: they repeat an angle.
  expect(new Set([...offered.flatMap(id => productColourViews[id]), 'berlin-side', 'berlin-three-side', 'bali-double'])).toEqual(new Set(Object.keys(framePreviews)))
  expect(baseFrames).toEqual(['White', 'Charcoal', 'Permateak', 'Beige'])
  // The double Bali is a size of the same product.
  expect(getColourTarget('bali', null, 0, { view: 'bali-double' }).key).toBe('bali-double')
  // The library shows the first view of a piece.
  for (const id of offered) expect(getFabricView(getColourTarget(id), undefined, 'Beige').framed, id).toMatch(/-beige-frame(-lead-chine)?-v[12]\.webp$/)
  for (const finish of Object.values(framePreviews)) expect(baseFrames).toContain(finish)
  // The script that makes the pictures starts from the same finishes.
  const script = readFileSync('scripts/frame-previews.py', 'utf8')
  const list = script.slice(script.indexOf('PHOTOGRAPHED = {'), script.indexOf('def carried'))
  expect(Object.fromEntries([...list.matchAll(/'([a-z-]+)': '([a-z]+)'/g)].map(([, key, finish]) => [key, finish[0].toUpperCase() + finish.slice(1)]))).toEqual(framePreviews)
})

it('keeps the photograph for its own finish, and for an unknown one', () => {
  for (const [key, finish] of Object.entries(framePreviews)) {
    expect(getFabricView(target(key), undefined, finish).framed, key).toBeUndefined()
    expect(getFabricView(target(key), 'Lead Chine', finish)).toEqual(getFabricView(target(key), 'Lead Chine'))
  }
  expect(offeredFrame('gibraltar', 'Beige')).toBe('Beige')
  expect(offeredFrame('gibraltar', 'Gold')).toBe('')
  // No studio view of these has other frames. The Duna shows them on its own photograph: finishLooks.test.js.
  for (const id of [...fixedFrames, 'duna', 'manila']) expect(offeredFrame(id, 'White'), id).toBe('')
})

it('gives a saved piece the picture of its fabric and frame', () => {
  const saved = query => currentPhoto({ id: '/product/bali?' + query, productId: 'bali', route: '/product/bali?' + query })
  expect(saved('frame=Beige')).toBe('/product-images/studio/bali-single-beige-frame-v2.webp')
  expect(saved('fabric=10040&frame=White')).toBe('/product-images/studio/bali-single-white-frame-nature-grey-v2.webp')
  expect(saved('fabric=10040&frame=Charcoal')).toBe('/product-images/studio/bali-single-nature-grey-v6.webp')
})

it.each(Object.keys(framePreviews))('has every picture of %s, in the size of its photograph', async key => {
  const { colours, original, opening } = colourConfigurations.find(item => item.key === key)
  const { width, height } = await sharp(layerOf(original)).metadata()
  const images = otherFrames(key).flatMap(frame => [getFabricView(target(key), undefined, frame).framed,
    ...colours.map(({ name }) => getFabricView(target(key), name, frame).colour.image)])
  expect(new Set(images).size).toBe(3 * (colours.length + (opening ? 0 : 1)))
  for (const image of images) {
    const size = await sharp('public' + image).metadata()
    expect([size.width, size.height, size.hasAlpha], image).toEqual([width, height, true])
  }
})

it.each(Object.keys(framePreviews))('changes the frame of %s and nothing else', async key => {
  const raw = (image, options) => image.resize({ width: 800, ...options }).raw().toBuffer({ resolveWithObject: true })
  // Put on white before it is made smaller: the hidden colour of see-through pixels must not count.
  const onWhite = async file => {
    const { data, info } = await sharp(file).flatten({ background: '#ffffff' }).raw().toBuffer({ resolveWithObject: true })
    return raw(sharp(data, { raw: info }))
  }
  const { original } = colourConfigurations.find(item => item.key === key)
  // Red is the share of metal. The smallest size keeps a little of it beside the frame, so look a few pixels further out.
  const { data: mask, info } = await raw(sharp(`docs/photography/frame-masks/${key}.png`).extractChannel('red').blur(4))
  const photo = await onWhite(layerOf(original))
  for (const frame of otherFrames(key)) {
    const made = await onWhite('public' + getFabricView(target(key), undefined, frame).framed)
    let outside = 0, most = 0, changed = 0
    for (let i = 0; i < info.width * info.height; i += 1) {
      const at = i * photo.info.channels
      const gap = Math.max(...[0, 1, 2].map(c => Math.abs(photo.data[at + c] - made.data[at + c])))
      if (mask[i * info.channels] === 0) { outside += gap; most = Math.max(most, gap) } else changed = Math.max(changed, gap)
    }
    expect(outside / (info.width * info.height), `${key} ${frame}`).toBeLessThan(.6)
    expect(most, `${key} ${frame}`).toBeLessThan(26)
    expect(changed, `${key} ${frame}`).toBeGreaterThan(40)
  }
})
