import { filterLabelsPt } from '../data/filterLabelsPt.js'
import { ptSpecValue } from '../data/productCopyPt.js'
import { tableModels } from '../data/tableFinishes.js'
import { translations } from '../data/translations.js'
import { dimensionColumns, dimensionRows, dimensionValue } from './dimensions.js'
import { sizeText } from './sizeText.js'
import { specText } from './specText.js'

const FAMILIES = { upholstered: 'Upholstered', rope: 'Rope', aluminium: 'Aluminium', teak: 'Teak', ceramic: 'Ceramic' }

/** What the page of a product says in its tabs and its choice of sizes, as [name, value], for readers without JavaScript. */
export function plainFacts(product, pt) {
  const say = value => (pt ? ptSpecValue : specText)(value)
  const word = text => (pt && translations[text]) || text
  const columns = dimensionColumns(product)
  const measures = columns.length ? dimensionRows(product).map(row => [
    row.piece === product.name && pt ? product.ptName || row.piece : (pt && row.ptPiece) || say(dimensionValue(row.piece)),
    columns.filter(([side]) => row[side] && row[side] !== '-').map(([side, en, ptHeading]) => `${pt ? ptHeading : en} ${say(dimensionValue(row[side]))}`).join(' × '),
  ]).filter(([, value]) => value) : []
  const table = tableModels.get(product.id)
  const sizes = table && !table.part ? table.sizes : product.sizeOptions
  const materials = (product.materials || []).map(say)
  const families = materials.length ? [] : (product.materialFamilies || []).filter(key => Object.hasOwn(FAMILIES, key)).map(key => pt ? filterLabelsPt[key] : FAMILIES[key])
  const seen = new Set()
  return [
    ...measures,
    ...(sizes?.length ? [[pt ? 'Medidas' : 'Sizes', sizes.map(({ label }) => sizeText(label, pt)).join(', ')]] : []),
    ...(product.seats > 0 ? [[pt ? 'Lugares' : 'Seats', String(product.seats)]] : []),
    ...(product.specs || []).map(({ label, value }) => [word(label), say(value)]),
    ...(materials.length || families.length ? [[pt ? 'Materiais' : 'Materials', [...materials, ...families].join(', ')]] : []),
  ].filter(([name, value]) => !seen.has(name + value) && seen.add(name + value))
}
