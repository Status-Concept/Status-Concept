import { passFocus } from '../../utils/passFocus'
import { finishName } from '../../data/finishNames'
import { lookRopes } from '../../colour-preview/finishLooks'
import { fabricSrcSet } from '../../utils/imageVariants'

/** The rope colours of a piece, each with its sample. They are colour studies: the showroom confirms them.
 * `noted`: the frame above already says that the picture is a study, so it is not said twice. */
export default function RopeOptions({ pt, selected, shown, noted, onChange }) {
  return <div className="frame-options" data-no-translate>
    <div className="finish-heading">
      <strong>{pt ? 'Corda' : 'Rope'}<small>{selected ? ' · ' + finishName(selected, pt) : ''}{pt ? ' · a confirmar' : ' · to confirm'}</small></strong>
      {selected && <button className="finish-action" type="button" onClick={event => { passFocus(event, '.frame-options', '.rope-choices button'); onChange('') }}>
        {pt ? 'Limpar' : 'Clear'}
      </button>}
    </div>
    <div className="rope-choices" role="group" aria-label={pt ? 'Cor da corda' : 'Rope colour'}>
      {lookRopes.map(({ name, image }) => <button key={name} type="button" aria-pressed={selected === name} aria-label={(pt ? 'Corda: ' : 'Rope: ') + finishName(name, pt)} title={finishName(name, pt)} onClick={() => onChange(name)}>
        <img src={image} srcSet={fabricSrcSet(image)} sizes="36px" alt="" width="36" height="36" loading="lazy" />
      </button>)}
    </div>
    {!(shown && selected && noted) && <div className="finish-feedback">
      <span>{!shown ? (pt ? 'Esta fotografia mantém a corda original.' : 'This photo keeps the original rope.')
        : selected ? (pt ? 'Estudo de cor feito a partir das fotografias. Confirme com uma amostra física.' : 'Colour study made from the photographs. Check it against a physical sample.')
          : (pt ? 'Escolha uma cor para a ver na peça.' : 'Choose a colour to see it on the piece.')}</span>
    </div>}
  </div>
}
