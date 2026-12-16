import StudioImage from '../../components/StudioImage'

export default function FabricImage({ view, ...props }) {
  // Unverified colours are swatches only. Keep the corresponding original camera view.
  const src = view?.referenceOnly || view?.model?.sampleOnly ? props.src : view?.colour?.image || props.src
  return <StudioImage {...props} src={src} />
}
