import { dimensionColumns, dimensionRows, dimensionText } from '../../utils/dimensions'
import { portuguese } from '../../utils/portuguese'
import { specText } from '../../utils/specText'
import { hasFixedPresentation } from '../../utils/hasFixedPresentation'
import Footprint from './Footprint'

function Dimensions({ product, displayName, pt, length, part }) {
  const rows = dimensionRows(product)
  const columns = dimensionColumns(product)
  const guide = !hasFixedPresentation(product)
  const axes = pt
    ? { l: 'Comprimento', w: 'Largura', d: 'Profundidade', h: 'Altura', sh: 'Altura do assento' }
    : { l: 'Length', w: 'Width', d: 'Depth', h: 'Height', sh: 'Seat height' }
  const symbols = { l: '↔', w: columns.some(([key]) => key === 'l') ? '↗' : '↔', d: '↗', h: '↕', sh: '↕' }
  return <>
    {guide && <Footprint key={product.id} product={product} rows={rows} pt={pt} length={length} part={part} />}
    {guide && <div className="dimension-key" data-no-translate>
      {columns.map(([side, en, label]) => <span key={side}>
        <span aria-hidden="true">{symbols[side]}</span>
        {pt ? label : en} · {axes[side]}
      </span>)}
    </div>}
    <table className="rd-dim-table fs">
      <caption className="sr-only" data-no-translate>{pt ? `Medidas: ${displayName}` : `Dimensions: ${displayName}`}</caption>
      <thead>
        <tr>
          <th scope="col" data-no-translate>{pt ? 'Peça' : 'Piece'}</th>
          {columns.map(([side, en, ptHeading]) => <th key={side} scope="col" aria-label={guide ? axes[side] : undefined} data-no-translate>{pt ? ptHeading : en}</th>)}
        </tr>
      </thead>
      <tbody data-no-translate>
        {rows.map(row => (
          <tr key={row.piece}>
            <th scope="row">{pt && row.piece === product.name ? displayName : (pt && row.ptPiece) || dimensionText(row.piece, pt)}</th>
            {columns.map(([side]) => <td key={side}>{dimensionText(row[side], pt)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
    {[...new Map(rows.filter(row => row.note).map(row => [row.note, row])).values()].map(row => <p key={row.piece} className="fs" data-no-translate style={{ marginTop: 12, fontSize: 12, lineHeight: 1.6, color: 'var(--text-grey)' }}>* {dimensionText(row.note, pt)}</p>)}
  </>
}

const Specs = ({ product, pt }) => <div className="rd-spec-list fs">
  {product.seats > 0 && <div data-no-translate><span>{pt ? 'Lugares' : 'Seats'}</span><strong>{product.seats}</strong></div>}
  {(product.specs || []).map(spec => (
    <div key={spec.label}>
      <span>{spec.label}</span>
      <strong data-no-translate>{pt ? portuguese().ptSpecValue(spec.value) : specText(spec.value)}</strong>
    </div>
  ))}
</div>

const Materials = ({ product, pt }) => <div className="rd-spec-list fs">
  {product.materials.map(material => <div key={material}><span data-no-translate>{pt ? portuguese().ptSpecValue(material) : specText(material)}</span></div>)}
</div>

/** Specifications, measurements and materials, each behind its own button. On paper all of them are open. */
export default function ProductTabs({ product, displayName, pt, active, onChange, length, part }) {
  const tabs = [
    { key: 'specs', label: 'Specs', Panel: Specs, available: (product.specs || []).length > 0 || product.seats > 0 },
    { key: 'dimensions', label: 'Dimensions', Panel: Dimensions, available: dimensionColumns(product).length > 0 },
    { key: 'materials', label: 'Materials', Panel: Materials, available: (product.materials || []).length > 0 },
  ].filter(tab => tab.available)
  if (!tabs.length) return null
  const open = tabs.some(tab => tab.key === active) ? active : tabs[0].key
  return <>
    <div className="rd-tabs" role="group" aria-label={pt ? 'Detalhes do produto' : 'Product details'}>
      {tabs.map(tab => (
        <button key={tab.key} type="button" className={`rd-tab-btn ${open === tab.key ? 'active' : ''}`} aria-pressed={open === tab.key} aria-controls={`product-${tab.key}`} onClick={() => onChange(tab.key)}>
          {tab.label}
        </button>
      ))}
    </div>
    {tabs.map(({ key, label, Panel }) => (
      <div key={key} id={`product-${key}`} className="rd-tab-panel" hidden={open !== key}>
        <p className="only-on-paper fs">{label}</p>
        <Panel product={product} displayName={displayName} pt={pt} length={length} part={part} />
      </div>
    ))}
  </>
}
