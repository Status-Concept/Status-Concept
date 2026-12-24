import { passFocus } from '../../utils/passFocus'
import { finishName } from '../../data/finishNames'

export default function FrameOptions({ pt, names, selected, onChange, photographed = false, studies = [] }) {
  const study = studies.includes(selected)
  const title = photographed ? (pt ? 'Acabamento de alumínio' : 'Aluminium finish')
    : (pt ? 'Acabamento da estrutura' : 'Frame finish')
  return <div className="frame-options" data-no-translate>
    <div className="finish-heading">
      <strong>{pt ? 'Estrutura' : 'Frame'}{!photographed && <small>{pt ? ' · a confirmar' : ' · to confirm'}</small>}</strong>
      {!photographed && selected && <button className="finish-action" type="button" onClick={event => { passFocus(event, '.frame-options', '.frame-choices button'); onChange('') }}>
        {pt ? 'Limpar' : 'Clear'}
      </button>}
    </div>
    <div className="frame-choices" role="group" aria-label={title}>
      {names.map(name => <button key={name} type="button" aria-pressed={selected === name} onClick={() => onChange(name)}>
        <span className="frame-tone" data-tone={name} aria-hidden="true"/>
        {finishName(name, pt)}
      </button>)}
    </div>
    <div className="finish-feedback">
      <span>{study ? (pt ? 'Estudo de cor feito a partir das fotografias. Confirme com uma amostra física.' : 'Colour study made from the photographs. Check it against a physical sample.')
        : photographed ? (pt ? 'Acabamento na fotografia' : 'Photographed finish')
        : (pt ? 'Cor indicativa. A fotografia mantém a estrutura original.' : 'Indicative colour. The photo keeps the original frame.')}</span>
    </div>
  </div>
}
