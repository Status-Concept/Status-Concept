// @vitest-environment node
import { expect, it } from 'vitest'
import { isHeavy, photographs, weightLimit } from './lighten-pictures.mjs'

it('keeps every photograph light enough for a page (node scripts/lighten-pictures.mjs)', async () => {
  const files = photographs()
  expect(files.length).toBeGreaterThan(3000)
  const heavy = []
  for (const file of files) if (await isHeavy(file)) heavy.push(file)
  expect(heavy).toEqual([])
}, 60000)

it('allows more only for the wide pictures of large screens', () => {
  expect(weightLimit(1440)).toBeLessThan(weightLimit(2560))
})
