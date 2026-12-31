import { furnitureSizes } from '../data/furnitureSizes'

// The plan of the Sicily modules, in centimetres. The sizes are the ones of the measured drawings.
export const AREA = { width: 560, depth: 450 }
export const STEP = 5
export const modules = furnitureSizes['sicily-modular-set']
// The sides that have a back while the module is not turned, as its photograph shows: two on the corner, one on the
// centre, none on the ottoman. 0 is the top of the plan, and the others follow clockwise.
const BACKS = [[0, 3], [0], []]
// A piece that is dragged goes to the edge of its neighbour from this far, and never jumps further than the second.
const NEAR = 10
const REACH = 60

export const dims = ({ kind, turn = 0 }) => {
  const size = modules[kind]
  const pair = [parseInt(size.w, 10), parseInt(size.d, 10)]
  return turn % 2 ? pair.reverse() : pair
}

export const backs = ({ kind, turn = 0 }) => BACKS[kind].map(side => (side + turn) % 4).sort()

const clamp = (n, limit) => Math.min(limit, Math.max(0, Math.round(n / STEP) * STEP))
const inside = piece => {
  const [w, d] = dims(piece)
  return { ...piece, x: clamp(piece.x, AREA.width - w), y: clamp(piece.y, AREA.depth - d) }
}

const overlaps = (a, b) => {
  const [w, d] = dims(a)
  const [bw, bd] = dims(b)
  return a.x < b.x + bw && a.x + w > b.x && a.y < b.y + bd && a.y + d > b.y
}
const isFree = (items, piece) => !items.some(item => item.id !== piece.id && overlaps(item, piece))

/** The first free place for a new module, or nothing. */
export function freePlace(items, kind, id) {
  const [w, d] = dims({ kind })
  for (let y = 0; y + d <= AREA.depth; y += STEP) {
    for (let x = 0; x + w <= AREA.width; x += STEP) {
      const piece = { id, kind, x, y, turn: 0 }
      if (isFree(items, piece)) return piece
    }
  }
}

/** Exactly where it was asked, one step at a time. Nothing when another module is there. */
export function moved(items, piece) {
  const next = inside(piece)
  return isFree(items, next) ? next : undefined
}

/** Where a dragged or turned module comes to rest: against its neighbours, without covering them. */
export function settled(items, piece) {
  const target = inside(piece)
  const [w, d] = dims(target)
  const others = items.filter(item => item.id !== target.id)
  // Side by side with another module, or in line with it.
  const lines = {
    x: others.flatMap(item => [item.x - w, item.x + dims(item)[0], item.x, item.x + dims(item)[0] - w]),
    y: others.flatMap(item => [item.y - d, item.y + dims(item)[1], item.y, item.y + dims(item)[1] - d]),
  }
  const limits = { x: AREA.width - w, y: AREA.depth - d }
  const fits = (axis, value) => value >= 0 && value <= limits[axis]
  // Close to a line, the line is where the visitor meant. Anywhere else the shortest way wins.
  const cost = (axis, value) => {
    const distance = Math.abs(value - target[axis])
    if (distance > NEAR) return distance + NEAR
    return lines[axis].includes(value) ? distance / 100 : 1
  }
  let best
  for (const x of [target.x, ...lines.x].filter(value => fits('x', value))) {
    for (const y of [target.y, ...lines.y].filter(value => fits('y', value))) {
      const place = { ...target, x, y }
      const total = cost('x', x) + cost('y', y)
      if ((!best || total < best.total) && isFree(others, place)) best = { place, total }
    }
  }
  return best && best.total <= REACH ? best.place : undefined
}

/** The width and the depth that all the modules take together. */
export function outline(items) {
  const edges = (axis, side) => [Math.min(...items.map(item => item[axis])), Math.max(...items.map(item => item[axis] + dims(item)[side]))]
  const [left, right] = edges('x', 0)
  const [top, bottom] = edges('y', 1)
  return [right - left, bottom - top]
}
