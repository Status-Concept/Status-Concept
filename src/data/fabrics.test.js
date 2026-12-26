import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { fabricOptionsByModel, fabrics, ropes, finishLibrary } from './fabrics'
import { fabricSrcSet } from '../utils/imageVariants'

it('keeps the approved brief separate from unrelated supplier finishes', () => {
  expect(fabrics.map(finish => finish.name).sort()).toEqual(['Lead Chine', 'Lungo 002', 'Nature Grey', 'Savane Whisper', 'Sooty'].sort())
  expect(ropes.map(finish => finish.name)).toEqual([
    'Ivory White', 'Cookie', 'Light Grey', 'Sooty', 'Ivory', 'Biscuit', 'Brown', 'Olive Green', 'Orange Sunset', 'Blue Grey', 'Mid Grey', 'Carbon', 'Carbon Grey',
  ])
  expect(finishLibrary.base.map(finish => finish.name)).toEqual(['White', 'Charcoal', 'Permateak', 'Beige'])
  expect(finishLibrary.base.filter(finish => finish.study).map(finish => finish.name)).toEqual(['Beige'])
  for (const { example } of finishLibrary.base) {
    for (const file of [example, ...[400, 800].map(width => example.replace('.webp', `-w${width}.webp`))]) expect(existsSync(`public${file}`), file).toBe(true)
  }
  expect(finishLibrary.top.map(finish => [finish.name, finish.key])).toEqual([
    ['Snow Mountain', 'snow-mountain'], ['Armani Grey', 'armani-grey'],
    ['Australia Sandstone', 'australia-sandstone'], ['Beige Cement', 'beige-cement'],
  ])
  for (const finish of finishLibrary.top) expect(existsSync(`public${finish.image}`), finish.name).toBe(true)
  expect(finishLibrary.base.every(finish => finish.material === 'Aluminium' && !finish.image && !finish.models)).toBe(true)
  // Notes between the showroom and its suppliers stay out of the library.
  for (const finish of [...finishLibrary.base, ...fabrics, ...ropes]) for (const note of ['grade', 'availableOn', 'supplier']) expect(finish, finish.name).not.toHaveProperty(note)
  expect(fabrics.find(finish => finish.name === 'Lead Chine')).toMatchObject({ manufacturer: 'Sunbrella', range: 'Solids', code: '3756', source: 'https://sunbrella.dickson-constant.com/en/solids-lead-chine-3756.html' })
  expect(fabrics.find(finish => finish.name === 'Sooty')).toMatchObject({ manufacturer: 'Sunbrella', range: 'Solids', code: '3758' })
  expect(fabrics.find(finish => finish.name === 'Savane Whisper')).toMatchObject({ manufacturer: 'Sunbrella', range: 'Savane', code: 'J349' })
  expect(fabrics.filter(finish => finish.image).map(finish => finish.name)).toEqual(['Lead Chine', 'Sooty', 'Nature Grey', 'Savane Whisper', 'Lungo 002'])
  for (const finish of fabrics.filter(finish => finish.image)) expect(existsSync(`public${finish.image}`), finish.name).toBe(true)
  expect(fabrics.find(finish => finish.name === 'Nature Grey')).toMatchObject({ range: 'Natté', code: '10040', image: '/materials/sunbrella/nature-grey-10040.webp', source: 'https://sunbrella.dickson-constant.com/en/natte-nature-grey-10040.html' })
  expect(ropes.filter(finish => finish.askReference).map(finish => finish.name)).toEqual(['Biscuit', 'Carbon Grey'])
  expect(ropes.filter(finish => !finish.image).map(finish => finish.name)).toEqual(['Carbon Grey'])
})

it('shows each sized rope colour with responsive swatches', () => {
  const sized = ropes.filter(finish => finish.sizes)
  expect(sized.map(finish => finish.name)).toEqual(['Ivory White', 'Cookie', 'Light Grey', 'Sooty'])
  for (const finish of sized) {
    expect(finish.sizes.map(size => size.mm)).toEqual(finish.name === 'Light Grey' ? [6, 10, 30] : [10, 30])
    expect(finish.image).toBe(finish.sizes[0].image)
    for (const { image } of finish.sizes) {
      expect(image).toMatch(/^\/materials\/rope\/[a-z-]+-rope-(6|10|30)mm\.webp$/)
      for (const file of [image, ...[400, 224, 64].map(width => image.replace('.webp', `-w${width}.webp`))]) expect(existsSync(`public${file}`), file).toBe(true)
    }
  }
})

it('shows each rope drawn from a showroom sample, with only what its label states', () => {
  const samples = ropes.filter(finish => finish.sample)
  expect(samples.map(({ name, material, mm }) => [name, material, mm])).toEqual([
    ['Ivory', undefined, undefined], ['Biscuit', undefined, undefined], ['Brown', 'Polyester', 6], ['Olive Green', 'Olefin', 6],
    ['Orange Sunset', 'Olefin', 6], ['Blue Grey', undefined, undefined], ['Mid Grey', 'Olefin', undefined], ['Carbon', 'Olefin', 6],
  ])
  for (const image of [...samples.map(finish => finish.image), '/materials/rope/light-grey-rope-6mm.webp']) {
    for (const entry of fabricSrcSet(image).split(', ')) {
      const file = entry.split(' ')[0]
      expect(existsSync(`public${file}`), file).toBe(true)
    }
  }
})

it('preserves every specified fabric combination plus universal Lead Chine without adding excluded models', () => {
  expect(fabricOptionsByModel).toEqual({
    berlin: ['Lead Chine', 'Sooty', 'Nature Grey'],
    sicily: ['Savane Whisper', 'Lungo 002', 'Lead Chine'],
    luanda: ['Lead Chine', 'Nature Grey', 'Sooty'],
    antigua: ['Lead Chine', 'Nature Grey'],
    oxford: ['Savane Whisper', 'Lead Chine'],
    bali: ['Lead Chine', 'Nature Grey', 'Sooty'],
    gibraltar: ['Lead Chine', 'Nature Grey', 'Sooty'],
    crete: ['Lead Chine'],
    miami: ['Lead Chine', 'Nature Grey', 'Sooty'],
  })
})
