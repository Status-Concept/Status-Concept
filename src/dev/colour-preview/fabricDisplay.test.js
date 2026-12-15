import { it, expect } from 'vitest'
import sharp from 'sharp'
import { fabricDisplay, sampleRGB } from './fabricDisplay'
import { colourConfigurations } from './variants'
import { fabrics } from '../../data/fabrics'

it.each(fabrics)('uses the channel means of the actual $name sample', async fabric => {
  const { channels } = await sharp('public' + fabric.image).stats()
  expect(sampleRGB[fabric.name]).toEqual(channels.slice(0, 3).map(c => Math.round(c.mean)))
})

it('does not style unprepared views or an unknown finish', () => {
  expect(fabricDisplay(undefined, { name: 'Sooty' })).toBeNull()
  expect(fabricDisplay(colourConfigurations[0], null)).toBeNull()
  expect(fabricDisplay(colourConfigurations[0], { name: 'Unknown' })).toBeNull()
})

it.each(colourConfigurations)('matches the $key midtones to all its swatches with a common frame', async model => {
  const first = fabricDisplay(model, model.colours[0])
  const read = url => sharp('src/dev/colour-preview/images/' + url.split('/').pop())
    .resize(384, 240, { fit: 'fill' }).removeAlpha().raw().toBuffer()
  const base = await read(first.neutral)
  const light = await read(first.light)
  const levels = []
  for (let i = 0; i < base.length; i += 3) {
    if (light[i + 1] - base[i + 1] > 34) levels.push(0.2126 * base[i] + 0.7152 * base[i + 1] + 0.0722 * base[i + 2])
  }
  expect(levels.length).toBeGreaterThan(3000)
  for (const colour of model.colours) {
    const { neutral, light: reference, curves } = fabricDisplay(model, colour)
    expect(neutral).toBe(first.neutral)
    expect(reference).toBe(first.light)
    curves.forEach((curve, channel) => {
      const table = curve.split(' ').map(Number)
      expect(table.every((v, i) => v >= 0 && v <= 1 && (!i || v >= table[i - 1]))).toBe(true)
      const mean = levels.reduce((sum, level) => sum + table[Math.round(level / 5)] * 255, 0) / levels.length
      expect(Math.abs(mean - sampleRGB[colour.name][channel]), colour.name).toBeLessThan(5)
    })
  }
})
