import { ptSpecValue } from '../../data/productCopyPt'
import { specText } from '../../utils/specText'

// Field of the row, and the heading in English and Portuguese.
const DIMENSION_COLUMNS = [['l', 'L', 'C'], ['w', 'W', 'L'], ['d', 'D', 'P'], ['h', 'H', 'A'], ['sh', 'Seat H', 'Alt. assento']]

const dimensionRows = product => product.dims || product.dimensions || []

/** The columns with at least one value. A column, or the whole tab, without any is not drawn. */
export const dimensionColumns = product => DIMENSION_COLUMNS.filter(([side]) => dimensionRows(product).some(row => row[side] && row[side] !== '-'))

export const dimensionText = (value, pt) => (pt ? ptSpecValue : specText)(
  /^(todo:|see source sheet)/i.test(String(value || '').trim()) ? 'Available on request' : value)

function Dimensions({ product, displayName, pt }) {
  const rows = dimensionRows(product)
  const columns = dimensionColumns(product)
  return <>
    <table className="rd-dim-table fs">
      <caption className="sr-only" data-no-translate>{pt ? `Medidas: ${displayName}` : `Dimensions: ${displayName}`}</caption>
      <thead>
        <tr>
          <th scope="col" data-no-translate>{pt ? 'Peça' : 'Piece'}</th>
          {columns.map(([side, en, ptHeading]) => <th key={side} scope="col" data-no-translate>{pt ? ptHeading : en}</th>)}
        </tr>
      </thead>
      <tbody data-no-translate>
        {rows.map(row => (
          <tr key={row.piece}>
            <th scope="row">{pt && row.piece === product.name ? displayName : dimensionText(row.piece, pt)}</th>
            {columns.map(([side]) => <td key={side}>{dimensionText(row[side], pt)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
    {rows.filter(row => row.note).map(row => <p key={row.piece} className="fs" data-no-translate style={{ marginTop: 12, fontSize: 12, lineHeight: 1.6, color: 'var(--text-grey)' }}>* {dimensionText(row.note, pt)}</p>)}
  </>
}

/** Specifications, measurements and materials, each behind its own button. */
export default function ProductTabs({ product, displayName, pt, active, onChange }) {
  const tabs = [
    { key: 'specs', label: 'Specs', available: (product.specs || []).length > 0 },
    { key: 'dimensions', label: 'Dimensions', available: dimensionColumns(product).length > 0 },
    { key: 'materials', label: 'Materials', available: (product.materials || []).length > 0 },
  ].filter(tab => tab.available)
  if (!tabs.length) return null
  const open = tabs.some(tab => tab.key === active) ? active : tabs[0].key
  return <>
    <div className="rd-tabs" role="group" aria-label={pt ? 'Detalhes do produto' : 'Product details'}>
      {tabs.map(tab => (
        <button key={tab.key} type="button" className={`rd-tab-btn ${open === tab.key ? 'active' : ''}`} aria-pressed={open === tab.key} aria-controls="product-details" onClick={() => onChange(tab.key)}>
          {tab.label}
        </button>
      ))}
    </div>
    <div id="product-details" className="rd-tab-panel">
      {open === 'dimensions' ? <Dimensions product={product} displayName={displayName} pt={pt} />
        : <div className="rd-spec-list fs">
          {open === 'materials' ? product.materials.map(material => (
            <div key={material}>
              <span data-no-translate>{pt ? ptSpecValue(material) : specText(material)}</span>
            </div>
          )) : product.specs.map(spec => (
            <div key={spec.label}>
              <span>{spec.label}</span>
              <strong data-no-translate>{pt ? ptSpecValue(spec.value) : specText(spec.value)}</strong>
            </div>
          ))}
        </div>}
    </div>
  </>
}
