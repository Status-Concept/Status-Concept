// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { ANSWERS, PIECES, WRITTEN, byImportance, factsFromSheet, keepAnswers, readSheet, sheetIds, writeSheet } from './product-facts.mjs'
import { productFacts } from '../src/data/productFacts.generated.js'
import { publicSearchProducts } from '../src/data/productCatalog'
import { pageProduct } from '../src/data/productPages'
import { dimensionColumns } from '../src/utils/dimensions'

const line = (id, falta, answers = {}) => ({ id, nome: 'Peça ' + id, categoria: 'lounge', pagina: `/pt/product/${id}/`, falta, ...answers })

it('reads back what it writes, with accents, quotes, semicolons and more than one line in a cell', () => {
  const rows = [line('duna', 'medidas', { peca: 'Sofá; canto', largura_cm: '220', descricao_pt: 'Diz "olá"\r\ne continua' })]
  const [row] = readSheet(writeSheet(rows))
  expect(row).toMatchObject(rows[0])
  expect(Object.keys(row)).toEqual([...WRITTEN, ...ANSWERS])
})

it('keeps every answer when the list of what is missing is written again', () => {
  const filled = [
    line('duna', 'medidas, materiais', { peca: 'Sofá', largura_cm: '220', fonte: 'showroom' }),
    line('duna', 'medidas, materiais', { peca: 'Mesa', largura_cm: '90' }),
    line('athens', 'medidas', { largura_cm: '180' }),
    line('seville', 'medidas'),
  ]
  const again = readSheet(writeSheet(keepAnswers([line('duna', 'materiais'), line('seville', 'medidas'), line('zagreb', 'medidas')], readSheet(writeSheet(filled)))))
  const answers = id => again.filter(row => row.id === id).map(row => [row.falta, row.peca, row.largura_cm])
  expect(answers('duna')).toEqual([['materiais', 'Sofá', '220'], ['materiais', 'Mesa', '90']])
  // Nothing is missing on this page any more, because of this very answer.
  expect(answers('athens')).toEqual([['', '', '180']])
  expect(answers('seville')).toEqual([['medidas', '', '']])
  expect(answers('zagreb')).toEqual([['medidas', '', '']])
})

it('keeps a column that somebody added to the sheet', () => {
  const [row] = readSheet(writeSheet(keepAnswers([line('duna', 'medidas')], [line('duna', 'medidas', { notas: 'ver com a fábrica' })])))
  expect(row.notas).toBe('ver com a fábrica')
})

it('reads the sheet of the project', () => {
  const rows = readSheet(readFileSync('docs/product-facts.csv', 'utf8'))
  expect(rows).not.toEqual([])
  expect(rows.filter(row => !row.id || !row.pagina)).toEqual([])
})

it('turns the answers into measurements and seats, and nothing else', () => {
  const rows = readSheet(writeSheet([
    line('duna', 'medidas', { peca: 'sofá', largura_cm: '220', profundidade_cm: '90,5', altura_cm: '70', altura_assento_cm: '42', lugares: '5', fonte: 'showroom' }),
    line('duna', 'medidas', { peca: 'Mesa de centro', largura_cm: '100' }),
    line('athens', 'medidas', { largura_cm: '180' }),
    line('bern', 'medidas', { lugares: '8' }),
    line('seville', 'medidas', { materiais: 'teca' }),
  ]))
  expect(factsFromSheet(rows)).toEqual({ problems: [], facts: {
    duna: { seats: 5, dims: [{ piece: 'Sofa', ptPiece: 'Sofá', w: '220cm', d: '90.5cm', h: '70cm', sh: '42cm' }, { piece: 'Coffee table', ptPiece: 'Mesa de centro', w: '100cm' }] },
    athens: { dims: [{ w: '180cm' }] },
    bern: { seats: 8 },
  } })
})

it('says which line of the sheet cannot be used, and why', () => {
  const { problems } = factsFromSheet([
    line('duna', 'medidas', { peca: 'Coisa', largura_cm: '220' }),
    line('athens', 'medidas', { largura_cm: 'cerca de 180' }),
    line('bern', 'medidas', { lugares: '6-8' }),
    line('luanda', 'medidas', { largura_cm: '100' }),
    line('luanda', 'medidas', { largura_cm: '200' }),
    line('oxford', 'medidas', { altura_cm: '0' }),
  ])
  expect(problems.map(text => text.match(/^Linha (\d+)/)[1])).toEqual(['2', '3', '4', '6', '7'])
  expect(problems[1]).toContain('"cerca de 180" em largura_cm')
})

it('asks first for the measurements, and first of all for the pieces on the homepage', () => {
  const sorted = byImportance([line('x', 'materiais'), { ...line('y', 'medidas'), categoria: 'tables' }, line('z', 'medidas'), line('tahiti-2', 'medidas'), line('z', 'medidas', { peca: 'Mesa' })])
  expect(sorted.map(row => row.id)).toEqual(['tahiti-2', 'z', 'z', 'y', 'x'])
})

it('keeps the sheet and the site together', () => {
  const rows = readSheet(readFileSync('docs/product-facts.csv', 'utf8'))
  const known = sheetIds(publicSearchProducts)
  expect(factsFromSheet(rows, known)).toEqual({ problems: [], facts: productFacts })
  // An id that no product has would take an answer nowhere.
  expect(rows.map(row => row.id).filter(id => !known.has(id))).toEqual([])
  // A product that is new or lost its size is asked for: run scripts/export-missing-product-facts.mjs.
  const asked = new Set(rows.map(row => row.id))
  const unmeasured = [...known].filter(id => {
    const product = publicSearchProducts.some(item => item.id === id) ? pageProduct(id) : { dims: [] }
    return !dimensionColumns(product).length && !product.sizeOptions?.length
  })
  expect(unmeasured.length).toBeGreaterThan(0)
  expect(unmeasured.filter(id => !asked.has(id))).toEqual([])
  expect(rows.map(row => row.id)).toEqual(byImportance(rows).map(row => row.id))
  expect(new Set(Object.values(PIECES)).size).toBe(Object.keys(PIECES).length)
})

it('refuses an answer for a piece the site does not have', () => {
  const rows = [line('duna', '', { largura_cm: '220' }), line('dunna', '', { largura_cm: '220' })]
  const { facts, problems } = factsFromSheet(rows, sheetIds([{ id: 'duna' }]))
  expect(Object.keys(facts)).toEqual(['duna'])
  expect(problems).toEqual(['Linha 3, Peça dunna: não há nenhuma peça com o id "dunna".'])
  expect([...sheetIds([{ id: 'bali', finishes: [{ key: 'single' }, { key: 'double', measuredAs: 'bali-double' }] }])]).toEqual(['bali', 'bali-double'])
})
