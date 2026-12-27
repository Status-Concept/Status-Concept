import { getColourTarget } from '../colour-preview/targets'
import { getFabricView, getStudyView } from '../colour-preview/variants'
import { fabrics } from '../data/fabrics'
import { sicilyIds } from '../data/sicilyModules'
import { productRoute } from './productLinks'
import { fabricCode } from './terrace'
import { withQuery } from './withQuery'

export const canChooseFabric = (piece, variants = fabricVariants(piece)) =>
  variants.length > 1 || (variants.length === 1 && !piece.photographedFabric)

/** Match the fabric panel to the photograph used when visitors first open a piece. */
export const openingFabric = piece =>
  piece?.setId === 'sicily-modular-set' || piece?.id === 'sicily-chaise' ? 'Lungo 002' : piece?.photographedFabric

/** Leave part and any other product choices intact. */
export function fabricRoute(piece, variant) {
  const route = productRoute(piece)
  if (!variant) return route
  const [page, query] = route.split('?')
  const params = new URLSearchParams(query)
  params.set('fabric', fabricCode(variant.name))
  return withQuery(page, params)
}

const moduleParts = new Map(Object.entries(sicilyIds).map(([part, id]) => [id, part]))
const swatches = new Map(fabrics.map(({ name, image }) => [name, image]))

/** One picture per named fabric. Accepts a collection item or a detail record and its part.
 * The URLs are source photos: StudioImage chooses the right cut-out and size for the page.
 */
export function fabricVariants(piece, part = piece?.part) {
  if (!piece?.id || piece.withdrawn || piece.onInspiration) return []
  const modulePart = moduleParts.get(piece.id)
  const id = modulePart ? 'sicily-modular-set' : piece.id
  const selected = modulePart || part
  // The full Sicily photograph has no colour variants. Never substitute its first module.
  if (id === 'sicily-modular-set' && !Object.hasOwn(sicilyIds, selected)) return []

  const study = getStudyView(id)?.model
  const model = study || getFabricView(getColourTarget(id, selected)).model
  const photos = new Map()
  // Two Antigua studies only cover the alternative to the fabric in the original.
  if (piece.photographedFabric && !piece.photosByFabric) {
    photos.set(piece.photographedFabric, study?.original || piece.images?.[0] || piece.img)
  }
  for (const [name, images] of Object.entries(piece.photosByFabric || {})) {
    photos.set(name, images[0])
  }
  // Use the prepared study even if the gallery's image limit has hidden its source photo.
  for (const { name, image } of model?.colours || []) photos.set(name, image)
  return Array.from(photos, ([name, src]) => ({ name, src, swatch: swatches.get(name) }))
    .filter(option => option.src && option.swatch)
}
