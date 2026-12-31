// The plan of the terrace, in centimetres. A piece on it is { id, key, w, d, x, y, turn, over }: w and d as measured,
// x and y the top left corner, turn in quarters, over for what stands above the furniture (a parasol).
export const STEP = 5
// A dragged piece goes to the edge of its neighbour from this far, and never jumps further than the second.
const NEAR = 14
const REACH = 70

const number = text => { const found = /\d+(?:[.,]\d+)?/.exec(text || ''); return found ? parseFloat(found[0].replace(',', '.')) : 0 }

/** How much floor a line of measurements takes. Tables and loungers come as length and width, sofas as width and depth. */
export function footprint(row) {
  const [l, w, d] = [row.l, row.w, row.d].map(number)
  if (w && d) return { w, d }
  return l && w ? { w: l, d: w } : undefined
}

/** The size of a parasol: 'Dia. 350cm' or '400x300cm'. */
export function canopySize(label) {
  const [first, second] = (label.match(/\d+/g) || []).map(Number)
  if (/dia/i.test(label)) return first ? { w: first, d: first, round: true } : undefined
  return first && second ? { w: first, d: second } : undefined
}

export const dims = item => item.turn % 2 ? [item.d, item.w] : [item.w, item.d]

export const isOutside = (item, area) => {
  const [w, d] = dims(item)
  return item.x < 0 || item.y < 0 || item.x + w > area.width || item.y + d > area.depth
}

/**
 * The floor a piece really takes, as boxes on the plan. An L or U sofa keeps its open corner free: `solid` says which parts
 * of its picture are sofa, from 0 to 1, and they turn with it.
 */
export function solids(item) {
  const [w, d] = dims(item)
  return (item.solid || [[0, 0, 1, 1]]).map(part => {
    let [x0, y0, x1, y1] = item.flip ? [1 - part[2], part[1], 1 - part[0], part[3]] : part
    for (let turn = 0; turn < item.turn; turn++) [x0, y0, x1, y1] = [1 - y1, x0, 1 - y0, x1]
    return { x: item.x + x0 * w, y: item.y + y0 * d, right: item.x + x1 * w, bottom: item.y + y1 * d }
  })
}
const overlaps = (a, b) => solids(a).some(one => solids(b).some(two => one.x < two.right - .01 && one.right > two.x + .01 && one.y < two.bottom - .01 && one.bottom > two.y + .01))
// The parasol is above everything, so it never gets in the way.
const isFree = (items, item) => item.over || !items.some(other => other.id !== item.id && !other.over && overlaps(other, item))

const inside = (item, area) => {
  const [w, d] = dims(item)
  const clamp = (value, limit) => Math.min(limit, Math.max(0, Math.round(value / STEP) * STEP))
  return { ...item, x: clamp(item.x, area.width - w), y: clamp(item.y, area.depth - d) }
}
export const fits = (item, area) => { const [w, d] = dims(item); return w <= area.width && d <= area.depth }

/** The first free place for a new piece, or nothing: touching what is already there. Turned once if it only fits that way. */
export function freePlace(items, item, area) {
  const boxes = items.filter(other => !!other.over === !!item.over).flatMap(solids)
  const places = (edges, end) => [...new Set([...edges, ...Array.from({ length: Math.floor(end / STEP / 2) + 1 }, (_, i) => i * STEP * 2)])].filter(at => at >= 0 && at <= end).sort((a, b) => a - b)
  for (const turn of [item.turn, item.turn + 1]) {
    const turned = { ...item, turn: turn % 4 }
    const [w, d] = dims(turned)
    const across = places(boxes.map(box => box.right), area.width - w)
    for (const y of places(boxes.map(box => box.bottom), area.depth - d)) {
      for (const x of across) if (isFree(items, { ...turned, x, y })) return { ...turned, x, y }
    }
  }
}

/** One step with the keyboard. Nothing when another piece is there. */
export function moved(items, item, area) {
  if (!fits(item, area)) return undefined
  const next = inside(item, area)
  return isFree(items, next) ? next : undefined
}

/** Where a dragged or turned piece comes to rest: against its neighbours, never on top of them. */
export function settled(items, item, area) {
  if (!fits(item, area)) return undefined
  const target = inside(item, area)
  const [w, d] = dims(target)
  const others = items.filter(other => other.id !== item.id && other.over === item.over)
  const limits = { x: area.width - w, y: area.depth - d }
  const boxes = others.flatMap(solids)
  // Against the piece beside it, or in line with any other. The first is what makes a sofa out of modules, so it wins.
  const near = axis => boxes.filter(box => axis === 'x'
    ? box.y < item.y + d + NEAR && box.bottom > item.y - NEAR
    : box.x < item.x + w + NEAR && box.right > item.x - NEAR)
  const touching = {
    x: [0, limits.x, ...near('x').flatMap(box => [box.x - w, box.right])],
    y: [0, limits.y, ...near('y').flatMap(box => [box.y - d, box.bottom])],
  }
  const lines = {
    x: [...touching.x, ...boxes.flatMap(box => [box.x, box.right - w])],
    y: [...touching.y, ...boxes.flatMap(box => [box.y, box.bottom - d])],
  }
  const allowed = axis => [...new Set([target[axis], ...lines[axis]])].filter(value => value >= 0 && value <= limits[axis])
  // Close to a line, the line is where the person meant. Anywhere else the shortest way wins.
  const cost = (axis, value) => {
    const distance = Math.abs(value - item[axis])
    if (distance > NEAR) return distance + NEAR
    if (touching[axis].includes(value)) return distance / 100
    return lines[axis].includes(value) ? .3 + distance / 100 : 1
  }
  let best
  for (const x of allowed('x')) {
    for (const y of allowed('y')) {
      const total = cost('x', x) + cost('y', y)
      if ((!best || total < best.total) && isFree(others, { ...target, x, y })) best = { place: { ...target, x, y }, total }
    }
  }
  // A piece held over the edge of the terrace may have a long way back: that way is not a jump.
  const away = Math.abs(item.x - target.x) + Math.abs(item.y - target.y)
  return best && best.total <= REACH + away ? best.place : undefined
}

/** The free floor on each side of a piece, up to the next piece or the edge of the terrace. */
export function gaps(items, item, area) {
  const [w, d] = dims(item)
  const boxes = items.filter(other => other.id !== item.id && !other.over).flatMap(solids)
  const beside = boxes.filter(box => box.y < item.y + d && box.bottom > item.y)
  const inLine = boxes.filter(box => box.x < item.x + w && box.right > item.x)
  const [right, bottom] = [item.x + w, item.y + d]
  return {
    left: item.x - Math.max(0, ...beside.map(box => box.right).filter(edge => edge <= item.x)),
    right: Math.min(area.width, ...beside.map(box => box.x).filter(edge => edge >= right)) - right,
    top: item.y - Math.max(0, ...inLine.map(box => box.bottom).filter(edge => edge <= item.y)),
    bottom: Math.min(area.depth, ...inLine.map(box => box.y).filter(edge => edge >= bottom)) - bottom,
  }
}

/** Square metres of floor under the furniture. */
export const covered = items => items.filter(item => !item.over).reduce((sum, item) => sum + (item.round ? Math.PI / 4 * item.w * item.d : solids(item).reduce((area, box) => area + (box.right - box.x) * (box.bottom - box.y), 0)), 0) / 1e4
