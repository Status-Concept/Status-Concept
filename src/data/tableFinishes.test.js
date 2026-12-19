import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { aluminium, ceramic, tableChoice, tableModels } from './tableFinishes'
import { bespokeMessage, selectionFromProduct } from '../utils/bespoke'
import { selectionLine, terraceItem } from '../utils/terrace'

it.each([...tableModels.keys()])('keeps frame and ceramic choices for %s across saved items and enquiries', id => {
  const images = new Set()
  for (const frame of aluminium) {
    for (const top of ceramic) {
      const params = new URLSearchParams({ piece: id, frame: frame.code, top: top.code })
      const choice = tableChoice(id, params)
      images.add(choice.image)
      for (const path of [frame.image, top.image, choice.image, ...[400,800].map(w => choice.image.replace('.webp','-w'+w+'.webp'))]) {
        expect(existsSync('public' + path), path).toBe(true)
      }
      const saved = terraceItem({
        product: { id }, frame: frame.name, top: top.code, image: choice.image,
        configuration: [top.name, top.pt]
      })
      expect(tableChoice(id, new URL(saved.route, 'https://statusconcept.site').searchParams)).toEqual(choice)
      const selection = selectionFromProduct(params, {})
      expect(selection).toEqual({ piece: id, base: frame.name, top: top.code })
      for (const pt of [false,true]) {
        const message = bespokeMessage(new URLSearchParams({ bespoke: '1', ...selection }), pt)
        expect(message).toContain(frame.code)
        expect(message).toContain(pt ? top.pt : top.name)
        expect(selectionLine(saved, pt)).toContain(pt ? top.pt : top.name)
      }
    }
  }
  expect(images.size).toBe(20)
})

it('offers the five confirmed aluminium finishes in the confirmed order', () => {
  expect(aluminium.map(finish => [finish.code, finish.name, finish.pt])).toEqual([
    ['PW1', 'Permateak', 'Permateak'], ['P1', 'Charcoal', 'Antracite'], ['P2', 'White', 'Branco'],
    ['P3', 'Matte Black', 'Preto mate'], ['P4', 'Beige', 'Bege'],
  ])
  expect(ceramic.map(top => top.name)).toEqual(['Snow Mountain', 'Armani Grey', 'Australia Sandstone', 'Beige Cement'])
  for (const id of tableModels.keys()) {
    expect(tableChoice(id, new URLSearchParams('frame=Black')).frame.code).toBe('P3')
    expect(tableChoice(id, new URLSearchParams('frame=P10')).frame.code).toBe(tableModels.get(id).frame)
  }
})

it('rejects unknown finish codes and limits the configurator to Lisbon and Florida dining tables', () => {
  const params = new URLSearchParams('frame=red&top=glass')
  expect([...tableModels.keys()]).toEqual(['local-product-2c87b088d9e8','florida-dining'])
  for (const id of tableModels.keys()) expect(tableChoice(id, params).original).toBe(true)
  expect(tableChoice('berlin', params)).toBeNull()
})
