import { useState } from 'react'
import ImageDialog from '../../components/ImageDialog'
import { fabricCode } from '../../utils/terrace'
import { fabrics } from '../../data/fabrics'
import ColourSwatches from './ColourSwatches'
import './colour-preview.css'

export default function ProductColourPicker({ model, selected, onChange, pt, inSetting, sampleOnly }) {
  const [comparing, setComparing] = useState(false)
  if (!model) return null
  const compareLabel = model.colours.length === 1
    ? (pt ? 'Ver tecido em detalhe' : 'View fabric detail')
    : (pt ? 'Comparar tecidos' : 'Compare fabrics')
  const close = () => setComparing(false)
  return <div className="colour-product-picker" data-no-translate>
    <div className="colour-product-heading">
      <span>{pt ? 'Tecido escolhido' : 'Selected fabric'}</span>
      <strong role="status">{(selected && [selected.name.replace('Lead Chine','Lead Chiné'), selected.name === 'Lungo 002' ? '' : fabricCode(selected.name)].filter(Boolean).join(' · ')) || (pt ? 'Como na fotografia' : 'As photographed')}</strong>
    </div>
    {inSetting && <p className="colour-setting-note">
      {pt ? 'A fotografia de ambiente mostra o tecido original. Escolha uma cor para a ver em estúdio.' : 'The setting shows the original fabric. Choose a swatch to see it on the studio photo.'}
    </p>}
    <ColourSwatches model={model} selected={selected} pt={pt} onChange={onChange} />
    <button type="button" className="colour-compare-link" aria-haspopup="dialog" onClick={() => setComparing(true)}>{compareLabel}</button>
    <p className="colour-studio-note">{pt ? 'A cor pode variar com a luz e o ecrã. Confirme o tom numa amostra física.' : 'Lighting and screens can affect colour. Check a fabric sample for the closest match.'}</p>
    {comparing && <ImageDialog className="colour-comparison" label={compareLabel} onClose={close}>
      <div>
        <header>
          <h2 className="ff">{compareLabel}</h2>
          <button type="button" aria-label={pt ? 'Fechar' : 'Close'} onClick={close}>×</button>
        </header>
        <p>{sampleOnly
          ? (pt ? 'Escolha uma amostra para a sua proposta. A fotografia mantém o tecido original.' : 'Choose a sample for your quote. The photo keeps the original fabric.')
          : (pt ? 'Escolha uma amostra para ver o tecido na peça.' : 'Choose a sample to preview it on the furniture.')}</p>
        <div className="colour-samples">
          {model.colours.map(colour => {
            const fabric = fabrics.find(item => item.name === colour.name)
            return <button type="button" key={colour.name} disabled={!colour.image}
              aria-pressed={selected?.name === colour.name} onClick={() => { close(); onChange(colour) }}>
              <img src={colour.swatch} alt="" />
              <strong>{colour.name}</strong>
              <span>{[fabric?.supplier || fabric?.manufacturer, fabric?.range, fabric?.code].filter(Boolean).join(' · ')}</span>
            </button>
          })}
        </div>
      </div>
    </ImageDialog>}
  </div>
}
