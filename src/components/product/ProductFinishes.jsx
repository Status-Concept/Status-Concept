import ChairFinishes from '../ChairFinishes'
import { FabricSelector } from '../CollectionFabrics'
import SamplesLink from './SamplesLink'
import { fabricLabel } from '../../data/fabrics'
import { fabricVariants } from '../../utils/collectionFabrics'
import { fabricCode } from '../../utils/terrace'

/** The short text of a product with the finishes, frames and fabrics it was photographed in. */
export default function ProductFinishes({ product, choice, frames, showFabricName, samplesPath, pt, onChange }) {
  const { finish, missingFinish, photographedFinish, selectedFabric, photographedFabric } = choice
  return <div className="catalogue-description" data-no-translate>
    {product.photosByFabric &&
      <FabricSelector variants={fabricVariants(product)} selected={selectedFabric} pt={pt}
        onChange={variant => onChange('fabric', fabricCode(variant.name))} />}
    <p>{product.copy[pt ? 1 : 0]}</p>
    {finish && <ChairFinishes fields={product.finishFields} options={product.finishes} selected={finish} photographed={photographedFinish} pt={pt} onChange={onChange} />}
    {missingFinish && <div className="finish-feedback" role="status" data-no-translate>
      <p>{pt
        ? 'A combinação desta ligação já não existe. Mostramos outra: escolha a que prefere.'
        : 'The combination in this link is no longer available. We are showing another one: choose the one you prefer.'}</p>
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
