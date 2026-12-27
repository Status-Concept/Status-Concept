import { passFocus } from '../../utils/passFocus'
import ChairFinishes from '../ChairFinishes'
import { FabricSelector } from '../CollectionFabrics'
import SamplesLink from './SamplesLink'
import { fabricLabel } from '../../data/fabrics'
import { fabricVariants } from '../../utils/collectionFabrics'
import { fabricCode } from '../../utils/terrace'

/** The short text of a product with the finishes, frames and fabrics it was photographed in. */
export default function ProductFinishes({ product, choice, frames, showFabricName, samplesPath, pt, onChange }) {
  const { finish, referenceFinish, photographedFinish, selectedFabric, photographedFabric } = choice
  return <div className="catalogue-description" data-no-translate>
    {product.photosByFabric &&
      <FabricSelector variants={fabricVariants(product)} selected={selectedFabric} pt={pt}
        onChange={variant => onChange('fabric', fabricCode(variant.name))} />}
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
    {/* `studyFabric`: the only fabric of the piece, shown by a digital colour study and not by a photograph. */}
    {showFabricName && !product.photosByFabric && <span className="photographed-finish">
      {product.studyFabric ? (pt ? 'Tecido' : 'Fabric') : pt ? 'Tecido na fotografia' : 'Photographed fabric'} · {fabricLabel(photographedFabric)} · {fabricCode(photographedFabric)}
      {product.studyFabric && (pt ? ' · Cor aproximada' : ' · Colour is approximate')}
    </span>}
    {(finish || product.photosByFabric || choice.photographedFabric) && <SamplesLink to={samplesPath} pt={pt} />}
  </div>
}
