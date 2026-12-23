import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { studioLayers } from './studioLayers'

// The build reads these files directly: one missing name would stop it or leave an empty picture.
it('names only cut-outs that exist, each with its small copies', () => {
  const missing = [...new Set(Object.values(studioLayers))].flatMap(layer => ['', '-w400', '-w800']
    .map(size => 'public/product-images/studio/' + layer + size + '.webp').filter(file => !existsSync(file)))
  expect(missing).toEqual([])
})

it('shows the repaired picture of an outdoor kitchen under both of its paths', () => {
  const id = 'teak-carbon-line-kamado-table'
  const paths = Object.keys(studioLayers).filter(path => path.endsWith('/' + id + '.webp') || path.endsWith('-' + id + '.webp'))
  expect(paths.length).toBeGreaterThan(0)
  for (const path of paths) expect(studioLayers[path], path).toBe('photo-' + id + '-1-v2')
})
