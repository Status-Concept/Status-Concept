import { expect, it } from 'vitest'
import { glatzDetails } from './glatzDetails'
import { shadeModels } from './shadeModels'

const sides = text => text.match(/\d+(?:\.\d+)?/g).map(Number)

it('gives each parasol the largest canopy of each shape that the maker lists', () => {
  expect(shadeModels.find(({ id }) => id === 'glatz-alu-twist').largest).toEqual({ round: 'Dia. 330cm', square: '240x240cm', rectangular: '250x200cm' })
  for (const { id, largest } of shadeModels) {
    const listed = (glatzDetails[id]?.sizeOptions || []).map(size => size.dimensions)
    for (const [shape, size] of Object.entries(largest)) {
      expect(listed, id).toContain(size)
      const same = listed.filter(other => (shape === 'round') === other.startsWith('Dia.') && (shape === 'round' || (sides(other)[0] === sides(other)[1]) === (shape === 'square')))
      const area = ([a, b = a]) => a * b
      expect(Math.max(...same.map(other => area(sides(other)))), `${id} ${shape}`).toBe(area(sides(size)))
    }
    // A canopy that is larger than the text of the model says would contradict its own page.
    const most = (glatzDetails[id]?.tagline || '').match(/[Uu]p to (\d{3}) ?(?:cm|centimetres)/)
    if (most) expect(Math.max(...Object.values(largest).flatMap(sides)), id).toBeLessThanOrEqual(Number(most[1]))
  }
})
