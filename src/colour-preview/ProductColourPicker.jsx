import { passFocus } from '../utils/passFocus'
import { fabricSrcSet } from '../utils/imageVariants'
import { useState } from 'react'
import { FabricSelector } from '../components/CollectionFabrics'
import ImageDialog from '../components/ImageDialog'
import SamplesLink from '../components/product/SamplesLink'
import { fabricLabel, fabrics } from '../data/fabrics'
import ColourSwatches from './ColourSwatches'
import './colour-preview.css'

export default function ProductColourPicker({ model, variants, selected, onChange, pt, inSetting, otherView, sampleOnly, photoFabric, samplesPath, settingFabric, showNames }) {
  const [comparing, setComparing] = useState(false)
  if (!model) return null
  const choices = variants.length ? variants : model.colours
  const name = selected?.name || photoFabric
  const compareLabel = choices.length === 1
    ? (pt ? 'Ver tecido em detalhe' : 'View fabric detail')
    : (pt ? 'Comparar tecidos' : 'Compare fabrics')
  const close = () => setComparing(false)
  const photographed = photoFabric && fabricLabel(photoFabric)
  const mismatch = selected && selected.name !== photoFabric
  return <div className="colour-product-picker" data-no-translate>
    {variants.length
      ? <FabricSelector variants={variants} selected={name} onChange={onChange} pt={pt} showNames={showNames} />
      : <ColourSwatches model={model} selected={selected} pt={pt} onChange={onChange} reset={false} />}
    <div className="finish-feedback">
      <button type="button" className="finish-action" aria-haspopup="dialog" onClick={() => setComparing(true)}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="2" y="3" width="16" height="14" rx="1"/><path d="M10 3v14"/>
        </svg>
        {compareLabel}
      </button>
      {selected && selected.name !== model.opening && <button className="finish-action" type="button" onClick={event => { passFocus(event, '.colour-product-picker', '.fabric-choices button:not(:disabled)'); onChange(null) }}>
        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M3 3v5h5M3 8a7 7 0 1 1 1 6"/>
        </svg>
        {pt ? 'Repor' : 'Original'}
      </button>}
    </div>
    <span role="status" className="detail-fabric-note">
        {settingFabric && (inSetting || otherView) ? (pt ? `Esta imagem mostra o tecido ${fabricLabel(settingFabric)}. Escolha um tecido para o ver na fotografia de estúdio.`
          : `This picture shows ${fabricLabel(settingFabric)}. Select a fabric to see it on the studio photo.`)
          : inSetting ? (pt ? 'A fotografia de ambiente mostra o original. Escolha um tecido para ver a peça em estúdio.' : 'The setting shows the original fabric. Select a fabric to see the studio view.')
          : otherView ? (pt ? 'Esta fotografia mostra o tecido original. Escolha um tecido para o ver na fotografia de estúdio.' : 'This photo shows the original fabric. Select a fabric to see it on the studio photo.')
          : sampleOnly ? <>
            {mismatch && (pt ? 'Só amostra. ' : 'Fabric sample only. ')}
            {photographed ? (pt ? 'Na fotografia: ' : 'Shown in ') + photographed
              : (pt ? 'Na fotografia: almofada azul-marinho' : 'Shown with the original navy cushion')}
          </> : (pt ? 'Tons aproximados.' : 'Colours are approximate.')}
    </span>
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
          {choices.map(colour => {
            const fabric = fabrics.find(item => item.name === colour.name)
            return <button type="button" key={colour.name} disabled={!colour.image && !colour.src}
              aria-pressed={name === colour.name} onClick={() => { close(); onChange(colour) }}>
              <img src={colour.swatch} srcSet={fabricSrcSet(colour.swatch)}
                sizes={`(max-width: 760px) ${choices.length === 1 ? 90 : 40}vw, min(${90 / choices.length}vw, ${Math.min(680, Math.ceil(1120 / choices.length))}px)`} alt="" />
              <strong>{fabricLabel(colour.name)}</strong>
              <span>{[fabric?.manufacturer, fabric?.range, fabric?.code].filter(Boolean).join(' · ')}</span>
            </button>
          })}
        </div>
        <p className="comparison-note">{pt ? 'A luz e o ecrã podem alterar os tons. Confirme a cor numa amostra física.' : 'Lighting and screens affect colour. Check a physical sample before ordering.'}</p>
      </div>
    </ImageDialog>}
  </div>
}
