import { withDisplayOverride } from './displayOverrides'
import { glatzProducts } from './glatzProducts'

// The cards of the parasol page. Most models have no page of their own. Only the result is sent, as in publicCatalogue.js.
export const shadeModels = glatzProducts.map(withDisplayOverride).map(({ id, name, tag, desc, img }) => ({ id, name, tag, desc, img }))
