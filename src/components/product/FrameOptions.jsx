import { passFocus } from '../../utils/passFocus'
import { finishName } from '../../data/finishNames'
import { aluminium } from '../../data/tableFinishes'
import { tableSample } from '../../utils/imageVariants'

function FrameTone({ name }) {
  const swatch = aluminium.find(finish => finish.name === name)
  return <span className="frame-tone" data-tone={name} aria-hidden="true">
    {swatch && <img src={tableSample(swatch.image)} alt="" width="18" height="18" />}
  </span>
}

/**
 * The frame finishes of a product. `photographed` ones have photographs of their own. The others are
 * colour studies: `shown` is the finish of the open photograph, when it can be shown in the others.
 * `clearable` is off while the selected finish is the one the piece comes with, so there is nothing to go back to.
 * A single finish is named, without a button to press.
 */
export default function FrameOptions({ pt, names, selected, onChange, photographed = false, studies = [], shown, clearable = true }) {
  const study = studies.includes(selected) || (shown && selected && selected !== shown)
  const title = photographed ? (pt ? 'Acabamento de alumínio' : 'Aluminium finish')
    : (pt ? 'Acabamento da estrutura' : 'Frame finish')
  return <div className="frame-options" data-no-translate>
    <div className="finish-heading">
      <strong>{pt ? 'Estrutura' : 'Frame'}{!photographed && <small>{pt ? ' · a confirmar' : ' · to confirm'}</small>}</strong>
      {!photographed && selected && clearable && <button className="finish-action" type="button" onClick={event => { passFocus(event, '.frame-options', '.frame-choices button'); onChange('') }}>
        {pt ? 'Limpar' : 'Clear'}
      </button>}
    </div>
    {names.length === 1 ? <p className="frame-only">
      <FrameTone name={names[0]} />
      {pt ? 'Alumínio' : 'Aluminium'} · {finishName(names[0], pt)}
    </p> : <div className="frame-choices" role="group" aria-label={title}>
      {names.map(name => <button key={name} type="button" aria-pressed={selected === name} onClick={() => onChange(name)}>
        <FrameTone name={name} />
        {finishName(name, pt)}
      </button>)}
    </div>}
    <div className="finish-feedback">
      <span>{study ? (pt ? 'Estudo de cor feito a partir das fotografias. Confirme com uma amostra física.' : 'Colour study made from the photographs. Check it against a physical sample.')
        : photographed || (shown && selected) ? (pt ? 'Acabamento na fotografia' : 'Photographed finish')
        : shown ? (pt ? 'Escolha uma cor para a ver na peça.' : 'Choose a colour to see it on the piece.')
        : (pt ? 'Cor indicativa. A fotografia mantém a estrutura original.' : 'Indicative colour. The photo keeps the original frame.')}</span>
    </div>
  </div>
}
