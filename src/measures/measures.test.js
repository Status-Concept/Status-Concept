import { readFileSync, readdirSync } from 'node:fs'
import { beforeEach, expect, it, vi } from 'vitest'
import { showMeasures } from './page.js'
import { products } from './pieces.js'
import { centimetres, KEPT, sheet } from './sheet.js'

const sample = [
  { name: 'Conjunto "Um"', type: 'lounge', photo: 'foto', pieces: [['um:a', 'Sofá', 'um--a'], ['um:b', 'Mesa; baixa', 'um--b', 1]] },
  { name: 'Cadeira Dois', type: 'dining', photo: 'foto', pieces: [['dois:a', '', 'dois--a']] },
]
const open = (storage = window.localStorage) => {
  document.body.innerHTML = '<div id="root"></div>'
  const root = document.getElementById('root')
  showMeasures(root, { products: sample, logo: '/logo.png', picture: name => `/${name}.webp`, storage })
  const field = name => root.querySelector(`input[aria-label="${name}"]`)
  const write = (name, value) => { field(name).value = value; field(name).dispatchEvent(new Event('input')); field(name).dispatchEvent(new Event('change')) }
  const press = name => [...root.querySelectorAll('button')].find(button => button.textContent === name).click()
  const shown = () => [...root.querySelectorAll('article')].filter(card => !card.hidden).map(card => card.querySelector('h2').textContent)
  return { root, field, write, press, shown }
}
beforeEach(() => window.localStorage.clear())

it('reads centimetres as people write them and refuses what cannot be a size', () => {
  expect(['82,5', ' 90 cm', '210.5', '5', '0,9', 'abc', '', undefined, '20000'].map(centimetres)).toEqual([82.5, 90, 210.5, undefined, undefined, undefined, undefined, undefined, undefined])
})

it('keeps what was typed for the next visit and counts the finished pieces', () => {
  const first = open()
  expect(first.root.querySelector('.ms-send').disabled).toBe(true)
  first.write('Largura em centímetros: Conjunto \\"Um\\", Sofá', '210')
  expect(first.root.querySelector('strong').textContent).toBe('0 de 3')
  first.write('Diâmetro em centímetros: Conjunto \\"Um\\", Mesa; baixa', '60')
  expect(first.root.querySelector('strong').textContent).toBe('1 de 3')
  const again = open()
  expect(again.field('Largura em centímetros: Conjunto \\"Um\\", Sofá').value).toBe('210')
  expect(again.root.querySelector('strong').textContent).toBe('1 de 3')
  expect(again.root.querySelector('.ms-send').disabled).toBe(false)
})

it('marks a size in metres and says what to write', () => {
  const { root, field, write } = open()
  write('Largura em centímetros: Cadeira Dois', '0,6')
  expect(field('Largura em centímetros: Cadeira Dois').getAttribute('aria-invalid')).toBe('true')
  expect(root.querySelector('[role=status]').textContent).toMatch(/centímetros/)
})

it('says so when the browser keeps nothing', () => {
  const { root, write } = open({ getItem: () => 'not json', setItem: () => { throw new Error('full') } })
  write('Largura em centímetros: Cadeira Dois', '60')
  expect(root.querySelector('[role=status]').textContent).toMatch(/não está a guardar/)
})

it('filters by kind, by name and by what is left', () => {
  const { root, write, press, shown } = open()
  press('Refeições')
  expect(shown()).toEqual(['Cadeira Dois'])
  write('Largura em centímetros: Cadeira Dois', '60')
  write('Fundo em centímetros: Cadeira Dois', '62')
  press('Por preencher')
  expect(shown()).toEqual(['Conjunto "Um"'])
  press('Tudo')
  const search = root.querySelector('input[type=search]')
  search.value = 'sofa'
  search.dispatchEvent(new Event('input'))
  expect(shown()).toEqual(['Conjunto "Um"'])
})

it('writes a file with only the measured pieces', () => {
  const text = sheet(sample, { 'um:b': { w: '60,5' }, 'um:a': { d: '5' }, 'dois:a': { w: '60', d: '62' } })
  expect(text).toBe('\ufeffid;produto;peca;largura_cm;fundo_cm\r\num:b;"Conjunto ""Um""";"Mesa; baixa";60,5;60,5\r\ndois:a;Cadeira Dois;Cadeira Dois;60;62\r\n')
})

it('shares the file on a phone and downloads it on a computer', async () => {
  const share = vi.fn().mockResolvedValue()
  vi.stubGlobal('matchMedia', query => ({ matches: query === '(pointer: coarse)' }))
  Object.assign(navigator, { share, canShare: () => true })
  const phone = open()
  phone.write('Largura em centímetros: Cadeira Dois', '60')
  phone.press('Enviar')
  expect(share.mock.calls[0][0].files[0].name).toBe('medidas-statvs.csv')
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  URL.createObjectURL = vi.fn(() => 'blob:file')
  URL.revokeObjectURL = vi.fn()
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  phone.press('Enviar')
  expect(click).toHaveBeenCalledOnce()
  expect(phone.root.querySelector('[role=status]').textContent).toMatch(/medidas-statvs\.csv/)
  click.mockRestore()
  delete navigator.share
  delete navigator.canShare
  vi.unstubAllGlobals()
})

it('has every picture it names and no other, and each piece once', () => {
  const named = new Set(products.flatMap(({ photo, pieces }) => [photo, ...pieces.map(([, , view]) => view)]))
  expect(readdirSync('src/measures/pictures').map(file => file.replace('.webp', '')).sort()).toEqual([...named].sort())
  const keys = products.flatMap(({ pieces }) => pieces.map(([key]) => key))
  expect(new Set(keys).size).toBe(keys.length)
})

it('stays out of search engines and leads to no other page', () => {
  expect(readFileSync('medidas/index.html', 'utf8')).toContain('noindex')
  expect(open().root.querySelectorAll('a')).toHaveLength(0)
  expect(window.localStorage.getItem(KEPT)).toBe(null)
})
