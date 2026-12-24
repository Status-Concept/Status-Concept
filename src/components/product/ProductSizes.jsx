import { isInternalCode } from '../../utils/productLabels'
import { sizeText } from '../../utils/sizeText'
import { dimensionText } from '../../utils/dimensions'

const highlight = (element, on) => {
  element.style.borderColor = on ? 'var(--accent)' : 'var(--field-line)'
  element.style.background = on ? 'var(--accent-light)' : 'transparent'
}

export default function ProductSizes({ options, selected, pt, onChange }) {
  return <div data-no-translate role="group" aria-labelledby="size-choice" style={{ marginBottom: 28 }}>
    <span id="size-choice" className="fs" style={{ display: 'block', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--sand-d)', marginBottom: 14 }}><span className="only-on-screen">{pt ? 'Escolher medida' : 'Select size'}</span><span className="only-on-paper">{pt ? 'Medidas' : 'Sizes'}</span></span>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {options.map(option => {
        const chosen = selected?.sku === option.sku
        return <button key={option.sku} type="button" className="fs" aria-pressed={chosen} data-size={option.sku} onClick={() => onChange(option.sku)} style={{
          display: 'flex', flexWrap: 'wrap', gap: '4px 16px', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 20px', border: chosen ? '2px solid var(--accent)' : '1px solid var(--field-line)',
          background: chosen ? 'var(--accent-light)' : 'transparent', borderRadius: 2, cursor: 'pointer',
          transition: 'all .3s', textAlign: 'left',
        }}
        onMouseEnter={event => highlight(event.currentTarget, true)}
        onMouseLeave={event => { if (!chosen) highlight(event.currentTarget, false) }}
        >
          <div>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-dark)', display: 'block' }}>{sizeText(option.label, pt)}</span>
            {option.dimensions !== option.label && <span style={{ fontSize: 12, color: 'var(--text-grey)', marginTop: 2, display: 'block' }}>{dimensionText(option.dimensions, pt)}</span>}
          </div>
          {!isInternalCode(option.sku) && <span style={{ fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-grey)', whiteSpace: 'nowrap' }}>{pt ? 'Referência' : 'SKU'}: {option.sku}</span>}
        </button>
      })}
    </div>
  </div>
}
