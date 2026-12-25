import { passFocus } from '../utils/passFocus'
import { useState } from 'react'
import ImageDialog from '../components/ImageDialog'
import SamplesLink from '../components/product/SamplesLink'
import { fabricCode } from '../utils/terrace'
import { fabrics } from '../data/fabrics'
import ColourSwatches from './ColourSwatches'
import './colour-preview.css'

export default function ProductColourPicker({ model, selected, onChange, pt, inSetting, otherView, sampleOnly, photoFabric, samplesPath, settingFabric }) {
  const [comparing, setComparing] = useState(false)
  if (!model) return null
  const compareLabel = model.colours.length === 1
    ? (pt ? 'Ver tecido em detalhe' : 'View fabric detail')
    : (pt ? 'Comparar tecidos' : 'Compare fabrics')
  const close = () => setComparing(false)
  const code = selected && fabricCode(selected.name)
  const photographed = photoFabric?.replace('Lead Chine', 'Lead Chiné')
  const mismatch = selected && selected.name !== photoFabric
  return <div className="colour-product-picker" data-no-translate>
    <div className="finish-heading">
      <strong>{pt ? 'Tecido' : 'Fabric'}{code && !selected.name.endsWith(code) && <small> · {code}</small>}</strong>
      <button type="button" className="finish-action" aria-haspopup="dialog" onClick={() => setComparing(true)}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="2" y="3" width="16" height="14" rx="1"/><path d="M10 3v14"/>
        </svg>
        {compareLabel}
      </button>
    </div>
    <ColourSwatches model={model} selected={selected} pt={pt} onChange={onChange} reset={false} />
    <div className="finish-feedback">
      <span role="status">
        {settingFabric && (inSetting || otherView) ? (pt ? `Esta imagem mostra o tecido ${settingFabric.replace('Lead Chine', 'Lead Chiné')}. Escolha um tecido para o ver na fotografia de estúdio.`
          : `This picture shows ${settingFabric.replace('Lead Chine', 'Lead Chiné')}. Select a fabric to see it on the studio photo.`)
          : inSetting ? (pt ? 'A fotografia de ambiente mostra o original. Escolha um tecido para ver a peça em estúdio.' : 'The setting shows the original fabric. Select a fabric to see the studio view.')
          : otherView ? (pt ? 'Esta fotografia mostra o tecido original. Escolha um tecido para o ver na fotografia de estúdio.' : 'This photo shows the original fabric. Select a fabric to see it on the studio photo.')
          : sampleOnly ? <>
            {mismatch && (pt ? 'Só amostra. ' : 'Fabric sample only. ')}
            {photographed ? (pt ? 'Na fotografia: ' : 'Shown in ') + photographed
              : (pt ? 'Na fotografia: almofada azul-marinho' : 'Shown with the original navy cushion')}
          </> : (pt ? 'Tons aproximados.' : 'Colours are approximate.')}
      </span>
      {selected && selected.name !== model.opening && <button className="finish-action" type="button" onClick={event => { passFocus(event, '.colour-product-picker', '.fabric-choices button:not(:disabled)'); onChange(null) }}>
        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M3 3v5h5M3 8a7 7 0 1 1 1 6"/>
        </svg>
        {pt ? 'Repor' : 'Original'}
      </button>}
    </div>
    <SamplesLink to={samplesPath} pt={pt} />
    {comparing && <ImageDialog className="colour-comparison" label={compareLabel} onClose={close}>
      <div>
        <header>
          <h2 className="ff">{compareLabel}</h2>
          <button type="button" aria-label={pt ? 'Fechar' : 'Close'} onClick={close}>×</button>
        </header>
        <p>{sampleOnly
          ? (pt ? 'Escolha uma amostra para a sua proposta. A fotografia mantém o tecido original.' : 'Choose a sample for your proposal. The photo keeps the original fabric.')
          : (pt ? 'Escolha uma amostra para ver o tecido na peça.' : 'Choose a sample to preview it on the furniture.')}</p>
        <div className="colour-samples">
          {model.colours.map(colour => {
            const fabric = fabrics.find(item => item.name === colour.name)
            return <button type="button" key={colour.name} disabled={!colour.image}
              aria-pressed={selected?.name === colour.name} onClick={() => { close(); onChange(colour) }}>
              <img src={colour.swatch} alt="" />
              <strong>{colour.name.replace('Lead Chine', 'Lead Chiné')}</strong>
              <span>{[fabric?.manufacturer, fabric?.range, fabric?.code].filter(Boolean).join(' · ')}</span>
            </button>
          })}
        </div>
        <p className="comparison-note">{pt ? 'A luz e o ecrã podem alterar os tons. Confirme a cor numa amostra física.' : 'Lighting and screens affect colour. Check a physical sample before ordering.'}</p>
      </div>
    </ImageDialog>}
  </div>
}
