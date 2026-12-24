import { withDisplayOverride } from './displayOverrides'
import { glatzDetails, glatzList } from './glatzDetails'

// The largest canopy of each shape, as the maker lists it: { round: 'Dia. 330cm', square: '240x240cm', rectangular: '250x200cm' }.
function largest(sizes = []) {
  const best = {}
  for (const { dimensions } of sizes) {
    const [a, b = a] = dimensions.match(/\d+(?:\.\d+)?/g).map(Number)
    const shape = dimensions.startsWith('Dia.') ? 'round' : a === b ? 'square' : 'rectangular'
    if (!(best[shape]?.area >= a * b)) best[shape] = { area: a * b, dimensions }
  }
  return Object.fromEntries(Object.entries(best).map(([shape, { dimensions }]) => [shape, dimensions]))
}

// The cards of the parasol page. Most models have no page of their own. Only the result is sent, as in publicCatalogue.js.
export const shadeModels = glatzList.map(withDisplayOverride)
  .map(({ id, name, tag, desc, img }) => ({ id, name, tag, desc, img, largest: largest(glatzDetails[id]?.sizeOptions) }))
