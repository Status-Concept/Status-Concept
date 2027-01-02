import { readFileSync, readdirSync } from 'node:fs'
import { beforeEach, expect, it, vi } from 'vitest'
import { showMeasures } from './page.js'
import { products } from './products.js'
import { centimetres, sheet } from './sheet.js'

const sample = [
  { id: 'um', name: 'Conjunto Um', type: 'lounge', photo: 'foto', pieces: [['um:a', 'Sofá', 'um--a', 's'], ['um:b', 'Mesa; baixa', 'um--b', 'r']] },
  { id: 'dois', name: 'Cadeira Dois', type: 'dining', photo: 'foto', pieces: [], lengths: 's', known: '60 × 60 cm' },
  { id: 'tres', name: 'Chapéu Três', type: 'shade', photo: 'foto', pieces: [], lengths: 'hm', known: '300 × 300 cm' },
]
const open = (storage = window.localStorage) => {
  document.body.innerHTML = '<div id="root"></div>'
  const root = document.getElementById('root')
  showMeasures(root, { products: sample, logo: '/logo.png', picture: name => `/${name}.webp`, storage })
  const field = name => root.querySelector(`[aria-label="${name}"]`)
  const write = (name, value) => { field(name).value = value; field(name).dispatchEvent(new Event('input')); field(name).dispatchEvent(new Event('change')) }
  const press = name => [...root.querySelectorAll('button')].find(button => button.textContent === name).click()
  const finish = product => { write(`Referência: ${product}`, 'A1'); write(`Preço com IVA (€): ${product}`, '90') }
  const shown = () => [...root.querySelectorAll('article')].filter(card => !card.hidden).map(card => card.querySelector('h2').textContent)
  return { root, field, write, press, finish, shown, count: () => root.querySelector('strong').textContent, note: () => root.querySelector('[role=status]').textContent }
}
const lines = typed => sheet(sample, typed).trim().split('\r\n').slice(1)
beforeEach(() => window.localStorage.clear())

it('reads centimetres as people write them and refuses what cannot be a size', () => {
  expect(['82,5', ' 90 cm', '210.5', '5', '0,9', 'abc', '', undefined, '20000'].map(text => centimetres(text))).toEqual([82.5, 90, 210.5, undefined, undefined, undefined, undefined, undefined, undefined])
  expect(centimetres('6', 1)).toBe(6)
})

it('asks for the reference, the price and the lengths that are missing, and for nothing else', () => {
  const { root } = open()
  expect([...root.querySelectorAll('article')].map(card => [...card.querySelectorAll('input')].map(input => input.getAttribute('aria-label').split(':')[0]))).toEqual([
    ['Largura', 'Fundo', 'Altura', 'Altura do assento', 'Diâmetro', 'Altura', 'Referência', 'Preço com IVA (€)'],
    ['Referência', 'Preço com IVA (€)', 'Altura do assento'],
    ['Referência', 'Preço com IVA (€)', 'Altura máxima'],
  ])
  expect(root.querySelectorAll('textarea')).toHaveLength(0)
})

it('keeps the answers for the next visit and counts the finished products', () => {
  const first = open()
  expect(first.root.querySelector('.ms-send').disabled).toBe(true)
  first.finish('Cadeira Dois')
  expect(first.count()).toBe('0 de 3')
  first.write('Altura do assento: Cadeira Dois', '45')
  expect(first.count()).toBe('1 de 3')
  first.finish('Conjunto Um')
  for (const [name, value] of [['Largura', '210'], ['Fundo', '90'], ['Altura', '70'], ['Altura do assento', '42']]) first.write(`${name}: Conjunto Um, Sofá`, value)
  first.write('Diâmetro: Conjunto Um, Mesa; baixa', '60')
  expect(first.count()).toBe('1 de 3')
  first.write('Altura: Conjunto Um, Mesa; baixa', '40')
  expect(first.count()).toBe('2 de 3')
  const again = open()
  expect(again.field('Largura: Conjunto Um, Sofá').value).toBe('210')
  expect(again.field('Preço com IVA (€): Cadeira Dois').value).toBe('90')
  expect(again.count()).toBe('2 de 3')
  expect(again.root.querySelector('.ms-send').disabled).toBe(false)
})

