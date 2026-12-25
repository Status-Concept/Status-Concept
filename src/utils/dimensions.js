import { portuguese } from './portuguese.js'
import { specText } from './specText.js'

// Field of the row, and the heading in English and Portuguese.
const DIMENSION_COLUMNS = [['l', 'L', 'C'], ['w', 'W', 'L'], ['d', 'D', 'P'], ['h', 'H', 'A'], ['sh', 'Seat H', 'Alt. assento']]

export const dimensionRows = product => product.dims || product.dimensions || []

/** The columns with at least one value. A column, or the whole tab, without any is not drawn. */
export const dimensionColumns = product => DIMENSION_COLUMNS.filter(([side]) => dimensionRows(product).some(row => row[side] && row[side] !== '-'))

/** A measurement as the catalogue has it. What the catalogue left open is asked for. */
export const dimensionValue = value => /^(todo:|see source sheet)/i.test(String(value || '').trim()) ? 'Available on request' : value

export const dimensionText = (value, pt) => (pt ? portuguese().ptSpecValue : specText)(dimensionValue(value))
