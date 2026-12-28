import StudioImage from '../components/StudioImage'
import { PiecePhoto } from '../components/CollectionFabrics'

export default function FabricImage({ view, animated, pt, ...props }) {
  // Unverified colours are swatches only. Keep the corresponding original camera view.
  const src = view?.referenceOnly || view?.model?.sampleOnly ? props.src : view?.colour?.image || props.src
  return animated ? <PiecePhoto {...props} pt={pt} src={src} /> : <StudioImage {...props} src={src} />
}
