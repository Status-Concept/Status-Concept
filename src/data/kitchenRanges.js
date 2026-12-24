import { kitchenCollectionMeta } from './kitchenProducts'
import { kitchenRangeName } from '../utils/productLabels'

// The three kitchen ranges, by the name the site gives them. Only the result is sent, as in publicCatalogue.js.
export const kitchenRanges = kitchenCollectionMeta.map(({ key, label }) => ({ key, label: kitchenRangeName(label) }))
