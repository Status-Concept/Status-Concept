import { readFileSync, readdirSync } from 'node:fs'
import { beforeEach, expect, it, vi } from 'vitest'
import { showMeasures } from './page.js'
import { products } from './products.js'
import { centimetres, isDone, sheet } from './sheet.js'

const sample = [
  { id: 'um', name: 'Conjunto Um', type: 'lounge', photo: 'foto', pieces: [['um:a', 'Sofá', 'um--a', 'sp'], ['um:b', 'Mesa; baixa', 'um--b', 'r']], materials: true },
  { id: 'dois', name: 'Cadeira Dois', type: 'dining', photo: 'foto', pieces: [['dois:a', '', 'dois--a', 's']], question: 'Tem braços?' },
  { id: 'tres', name: 'Chapéu Três', type: 'shade', photo: 'foto', pieces: [], known: '300 × 300 cm' },
]
const open = (storage = window.localStorage) => {
  document.body.innerHTML = '<div id="root"></div>'
  const root = document.getElementById('root')
  showMeasures(root, { products: sample, logo: '/logo.png', picture: name => `/${name}.webp`, storage })
  const field = name => root.querySelector(`[aria-label="${name}"]`)
  const write = (name, value) => { field(name).value = value; field(name).dispatchEvent(new Event('input')); field(name).dispatchEvent(new Event('change')) }
  const press = name => [...root.querySelectorAll('button')].find(button => button.textContent === name).click()
  const sold = (product, answer) => [...field(`Ainda se vende? ${product}`).querySelectorAll('button')].find(button => button.textContent === answer).click()
  const shown = () => [...root.querySelectorAll('article')].filter(card => !card.hidden).map(card => card.querySelector('h2').textContent)
  return { root, field, write, press, sold, shown, count: () => root.querySelector('strong').textContent, note: () => root.querySelector('[role=status]').textContent }
}
const lines = typed => sheet(sample, typed).trim().split('\r\n').slice(1)
beforeEach(() => window.localStorage.clear())

it('reads centimetres as people write them and refuses what cannot be a size', () => {
  expect(['82,5', ' 90 cm', '210.5', '5', '0,9', 'abc', '', undefined, '20000'].map(text => centimetres(text))).toEqual([82.5, 90, 210.5, undefined, undefined, undefined, undefined, undefined, undefined])
  expect(centimetres('6', 1)).toBe(6)
})

it('asks only for what is missing', () => {
  const { field } = open()
  expect(field('Materiais: Conjunto Um')).toBeTruthy()
  expect(field('Materiais: Cadeira Dois')).toBe(null)
  expect(field('Pessoas: Conjunto Um, Sofá')).toBeTruthy()
  expect(field('Fundo: Conjunto Um, Mesa; baixa')).toBe(null)
  expect(field('Tem braços?: Cadeira Dois')).toBeTruthy()
})

it('keeps the answers for the next visit and counts the finished products', () => {
  const first = open()
  expect(first.root.querySelector('.ms-send').disabled).toBe(true)
  first.sold('Conjunto Um', 'Sim')
  first.write('Largura: Conjunto Um, Sofá', '210')
  first.write('Fundo: Conjunto Um, Sofá', '90')
  expect(first.count()).toBe('0 de 3')
  first.write('Diâmetro: Conjunto Um, Mesa; baixa', '60')
  first.write('Preço com IVA (€): Chapéu Três', '1200')
  expect(first.count()).toBe('1 de 3')
  const again = open()
  expect(again.field('Largura: Conjunto Um, Sofá').value).toBe('210')
  expect(again.field('Preço com IVA (€): Chapéu Três').value).toBe('1200')
  expect(again.count()).toBe('1 de 3')
  expect(again.root.querySelector('.ms-send').disabled).toBe(false)
})

it('asks nothing else about a product that is no longer sold, and takes the answer back', () => {
  const { root, sold, count } = open()
  const rest = root.querySelectorAll('.ms-rest')[1]
  sold('Cadeira Dois', 'Não')
  expect([rest.hidden, count()]).toEqual([true, '1 de 3'])
  sold('Cadeira Dois', 'Não')
  expect([rest.hidden, count()]).toEqual([false, '0 de 3'])
  expect(isDone(sample[2], { tres: { sold: 'sim' } })).toBe(true)
})

it('marks a size in metres and says what to write', () => {
  const { field, write, note } = open()
  write('Largura: Cadeira Dois', '0,6')
  expect(field('Largura: Cadeira Dois').getAttribute('aria-invalid')).toBe('true')
  expect(note()).toMatch(/centímetros/)
})

it('says so when the browser keeps nothing', () => {
  const { write, note } = open({ getItem: () => 'not json', setItem: () => { throw new Error('full') } })
  write('Largura: Cadeira Dois', '60')
  expect(note()).toMatch(/não está a guardar/)
})

it('filters by kind, by name and by what is left', () => {
  const { root, press, sold, shown } = open()
  press('Refeições')
  expect(shown()).toEqual(['Cadeira Dois'])
  sold('Cadeira Dois', 'Não')
  press('Por preencher')
  expect(shown()).toEqual(['Conjunto Um', 'Chapéu Três'])
  press('Tudo')
  const search = root.querySelector('input[type=search]')
  search.value = 'sofa'
  search.dispatchEvent(new Event('input'))
  expect(shown()).toEqual(['Conjunto Um'])
})

it('writes a file with the answers, a line for the product and one for each piece', () => {
  expect(lines({ um: { sold: 'sim', materials: 'Teca; corda', notes: '=1+1' }, 'um:a': { w: '210', d: '5', s: '42', p: '3' }, 'um:b': { w: '60,5', p: '9' } })).toEqual([
    'um;Conjunto Um;;sim;;;;"Teca; corda";;;\'=1+1;;;;;',
    'um:a;Conjunto Um;Sofá;;;;;;;;;210;;;42;3',
    'um:b;Conjunto Um;"Mesa; baixa";;;;;;;;;60,5;60,5;;;',
  ])
  expect(lines({ dois: { sold: 'não' }, 'dois:a': { w: '60' } })).toEqual(['dois;Cadeira Dois;;não;;;;;;;;;;;;'])
})

it('shares the file on a phone and downloads it on a computer', () => {
  const share = vi.fn().mockResolvedValue()
  vi.stubGlobal('matchMedia', query => ({ matches: query === '(pointer: coarse)' }))
  Object.assign(navigator, { share, canShare: () => true })
  const page = open()
  page.write('Largura: Cadeira Dois', '60')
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
