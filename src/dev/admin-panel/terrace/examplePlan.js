import { planPieces } from './pieces'

// What Ana Exemplo left on the terrace last time. It uses the pieces of the first list.
const placed = [
  ['sicily-modular-set', 0, 0, 0, 0], ['sicily-modular-set', 1, 110, 0, 0], ['sicily-modular-set', 1, 215, 0, 0], ['sicily-modular-set', 0, 320, 0, 1],
  ['sicily-modular-set', 1, 0, 110, 3], ['sicily-modular-set', 2, 320, 110, 0], ['tokyo-lounge', 3, 165, 165, 0], ['tokyo-lounge', 0, 180, 330, 2],
  ['tokyo-lounge', 0, 500, 345, 2], ['glatz-fortano', 0, 395, 195, 0],
]
export const examplePlan = {
  area: { width: 700, depth: 500 }, floor: 'stone', fabric: '', past: [],
  items: placed.map(([id, index, x, y, turn], place) => { const piece = planPieces(id).pieces[index]; return { ...piece, piece, id: place + 1, x, y, turn, flip: false } }),
}
