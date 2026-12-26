import { passFocus } from '../../utils/passFocus'
import ChairFinishes from '../ChairFinishes'
import SamplesLink from './SamplesLink'
import { finishLibrary } from '../../data/fabrics'
import { fabricChip } from '../../utils/imageVariants'
import { fabricCode } from '../../utils/terrace'

const fabricName = name => name.replace('Lead Chine', 'Lead Chiné')

/** The short text of a product with the finishes, frames and fabrics it was photographed in. */
export default function ProductFinishes({ product, choice, frames, showFabricName, samplesPath, pt, onChange }) {
  const { finish, referenceFinish, photographedFinish, selectedFabric, photographedFabric, unmatchedFabricView } = choice
  return <div className="catalogue-description" data-no-translate>
    <p>{product.copy[pt ? 1 : 0]}</p>
    {finish && <ChairFinishes fields={product.finishFields} options={product.finishes} selected={finish} photographed={photographedFinish} pt={pt} onChange={onChange} />}
    {referenceFinish && <div className="finish-feedback" data-no-translate>
      <p>{pt
        ? 'Não há uma fotografia do acabamento escolhido neste ângulo. A que vê continua a mostrar a combinação anterior.'
        : 'The selected finish is not photographed from this angle. This photo still shows the previous finish.'}</p>
      <button className="finish-action" type="button" onClick={event => { passFocus(event, '.catalogue-description', '.chair-finishes select:not(:disabled)'); onChange('finish-reference','') }}>
        {pt ? 'Ver fotografias do acabamento escolhido' : 'View photos of the selected finish'}
      </button>
    </div>}
    {frames}
    {product.photosByFabric && <div className="photographed-options">
      <div className="finish-heading"><strong>{pt ? 'Tecido' : 'Fabric'}</strong></div>
      <div className="fabric-choices" role="group" aria-label={pt ? 'Tecidos fotografados' : 'Photographed fabrics'}>
        {finishLibrary.fabric.filter(f => product.photosByFabric[f.name]).map(({name, image}) => (
          <button key={name} type="button" aria-pressed={selectedFabric === name} onClick={() => onChange('fabric', fabricCode(name))}>
            <span className="fabric-texture"><img src={fabricChip(image)} alt="" width="48" height="48" loading="lazy" /></span>
            {fabricName(name)}
          </button>
        ))}
      </div>
    </div>}
    {unmatchedFabricView && <div className="finish-feedback" data-no-translate>
      <p>{pt
        ? 'Não há uma fotografia deste tecido no mesmo ângulo e com a mesma disposição.'
        : 'This fabric is not photographed from the same angle and with the same layout.'}</p>
      <button className="finish-action" type="button" onClick={event => { passFocus(event, '.catalogue-description', '.photographed-options [aria-pressed="true"]'); onChange('fabric-photos', '1') }}>
        {pt ? 'Ver fotografias deste tecido' : 'View photos of this fabric'}
      </button>
    </div>}
    {/* `studyFabric`: the only fabric of the piece, shown by a digital colour study and not by a photograph. */}
    {showFabricName && <span className="photographed-finish">
      {product.studyFabric ? (pt ? 'Tecido' : 'Fabric') : pt ? 'Tecido na fotografia' : 'Photographed fabric'} · {fabricName(photographedFabric)} · {fabricCode(photographedFabric)}
      {product.studyFabric && (pt ? ' · Cor aproximada' : ' · Colour is approximate')}
    </span>}
    {(finish || product.photosByFabric || choice.photographedFabric) && <SamplesLink to={samplesPath} pt={pt} />}
  </div>
}
