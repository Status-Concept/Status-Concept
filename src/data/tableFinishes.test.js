import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { aluminium, ceramic, tableChoice, tableModels } from './tableFinishes'
import { bespokeMessage, selectionFromProduct } from '../utils/bespoke'
import { selectionLine, terraceItem } from '../utils/terrace'

it.each([...tableModels.keys()])('keeps frame, ceramic and length choices for %s across saved items and enquiries', id => {
  const images = new Set()
  const { part, sizes } = tableModels.get(id)
  for (const size of sizes || [undefined]) {
    for (const frame of aluminium) {
      for (const top of ceramic) {
        const params = new URLSearchParams({ piece: id, ...(part && { part }), frame: frame.code, top: top.code, ...(size && { size: size.sku }) })
        const choice = tableChoice(id, params)
        expect(choice.size).toEqual(size)
        images.add(choice.image)
        for (const path of [frame.image, top.image, choice.image, ...[400,800].map(w => choice.image.replace('.webp','-w'+w+'.webp'))]) {
          expect(existsSync('public' + path), path).toBe(true)
        }
        const saved = terraceItem({
          product: { id }, part, frame: frame.name, top: top.code, image: choice.image,
          configuration: [top.name, top.pt], size: choice.size
        })
        expect(tableChoice(id, new URL(saved.route, 'https://statusconcept.site').searchParams)).toEqual(choice)
        const selection = selectionFromProduct(params, {})
        expect(selection).toEqual({ piece: part ? id + '-' + part : id, base: frame.name, top: top.code, ...(size && { size: size.sku }) })
        for (const pt of [false,true]) {
          const message = bespokeMessage(new URLSearchParams({ bespoke: '1', ...selection }), pt)
          expect(message).toContain(frame.code)
          expect(message).toContain(pt ? top.pt : top.name)
          expect(selectionLine(saved, pt)).toContain(pt ? top.pt : top.name)
          if (size) {
            expect(message).toContain(size.label + ' · ' + size.sku)
            expect(selectionLine(saved, pt)).toContain(size.label)
          }
        }
      }
    }
  }
  // One picture per finish: the length never changes the preview.
  expect(images.size).toBe(aluminium.length * ceramic.length)
})

it('offers every Lisbon and Florida length while keeping one picture per finish', () => {
  const lengths = id => tableModels.get(id).sizes.map(size => [size.cm, size.sku])
  expect(lengths('local-product-2c87b088d9e8')).toEqual([[166, 'ABA09.0002'], [226, 'ABA09.0003'], [284, 'ABA09.0004']])
  expect(lengths('florida-dining')).toEqual([[240, 'ABA21.0003'], [300, 'ABA21.0004']])
  expect(tableChoice('local-product-2c87b088d9e8', new URLSearchParams()).size.cm).toBe(226)
  expect(tableChoice('local-product-2c87b088d9e8', new URLSearchParams('size=ABA09.0004')).size.cm).toBe(284)
  for (const size of ['ABA09.0002', 'ABA09.0003', 'ABA09.0004']) {
    expect(tableChoice('local-product-2c87b088d9e8', new URLSearchParams('top=armani-grey&size=' + size)).image)
      .toBe('/product-images/studio/table-lisbon-226-PW1-armani-grey-v2.webp')
  }
  for (const size of ['240', '300']) {
    expect(tableChoice('florida-dining', new URLSearchParams('size=' + size)).image)
      .toBe('/product-images/studio/table-florida-240-P1-snow-mountain-v2.webp')
  }
  expect(tableChoice('florida-dining', new URLSearchParams()).size.cm).toBe(240)
  expect(tableChoice('florida-dining', new URLSearchParams('size=300')).size.sku).toBe('ABA21.0004')
  expect(tableChoice('florida-dining', new URLSearchParams('size=ABA09.0002')).size.cm).toBe(240)
  expect(tableChoice('local-product-7bd1a805d19d', new URLSearchParams('part=table')).size).toBeUndefined()
})

it('offers the five confirmed aluminium finishes in the confirmed order', () => {
  expect(aluminium.map(finish => [finish.code, finish.name, finish.pt])).toEqual([
    ['PW1', 'Permateak', 'Permateak'], ['P1', 'Charcoal', 'Antracite'], ['P2', 'White', 'Branco'],
    ['P3', 'Matte Black', 'Preto mate'], ['P4', 'Beige', 'Bege'],
  ])
  expect(ceramic.map(top => top.name)).toEqual(['Snow Mountain', 'Armani Grey', 'Australia Sandstone', 'Beige Cement'])
  for (const id of tableModels.keys()) {
    const part = tableModels.get(id).part ? '&part=table' : ''
    expect(tableChoice(id, new URLSearchParams('frame=Black' + part)).frame.code).toBe('P3')
    expect(tableChoice(id, new URLSearchParams('frame=P10' + part)).frame.code).toBe(tableModels.get(id).frame)
  }
})

it('rejects unknown finish codes and limits the configurator to the Lisbon, Florida and Laguna dining tables', () => {
  const params = new URLSearchParams('frame=red&top=glass')
  expect([...tableModels.keys()]).toEqual(['local-product-2c87b088d9e8','florida-dining','local-product-7bd1a805d19d'])
  for (const id of tableModels.keys()) {
    if (tableModels.get(id).part) params.set('part', 'table')
    expect(tableChoice(id, params).original).toBe(true)
  }
  // The Laguna set keeps its own page: only its table view offers the finishes.
  expect(tableChoice('local-product-7bd1a805d19d', new URLSearchParams('frame=P2'))).toBeNull()
  expect(tableChoice('berlin', params)).toBeNull()
})
