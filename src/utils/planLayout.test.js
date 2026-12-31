import { expect, it } from 'vitest'
import { backs, freePlace, moved, outline, settled } from './planLayout'

const corner = { id: 0, kind: 0, x: 0, y: 0, turn: 0 }
const centre = { id: 1, kind: 1, x: 300, y: 0, turn: 0 }

it('turns the backs with the module, and gives the ottoman none', () => {
  expect(backs(corner)).toEqual([0, 3])
  expect(backs({ ...corner, turn: 1 })).toEqual([0, 1])
  expect(backs({ ...centre, turn: 2 })).toEqual([2])
  expect(backs({ kind: 2 })).toEqual([])
})

it('brings a dragged module against its neighbour, over it or close to it', () => {
  // The finger is already 15 cm over the corner module, or still 8 cm away from it.
  for (const x of [95, 118]) expect(settled([corner, centre], { ...centre, x, y: 4 })).toMatchObject({ x: 110, y: 0 })
  expect(settled([corner, centre], { ...centre, x: 200, y: 60 })).toMatchObject({ x: 200, y: 60 })
  // In the middle of the other one there is no near side.
  expect(settled([corner, centre, { ...corner, id: 2, x: 110 }, { ...corner, id: 3, y: 110 }, { ...corner, id: 4, x: 110, y: 110 }], { ...centre, x: 55, y: 55 })).toBeUndefined()
})

it('moves with the arrows exactly, or not at all', () => {
  const beside = { ...centre, x: 110 }
  expect(moved([corner, beside], { ...beside, x: 105 })).toBeUndefined()
  expect(moved([corner, beside], { ...beside, x: 115 })).toMatchObject({ x: 115 })
})

it('says the size of the whole arrangement', () => {
  const items = [corner]
  items.push(freePlace(items, 1, 1))
  expect(outline(items)).toEqual([215, 110])
  expect(outline([...items, { id: 2, kind: 2, x: 215, y: 110, turn: 0 }])).toEqual([325, 220])
})