it('marks a size in metres and says what to write', () => {
  const { field, write, note } = open()
  write('Largura: Conjunto Um, Sofá', '0,6')
  expect(field('Largura: Conjunto Um, Sofá').getAttribute('aria-invalid')).toBe('true')
  expect(note()).toMatch(/centímetros/)
})

it('says so when the browser keeps nothing', () => {
  const { write, note } = open({ getItem: () => 'not json', setItem: () => { throw new Error('full') } })
  write('Largura: Conjunto Um, Sofá', '60')
  expect(note()).toMatch(/não está a guardar/)
})

it('filters by kind, by name and by what is left', () => {
  const { root, press, finish, write, shown } = open()
  press('Refeições')
  expect(shown()).toEqual(['Cadeira Dois'])
  finish('Cadeira Dois')
  write('Altura do assento: Cadeira Dois', '45')
  press('Por preencher')
  expect(shown()).toEqual(['Conjunto Um', 'Chapéu Três'])
  press('Tudo')
  const search = root.querySelector('input[type=search]')
  search.value = 'sofa'
  search.dispatchEvent(new Event('input'))
  expect(shown()).toEqual(['Conjunto Um'])
})

it('writes a file with the answers, a line for the product and one for each piece', () => {
  expect(lines({ um: { ref: '=1+1', price: '1200' }, 'um:a': { w: '210', d: '5', s: '42' }, 'um:b': { w: '60,5', s: '9' }, dois: { h: '80', s: '45' } })).toEqual([
    "um;Conjunto Um;;'=1+1;1200;;;;",
    'um:a;Conjunto Um;Sofá;;;210;;;42',
    'um:b;Conjunto Um;"Mesa; baixa";;;60,5;60,5;;',
    'dois;Cadeira Dois;;;;;;;45',
  ])
  // What an earlier version of the page asked for, and somebody may still have written down.
  expect(lines({ um: { sold: 'não', notes: 'x' }, 'um:a': { p: '3' } })).toEqual([])
})

it('shares the file on a phone and downloads it on a computer', () => {
  const share = vi.fn().mockResolvedValue()
  vi.stubGlobal('matchMedia', query => ({ matches: query === '(pointer: coarse)' }))
  Object.assign(navigator, { share, canShare: () => true })
  const page = open()
  page.write('Largura: Conjunto Um, Sofá', '60')
  page.press('Enviar')
  expect(share.mock.calls[0][0].files[0].name).toBe('produtos-statvs.csv')
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  URL.createObjectURL = vi.fn(() => 'blob:file')
  URL.revokeObjectURL = vi.fn()
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  page.press('Enviar')
  expect(click).toHaveBeenCalledOnce()
  expect(page.note()).toMatch(/produtos-statvs\.csv/)
  click.mockRestore()
  delete navigator.share
  delete navigator.canShare
  vi.unstubAllGlobals()
})

it('has every picture it names and no other, and each product and piece once', () => {
  const named = new Set(products.flatMap(({ photo, pieces }) => [photo, ...pieces.map(([, , view]) => view)].filter(Boolean)))
  expect(readdirSync('src/measures/pictures').map(file => file.replace('.webp', '')).sort()).toEqual([...named].sort())
  const keys = products.flatMap(({ id, pieces }) => [id, ...pieces.map(([key]) => key)])
  expect(new Set(keys).size).toBe(keys.length)
})

it('stays out of search engines and leads to no other page', () => {
  expect(readFileSync('medidas/index.html', 'utf8')).toContain('noindex')
  expect(open().root.querySelectorAll('a')).toHaveLength(0)
})
