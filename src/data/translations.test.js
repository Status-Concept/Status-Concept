// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { translations } from './translations'

const plain = text => text.replaceAll('&amp;', '&').replaceAll('&apos;', "'").replaceAll('&gt;', '>').replaceAll('&nbsp;', ' ')
  .replace(/\\(['"])/g, '$1').replace(/\s+/g, ' ')
const source = readdirSync('src', { recursive: true, withFileTypes: true })
  .filter(file => file.isFile() && /\.jsx?$/.test(file.name) && !file.name.includes('.test.') && !file.name.startsWith('translations'))
  .map(file => plain(readFileSync(`${file.parentPath}/${file.name}`, 'utf8'))).join('\n')

// Made from the names of the fields in the product data.
const builtLabels = ['Sku', 'Heat Output', 'Cooking Area']

it('has no translation of a text that the site no longer writes', () => {
  // The whole text: between quotes, tags or braces, as the layer matches it.
  const written = key => new RegExp(`[>'"\`}{]\\s*${plain(key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[<'"\`{}]`).test(source)
  expect(Object.keys(translations).filter(key => !builtLabels.includes(key) && !written(key))).toEqual([])
})
