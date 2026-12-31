import { aluminium, ceramic } from '../data/tableFinishes'
import { lisbonSizes } from '../data/diningCapacity'
import { tableSample, tableSampleSrcSet } from '../utils/imageVariants'
import './table-finishes.css'

export default function TableFinishes({ choice, pt, onChange }) {
  const { model, frame, top, size } = choice
  const label = item => pt ? item.pt : item.name
  return <section className="table-finishes" data-no-translate>
    {model.sizes && <fieldset className="table-sizes">
      <legend>{pt ? 'Comprimento' : 'Length'} <span aria-live="polite">{size.label}</span></legend>
      {model.sizes.length > 1 && <div>
        {model.sizes.map(item => {
          const capacity = model.key === 'lisbon' && lisbonSizes.find(row => row.length === item.cm)
          const places = capacity && capacity.seats + (pt ? ' lugares' : ' seats')
          return <button type="button" key={item.sku} aria-pressed={size.sku === item.sku} onClick={() => onChange('size', item.sku)}
            aria-label={places ? item.label + ' ' + places : undefined}>
            {item.label}
            {places && <small>{places}</small>}
          </button>
        })}
      </div>}
    </fieldset>}
    {[
      ['frame', pt ? 'Alumínio' : 'Aluminium', aluminium, frame],
      ['top', pt ? 'Tampo cerâmico' : 'Ceramic top', ceramic, top],
    ].map(([key, title, samples, selected]) => (
      <fieldset key={key}>
        <legend>{title} <span aria-live="polite">{label(selected)}</span></legend>
        <div>
          {samples.map(item => (
            <button type="button" key={item.code}
              aria-pressed={selected.code === item.code}
              aria-label={label(item)}
              title={label(item)} onClick={() => onChange(key, item.code)}>
              <img src={tableSample(item.image)} srcSet={tableSampleSrcSet(item.image)} sizes="44px" alt="" width="44" height="44" />
            </button>
          ))}
        </div>
      </fieldset>
    ))}
    <p>{model.bespoke
      ? (pt ? 'Simulação da sua combinação. O showroom confirma se esta combinação está disponível para a ' + (model.key === 'laguna' ? 'Laguna' : 'Florida') + '.' : 'Preview of your combination. The showroom will confirm whether this combination is available for ' + (model.key === 'laguna' ? 'Laguna' : 'Florida') + '.')
      : (pt ? 'Pré-visualização de cor. Confirme o tom e os veios nas amostras do showroom.' : 'Colour preview. Check the shade and grain against showroom samples.')}
      {model.sizes && (pt
        ? ' A imagem mostra a mesa de ' + model.view + ' cm em todos os comprimentos.' + (model.measured ? '' : ' A largura de cada comprimento é confirmada pelo showroom.')
        : ' The picture shows the ' + model.view + ' cm table for every length.' + (model.measured ? '' : ' The showroom confirms the width of each length.'))}</p>
  </section>
}
