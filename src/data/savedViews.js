import { currentFrame } from './replacedFrames'

// Photographs that show the same piece from another angle, with the view that
// stands for the piece. A view that is not here is a piece of its own.
const angles = {
  'berlin-armchair': { 1: 0, 2: 0 },
  'berlin-three-seater': { 1: 0, 2: 0 },
  // The front and side photographs show the U-shaped sofa of view 1.
  'berlin-modular-sofa': { 2: 1, 3: 1 },
}

export const savedView = (id, index) => angles[id]?.[index] ?? index

// Pieces saved before angles were joined still carry the angle in their id, and some a frame finish
// that was replaced since.
export function canonicalSavedId(id) {
  if (!id?.startsWith?.('/product/')) return id
  const [path, search = ''] = id.split('?')
  const params = new URLSearchParams(search)
  const product = path.slice('/product/'.length)
  const saved = params.get('frame')
  const frame = currentFrame(product, saved)
  if (!params.has('view') && frame === saved) return id
  if (frame) params.set('frame', frame)
  const view = savedView(product, Number(params.get('view')))
  if (view) params.set('view', String(view))
  else params.delete('view')
  return params.size ? path + '?' + params : product
}

// The catalogue used to save a piece without the choice its page opens with.
export const savedAs = (piece, earlierId, isFavorite) =>
  earlierId && !isFavorite(piece.id) && isFavorite(earlierId) ? { ...piece, id: earlierId } : piece
