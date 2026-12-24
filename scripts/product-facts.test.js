// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { ANSWERS, WRITTEN, keepAnswers, readSheet, writeSheet } from './product-facts.mjs'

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
