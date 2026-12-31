import { catalogueRedirect } from './catalogueAliases'
import { SICILY_PARTS } from './sicilyModules'
import { productIdFromSlug } from '../utils/productSlugs'
import { withQuery } from '../utils/withQuery'
import { currentFrame } from './replacedFrames'

// Photographs that show the same piece from another angle, with the view that
// stands for the piece. A view that is not here is a piece of its own.
const angles = {
  'berlin-armchair': { 1: 0, 2: 0 },
  'berlin-three-seater': { 1: 0, 2: 0 },
  // The front photograph shows the U-shaped sofa of view 1, as the side one did (view 3, no longer shown).
  'berlin-modular-sofa': { 2: 1, 3: 1 },
}

export const savedView = (id, index) => angles[id]?.[index] ?? index

// A product that gained a choice of finish. What was saved before is the first one.
const firstFinish = { bali: 'single' }

// How terraceItem writes the choice.
const ORDER = ['finish', 'part', 'view', 'fabric', 'top', 'frame', 'size']

// The product in a saved id, which is the id itself or an address with the choice.
export const productOfSaved = id => (id?.startsWith?.('/product/') ? productIdFromSlug(id.slice('/product/'.length).split(/[?/]/)[0]) : id)

/**
 * The id a saved piece has today. Pieces saved before angles were joined still carry the angle, a module of the
 * Sicily could carry the view of another module, a frame finish may have been replaced, and a product may have joined
 * another one since.
 */
export function canonicalSavedId(id) {
  if (typeof id !== 'string') return id
  const product = productOfSaved(id)
  const search = id.startsWith('/product/') ? id.split('?')[1] || '' : ''
  const moved = catalogueRedirect(product, search)
  if (moved?.startsWith('/product/')) return moved.includes('?') ? moved : moved.slice('/product/'.length)
  const params = new URLSearchParams(search)
  // The page of the whole Sicily set used to save the photograph of a module by its number. The whole set has no fabric.
  const photographed = product === 'sicily-modular-set' && !params.has('part')
    && SICILY_PARTS[params.has('view') ? Number(params.get('view')) : params.has('fabric') ? 0 : -1]
  if (photographed) params.set('part', photographed)
  const module = product === 'sicily-modular-set' ? SICILY_PARTS.indexOf(params.get('part')) : -1
  const saved = params.get('frame')
  const frame = currentFrame(product, saved)
  const finish = !params.has('finish') && Object.hasOwn(firstFinish, product) && firstFinish[product]
  if (!photographed && !params.has('view') && module < 1 && frame === saved && !finish) return id
  if (finish) params.set('finish', finish)
  if (frame) params.set('frame', frame)
  const view = module < 0 ? savedView(product, Number(params.get('view'))) : module
  if (view) params.set('view', String(view))
  else params.delete('view')
  // In the order the page writes them, so that the page finds the piece again.
  const ordered = new URLSearchParams([...params].sort(([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b)))
  return ordered.toString() ? withQuery('/product/' + product, ordered) : product
}

// The catalogue used to save a piece without the choice its page opens with.
export const savedAs = (piece, earlierId, isFavorite) =>
  earlierId && !isFavorite(piece.id) && isFavorite(earlierId) ? { ...piece, id: earlierId } : piece
