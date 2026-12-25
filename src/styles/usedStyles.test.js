// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const files = readdirSync('src', { recursive: true }).map(file => 'src/' + file.replaceAll('\\', '/'))
const read = list => list.map(file => readFileSync(file, 'utf8')).join('\n')
const isDevelopment = file => file.startsWith('src/dev/')
const components = files.filter(file => /\.jsx?$/.test(file) && !/\.test\.|\.generated\./.test(file) && !isDevelopment(file))
const sheets = files.filter(file => file.endsWith('.css') && !isDevelopment(file))
// The first screen in the file of a page is drawn and hidden by these two.
const code = read([...components, 'scripts/opening-pages.mjs', 'public/opening.js'])

// Everything between quotes is a candidate: a class can come from a variable or from a part of a longer name.
const quoted = [...code.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)].map(match => match[1] ?? match[2] ?? match[3]).join(' ')
const words = new Set(quoted.match(/[A-Za-z_][\w-]*/g))
const beginnings = code.split('\n').filter(line => /class(Name|List)/.test(line))
  .flatMap(line => [...line.matchAll(/([A-Za-z][\w-]*-)\$\{/g)].map(match => match[1])).filter(name => name !== 'product-')
const endings = code.split('\n').filter(line => /class(Name|List)/.test(line))
  .flatMap(line => [...line.matchAll(/(?:\}|\+ ?['"`])(-[a-z][\w-]*)/g)].map(match => match[1]))
const isUsed = name => words.has(name) || beginnings.some(beginning => name.startsWith(beginning))
  || endings.some(ending => name.endsWith(ending) && words.has(name.slice(0, -ending.length)))
const namesOf = (css, mark) => {
  const selectors = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '{}').replace(/\[[^\]]*\]/g, '')
  return [...new Set([...selectors.matchAll(new RegExp(`\\${mark}([A-Za-z_][\\w-]*)`, 'g'))].map(match => match[1]))]
}

it.each(sheets)('has no style for a class that no page uses: %s', file => {
  expect(namesOf(readFileSync(file, 'utf8'), '.').filter(name => !isUsed(name))).toEqual([])
})

it('styles only ids that a component writes', () => {
  const ids = new Set([...code.matchAll(/\bid=(?:"([^"]+)"|\{['"`]([^'"`]+))/g)].map(match => match[1] || match[2]))
  const styled = sheets.flatMap(file => namesOf(readFileSync(file, 'utf8'), '#'))
  expect(styled.filter(id => id !== 'root' && !ids.has(id))).toEqual([])
})

it('moves things only with animations that exist', () => {
  const css = read(sheets)
  const animations = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(match => match[1])
  const asked = [...css.matchAll(/animation(?:-name)?:\s*([a-z][\w-]*)/gi)].map(match => match[1]).filter(name => name !== 'none')
  expect(asked.filter(name => !animations.includes(name))).toEqual([])
  expect(animations.filter(name => !asked.includes(name))).toEqual([])
})

it('writes no class name that has no style', () => {
  const styled = new Set(namesOf(read(files.filter(file => file.endsWith('.css'))), '.'))
  const written = [...code.matchAll(/className="([^"]*)"/g)].flatMap(match => match[1].split(/\s+/)).filter(Boolean)
  expect([...new Set(written)].filter(name => !styled.has(name))).toEqual([])
})

it('uses every variable it defines, and defines every variable it uses', () => {
  const css = read(sheets)
  const defined = new Set([...css.matchAll(/(?:^|[;{\s])(--[a-z][\w-]*)\s*:/gi)].map(match => match[1]))
  expect([...defined].filter(name => !css.includes(`var(${name}`) && !code.includes(name))).toEqual([])
  const asked = new Set([...(css + code).matchAll(/var\((--[a-z][\w-]*)\)/gi)].map(match => match[1]))
  expect([...asked].filter(name => !defined.has(name) && !code.includes(`'${name}'`))).toEqual([])
})
