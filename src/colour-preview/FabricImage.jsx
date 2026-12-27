import StudioImage from '../components/StudioImage'
import { PiecePhoto } from '../components/CollectionFabrics'

export default function FabricImage({ view, animated, ...props }) {
  // Unverified colours are swatches only. Keep the corresponding original camera view.
  const src = view?.referenceOnly || view?.model?.sampleOnly ? props.src : view?.colour?.image || props.src
  const Photo = animated ? PiecePhoto : StudioImage
  return <Photo {...props} src={src} />
}
