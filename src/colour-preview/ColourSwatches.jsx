import { fabricChip, fabricChipSrcSet } from '../utils/imageVariants'

export default function ColourSwatches({ model, selected, onChange, pt, reset = true }) {
  return <>
    <div className="fabric-choices" role="group" aria-label={pt ? 'Cor do tecido' : 'Fabric colour'}>
      {model.colours.map(colour => <button type="button" key={colour.name} disabled={!colour.image}
        aria-pressed={selected?.name === colour.name} onClick={() => onChange(colour)}>
        <span className="fabric-texture"><img src={fabricChip(colour.swatch)} srcSet={fabricChipSrcSet(colour.swatch)} alt="" aria-hidden="true" width="48" height="48" loading="lazy" /></span>
        <span>{colour.name.replace('Lead Chine', 'Lead Chiné')}</span>
      </button>)}
    </div>
    {reset && <button type="button" className="colour-studio-original" title={pt ? 'Ver fotografia original' : 'Show original photo'} aria-pressed={!selected} onClick={() => onChange(null)}>
      {selected && <span aria-hidden="true">↺ </span>}Original
    </button>}
  </>
}
