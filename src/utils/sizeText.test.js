import { expect, it } from 'vitest'
import { measureText, sizeText } from './sizeText'

it.each([
  ['Dia. 350cm', 'Ø 350 cm', 'Ø 350 cm'], ['300x300cm', '300 × 300 cm', '300 × 300 cm'],
  ['60 cm width', '60 cm wide', '60 cm de largura'], ['60cm Kamado Table', '60 cm Kamado table', 'Mesa Kamado de 60 cm'],
  ['27" Egg — 70cm Cabinet', '27" Kamado Egg · 70 cm cabinet', 'Kamado Egg de 27" · armário de 70 cm'],
  ['80 × 94.7 × 70 cm', '80 × 94.7 × 70 cm', '80 × 94,7 × 70 cm'], ['Large', 'Large', 'Large'], [undefined, '', ''],
])('writes the size %s in both languages', (value, en, pt) => {
  expect(sizeText(value)).toBe(en)
  expect(sizeText(value, true)).toBe(pt)
})

it('keeps the number of a measurement and corrects its units', () => {
  expect(measureText('70cm (D) x 83cm (W) - 0.581SqM')).toBe('70 cm (D) × 83 cm (W) - 0.581 m²')
  expect(measureText('57.5cm x 60mm', true)).toBe('57,5 cm × 60 mm')
})
