import { passFocus } from '../utils/passFocus'
import NewTab from '../components/NewTab'
import ExpandablePhoto from '../components/ExpandablePhoto'
import PictureLabel from '../components/PictureLabel'
import StudioImage from '../components/StudioImage'
import TableFinishes from '../components/TableFinishes'
import { aluminium } from '../data/tableFinishes'
import { isIllustration } from '../data/illustratedPhotos'
import { lisbonDining, lisbonRopes } from '../data/lisbonDining'
import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import ImageDialog from '../components/ImageDialog'
import { MaterialAdvice } from '../components/ShowroomFacts'
import { SHOWROOM_FACTS } from '../data/showroomFacts'
import { getLangFromPath } from '../utils/language'
import { fabricOptionsByModel, finishLibrary, finishValue } from '../data/fabrics'
import { publicSearchProducts } from '../data/productCatalog'
import { SHOWROOMS } from '../data/showrooms'
import { traySideTable } from '../data/traySideTable'
import { productSrcSet, fabricSrcSet } from '../utils/imageVariants'
import { currentPhoto, fabricCode } from '../utils/terrace'
import { fabricStudies, getColourTarget } from '../colour-preview/targets'
import { getFabricView, offeredFrame } from '../colour-preview/variants'
import '../styles/fabric-library.css'

import { bespokeMessage, changePiece, finishName, labelsFor, pieceName, pieceOf, pieceRoute, pieces, selectionFromProduct, tableOf, validateSelection } from '../utils/bespoke'
import { readJsonPreference, savePreference } from '../utils/browserStorage'
import { finishPath, samplesPath } from '../utils/enquiryPath'
import { finishNotes } from '../data/finishNames'
import { whatsappUrl } from '../utils/whatsapp'

function CompareFabrics({ pt, current, onChoose, onClose }) {
  const options = finishLibrary.fabric
  const first = options.find(f => f.name === current) || options[0]
  const [pair, setPair] = useState([first, options.find(f => f !== first)])
  const title = pt ? 'Comparar tecidos' : 'Compare fabrics'
  return <ImageDialog className="fabric-library-dialog" label={title} onClose={onClose}>
    <div className="material-comparison" data-no-translate>
      <button type="button" className="fabric-library-close" aria-label={pt ? 'Fechar' : 'Close'} onClick={onClose}>×</button>
      <h2>{title}</h2>
      <div>
        {pair.map((sample, index) => <div key={index}>
          <select aria-label={(pt ? 'Tecido ' : 'Fabric ') + (index + 1)} value={sample.name}
            onChange={event => {
              const next = options.find(f => f.name === event.target.value)
              setPair(pair.map((f,i) => i === index ? next : f))
            }}>
            {options.filter(f => f !== pair[1-index]).map(f => <option key={f.name} value={f.name}>{finishName(f.name, pt)}</option>)}
          </select>
          <ExpandablePhoto pt={pt} label={finishName(sample.name, pt)} fullImage={<img src={sample.image} alt={finishName(sample.name, pt)} />}>
            <img src={sample.image} srcSet={fabricSrcSet(sample.image)} sizes="(max-width: 1200px) 45vw, 520px" alt={finishName(sample.name, pt)} />
          </ExpandablePhoto>
          <p>{[sample.manufacturer, sample.range, sample.code].filter(Boolean).join(' · ')}</p>
          <button type="button" className="material-select" onClick={() => onChoose(sample.name)}>
            {current === sample.name ? (pt ? '✓ Selecionado' : '✓ Selected') : (pt ? 'Escolher' : 'Select')}
          </button>
        </div>)}
      </div>
      <p className="sample-note">{pt ? 'A escala das fotografias e as cores no ecrã podem variar. Confirme com amostras físicas.' : 'Photograph scale and screen colours can vary. Check the physical samples before ordering.'}</p>
    </div>
  </ImageDialog>
}

const storageKey = 'statvs-material-plan-v1'
function PalettePhoto({ choices, pt }) {
  const product = pieceOf(choices.piece)
  if (!product) return null
  const table = tableOf(choices)
  if (table) return <LocalizedLink className="palette-photo" to={pieceRoute(choices)}>
    <StudioImage src={table.image} sizes="110px" alt="" />
    <span>{[table.size?.label, pt ? table.frame.pt : table.frame.name, pt ? table.top.pt : table.top.name].filter(Boolean).join(' · ')}</span>
  </LocalizedLink>
  const reference = product.finishes?.find(f => f.key === choices.finish)
  // In the fabric and the frame chosen, for a piece that is seen in them.
  const photo = reference && (currentPhoto({ id: product.id, route: pieceRoute(choices) }) || reference.images[0])
  if (reference) return <LocalizedLink className="palette-photo" to={pieceRoute(choices)}>
    <StudioImage alt="" src={photo} srcSet={productSrcSet(photo)} sizes="100px" />
    <span>{isIllustration(photo) ? <PictureLabel className="" image={photo} pt={pt} /> : pt ? 'Referência fotografada' : 'Photographed reference'}<br/>{reference.captions[pt ? 1 : 0]}</span>
  </LocalizedLink>
  const { base, fabric } = choices
  const frame = offeredFrame(product.id, base)
  const view = frame && getFabricView(getColourTarget(product.id), fabric, frame)
  const framePhoto = product.photosByFrame?.[base]?.[0] || (view && (view.colour?.image || view.framed || view.model.original))
  const fabricPhoto = product.photosByFabric?.[fabric]?.[0] ||
    (fabric && product.photographedFabric === fabric && product.img)
  if (!framePhoto && !fabricPhoto) return null
  const finish = framePhoto ? base : finishName(fabric, pt)
  const query = framePhoto ? 'frame=' + encodeURIComponent(base) + (view?.colour ? '&fabric=' + fabricCode(view.colour.name) : '') : 'fabric=' + fabricCode(fabric)
  const label = framePhoto ? (pt ? 'Alumínio' : 'Aluminium') : (pt ? 'Tecido' : 'Fabric')
  return <LocalizedLink className="palette-photo" to={'/product/' + product.id + '?' + query}>
    <StudioImage alt="" src={framePhoto || fabricPhoto} srcSet={productSrcSet(framePhoto || fabricPhoto)} sizes="100px" />
    <span>{label} · {finish}<br/>{pt ? 'Ver na peça' : 'View on piece'}{isIllustration(framePhoto || fabricPhoto) && <><br/><PictureLabel className="" image={framePhoto || fabricPhoto} pt={pt} /></>}</span>
  </LocalizedLink>
}

function SampleRequest({ pt, choices }) {
  return <details className="sample-request">
    <summary>{pt ? 'Pedir amostras no showroom' : 'Request showroom samples'}</summary>
    <p>{pt ? 'Escolha o showroom para pedir a confirmação das amostras antes da visita.' : 'Choose a showroom to ask which samples you can see before visiting.'}</p>
    {SHOWROOMS.map(room => <LocalizedLink key={room.key} to={samplesPath({ ...choices, showroom: room.key })}>
      {room.name}
    </LocalizedLink>)}
  </details>
}

const ropeMaterials = { Olefin: 'Olefina', Polyester: 'Poliéster' }
const ropeLabel = (finish, pt) => finish.kind === 'rope' ? [
  pt ? ropeMaterials[finish.material] : finish.material,
  (finish.sizes || (finish.mm ? [finish] : [])).map(size => size.mm + ' mm').join(' / '),
  finish.unnamed && (pt ? 'Peça ao showroom a referência' : 'Ask the showroom for the reference'),
].filter(Boolean).join(' · ') : ''
const joinSizes = (sizes, and) => sizes.map(size => size.mm + ' mm').join(', ').replace(/, ([^,]+)$/, and + '$1')

export default function FabricLibrary() {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const [params, setParams] = useSearchParams()
  const [comparing, setComparing] = useState(false)
  const [query, setQuery] = useState('')
  const tab = params.get('material')
  const material = Object.hasOwn(finishLibrary, tab) ? tab :
    params.has('frame') && !params.has('sample') ? 'base' : 'fabric'
  const [selected, setSelected] = useState(null)
  const labels = labelsFor(pt)
  const [choices, setChoices] = useState(() => selectionFromProduct(params, readJsonPreference(storageKey, {})))
  // A whole set, or a module of the Sicily, is on the list while it is the one chosen.
  const chosenPiece = pieceOf(choices.piece)
  const offered = [...new Set([...pieces, ...(chosenPiece ? [chosenPiece] : [])])].sort((a, b) =>
    pieceName(a, pt).localeCompare(pieceName(b, pt), pt ? 'pt' : 'en', { numeric: true }))
  const keys = Object.keys(labels)
  const table = tableOf(choices)
  const count = keys.filter(key => choices[key]).length
  const change = next => {
    const clean = validateSelection(next)
    setChoices(clean)
    savePreference(storageKey, JSON.stringify(clean))
    if (params.has('piece') || params.has('sample') || params.has('frame')) setParams({ material }, { replace: true })
  }
  const chosen = f => choices[f.kind] === finishValue(f)
  const toggle = f => change({ ...choices, [f.kind]: chosen(f) ? undefined : finishValue(f) })
  const chooseMaterial = kind => {
    const next = new URLSearchParams(params)
    next.set('material', kind)
    setParams(next, { replace: true, state: { keepPlace: true } })
    setQuery('')
  }
  const search = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
  const ropeDetails = material === 'rope' ? lisbonRopes.filter(f => search('Lisbon ' + labels.rope + ' ' + f.name).includes(search(query))) : []
  const finishes = table && material === 'base' ? aluminium.map(f => ({...f, kind:'base'})) : finishLibrary[material]
  const shown = finishes.filter(finish => search([finish.name, finishName(finish.name, pt), finish.code, finish.range, finish.manufacturer, labels[material]].join(' ')).includes(search(query)))
  const found = shown.length + ropeDetails.length
  const compatible = selected?.kind === 'fabric' ? publicSearchProducts.filter(({ id, photographedFabric, photosByFabric }) => {
    const model = getColourTarget(id)?.model
    return photographedFabric === selected.name || photosByFabric?.[selected.name] || (model && fabricOptionsByModel[model]?.includes(selected.name)) || fabricStudies[id]?.colours.includes(selected.name)
  }) : []
  const brief = new URLSearchParams({ enquiry: '1', bespoke: '1', interest: 'Outdoor Furniture', ...choices })
  const addLabel = pt ? 'Escolher' : 'Select'
  const removeLabel = pt ? 'Retirar' : 'Remove'
  return (
    <Layout>
      <main className="fabric-library" data-no-translate>
        <header className="fabric-library-heading">
          <div>
            <h1>{pt ? 'Biblioteca de tecidos e acabamentos' : 'Fabric & finish library'}</h1>
          </div>
          <img className="materials-terrace" alt="" width="2688" height="1520" fetchPriority="high"
            src="/photography/materials-terrace-1280.webp"
            srcSet="/photography/materials-terrace-480.webp 480w, /photography/materials-terrace-800.webp 800w, /photography/materials-terrace-1280.webp 1280w, /photography/materials-terrace-1920.webp 1920w"
            sizes="(max-width: 600px) 90vw, (max-width: 1640px) 76vw, 1480px" />
        </header>
        <div className="material-workspace">
          <section aria-label={pt ? 'Amostras' : 'Samples'}>
            <div className="material-tabs" role="group" aria-label="Material">
              {keys.map(key => <button id={"tab-" + key} key={key} type="button" aria-pressed={material === key} onClick={() => chooseMaterial(key)}>
                {labels[key]}<sup aria-hidden="true">{(key === 'base' && table ? aluminium.length : finishLibrary[key].length) + (key === 'rope' ? lisbonRopes.length : 0)}</sup>
              </button>)}
              <a href="#selection">{pt ? 'Seleção' : 'Palette'} ({count}) <span aria-hidden="true">↓</span></a>
            </div>
            <div className="fabric-library-tools">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
              <input aria-label={pt ? 'Pesquisar acabamentos' : 'Search finishes'} type="search" value={query} onChange={event => setQuery(event.target.value)}
                placeholder={pt ? 'Pesquisar por nome ou código' : 'Search by name or code'} />
              {material === 'fabric' && !query && <button type="button" onClick={() => setComparing(true)}>{pt ? 'Comparar tecidos' : 'Compare fabrics'}</button>}
              {query && <button type="button" onClick={event => { passFocus(event, '.fabric-library-tools', 'input'); setQuery('') }}>{pt ? 'Limpar filtros' : 'Clear filters'}</button>}
            </div>
            <p className="finish-count" role="status">{found
              ? found + (pt ? (found === 1 ? ' acabamento' : ' acabamentos') : (found === 1 ? ' finish' : ' finishes'))
              : (pt ? 'Não foram encontrados acabamentos. Experimente outro código ou limpe os filtros.' : 'No finishes found. Try another code or clear the filters.')}</p>
            {ropeDetails.length > 0 && <section className="rope-details">
              <h2>{pt ? 'Cordas da cadeira Lisbon' : 'Lisbon rope details'}</h2>
              <div>{ropeDetails.map(f => <LocalizedLink key={f.key} to={'/product/' + lisbonDining.id + '?finish=' + f.key}>
                <img src={f.image} srcSet={productSrcSet(f.image)} sizes="(max-width: 860px) 28vw, 21vw" alt="" />
                {finishName(f.name, pt)}
              </LocalizedLink>)}</div>
            </section>}
            {material === 'rope' && shown.length > 0 && <h2 className="able-title">{pt ? 'Cordas' : 'Rope finishes'}</h2>}
            {material !== 'fabric' && shown.length > 0 && <p className="sample-note">{material === 'rope'
              ? (pt ? 'Confirme o modelo e a referência com a equipa.' : 'Check the model and rope reference with the showroom.')
              : material === 'top'
              ? (pt ? 'Tampos cerâmicos fotografados a partir das amostras do showroom, para as mesas Lisbon e Florida.' : 'Ceramic tops photographed from the showroom samples, for the Lisbon and Florida tables.')
              : (pt ? 'A mesa de apoio Tray mostra cada acabamento de alumínio nas fotografias do catálogo. O bege é um estudo de cor feito a partir dessas fotografias.' : 'The Tray side table shows each aluminium finish in the catalogue photographs. Beige is a colour study made from those photographs.')}
              {' '}{pt ? 'Peça uma amostra física para ver a cor.' : 'Request a physical sample to see the colour.'}</p>}
            <div className="fabric-library-grid">
              {shown.map(f => <article key={f.name}>
                <button type="button" className="fabric-library-sample" onClick={() => setSelected(f)}
                  aria-label={f.image || f.example ? (pt ? 'Ver ' : 'View ') + finishName(f.name, pt) : undefined} aria-haspopup="dialog">
                  {f.sizes ? <>
                      {f.sizes.map((size, i) => <img key={size.mm} className="rope-size" style={{ left: `${i * 100 / f.sizes.length}%`, width: `${100 / f.sizes.length}%` }} src={size.image} srcSet={fabricSrcSet(size.image)} sizes="(max-width: 860px) 24vw, (max-width: 1120px) 15vw, 11vw" alt={finishName(f.name, pt) + ' ' + size.mm + ' mm'} decoding="async" width="340" height="480" />)}
                      <span className="rope-size-labels" style={{ gridTemplateColumns: `repeat(${f.sizes.length}, 1fr)` }} aria-hidden="true">{f.sizes.map(size => <span key={size.mm}>{size.mm} mm</span>)}</span>
                    </>
                    : f.image ? <img src={f.image} srcSet={fabricSrcSet(f.image)} sizes="(max-width: 860px) 48vw, (max-width: 1120px) 30vw, 21vw" alt={finishName(f.name, pt)} decoding="async" width="600" height="600" />
                    : f.example ? <StudioImage className="material-object" src={f.example} srcSet={productSrcSet(f.example)} sizes="(max-width: 860px) 48vw, 23vw" alt="" />
                    : <span className="rope-reference">
                      <svg aria-hidden="true" viewBox="0 0 100 80" fill="none" stroke="currentColor" strokeWidth="1.2">
                        {Array.from({length:6}, (_, i) => <path key={i} transform={'translate(' + i*11 + ' 0)'} d="M18 10q16 8 0 16t0 16 0 16 0 16"/>)}
                      </svg>
                      {pt ? 'Ver' : 'View'} {finishName(f.name, pt)}
                    </span>}
                  {(f.image || f.example) && <span className="fabric-library-expand" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
                  </span>}
                </button>
                <div className="fabric-library-caption">
                  <h2>{finishName(f.name, pt)}</h2><span>{[f.manufacturer, f.code, ropeLabel(f, pt)].filter(Boolean).join(' · ')}</span>
                </div>
                {finishNotes[f.name] && <p className="finish-note">{finishNotes[f.name][pt ? 1 : 0]}</p>}
                <button type="button" className="material-select" data-chosen={chosen(f)} onClick={() => toggle(f)}
                  aria-label={(chosen(f) ? (pt ? 'Selecionado' : 'Selected') : addLabel) + ' ' + finishName(f.name, pt)}>
                  {chosen(f) ? '✓ ' + (pt ? 'Selecionado' : 'Selected') : '+ ' + addLabel}
                </button>
              </article>)}
            </div>
            <p className="sample-note">{pt ? 'As cores no ecrã podem diferir das amostras físicas. Compare-as à luz natural no showroom.' : 'Screen colours can vary. Compare physical samples in daylight at either showroom.'}</p>
          </section>
          <aside id="selection" className="material-plan" tabIndex="-1">
            <h2>{pt ? 'A sua seleção' : 'Your palette'}</h2>
            <label>{pt ? 'Peça ou projeto' : 'Piece or project'}
              <select value={choices.piece || ''} onChange={e => change(changePiece(choices, e.target.value))}>
                <option value="">{pt ? 'Projeto totalmente à medida' : 'Fully bespoke design'}</option>
                {offered.map(piece => <option key={piece.id} value={piece.id}>{pieceName(piece, pt)}</option>)}
              </select>
            </label>
            <div aria-live="polite">
              <PalettePhoto choices={choices} pt={pt} />
              {table && <TableFinishes choice={table} pt={pt} onChange={(key,code) => change({
                ...choices, base: key === 'frame' ? aluminium.find(f => f.code === code).name : table.frame.name,
                top: key === 'top' ? code : table.top.code,
                ...(table.size && { size: key === 'size' ? code : table.size.sku }),
              })} />}
              {keys.filter(kind => !(table && ['base', 'top'].includes(kind))).map(kind => {
                const f = finishLibrary[kind].find(entry => finishValue(entry) === choices[kind])
                return <div key={kind} className="material-line">
                  <button type="button" onClick={() => {
                    chooseMaterial(kind)
                    const tab = document.getElementById('tab-' + kind)
                    tab.focus({ preventScroll: true })
                    tab.scrollIntoView({block:'center'})
                  }}>
                    {f?.image ? <img src={f.image} srcSet={fabricSrcSet(f.image)} sizes="60px" width="44" height="44" alt=""/> : <span aria-hidden="true">{f ? '✓' : '+'}</span>}
                    <span>{labels[kind]}<strong>{f ? [finishName(f.name, pt),f.code].filter(Boolean).join(' · ') : (pt ? 'Escolher' : 'Choose a finish')}</strong></span>
                  </button>
                  {f && <button type="button" aria-label={(pt ? 'Retirar da seleção ' : 'Clear ') + finishName(f.name, pt)} onClick={event => { event.currentTarget.previousElementSibling.focus(); toggle(f) }}>×</button>}
                </div>
              })}
            </div>
            <p>{pt ? 'Escolha um acabamento para cada material. O showroom confirma quais combinam e que amostras há.' : 'Choose one finish for each material. The showroom confirms which ones work together and which samples are available.'}</p>
            <LocalizedLink className="plan-quote" to={'/contact?' + brief}>{pt ? 'Pedir proposta' : 'Request a proposal'}</LocalizedLink>
            {(count > 0 || choices.finish) && <SampleRequest pt={pt} choices={choices} />}
            <div className="material-actions">
              <a href={whatsappUrl(bespokeMessage(brief, pt))} target="_blank" rel="noopener noreferrer">WhatsApp <NewTab /></a>
              {(count > 0 || choices.piece) && <button onClick={event => { passFocus(event, '.material-plan', 'select'); change({}) }}>{pt ? 'Recomeçar' : 'Start over'}</button>}
            </div>
          </aside>
        </div>
        <MaterialAdvice care={SHOWROOM_FACTS.care} pt={pt} />
      </main>
      {comparing && <CompareFabrics current={choices.fabric} pt={pt} onClose={() => setComparing(false)}
        onChoose={fabric => { change({...choices, fabric}); setComparing(false) }} />}
      {selected && <ImageDialog className="fabric-library-dialog" label={finishName(selected.name, pt)} onClose={() => setSelected(null)}>
        <div className={`fabric-library-detail${selected.image || selected.example ? '' : ' fabric-library-detail--no-sample'}`} data-no-translate>
          <button type="button" className="fabric-library-close" aria-label={pt ? 'Fechar amostra' : 'Close sample'} onClick={() => setSelected(null)}>×</button>
          {selected.sizes && <div className="rope-size-photos">{selected.sizes.map(size => <figure key={size.mm}>
            <ExpandablePhoto pt={pt} label={finishName(selected.name, pt) + ' · ' + size.mm + ' mm'}><img src={size.image} alt={finishName(selected.name, pt) + ' ' + size.mm + ' mm'} /></ExpandablePhoto>
            <figcaption>{size.mm} mm</figcaption>
          </figure>)}</div>}
          {selected.image && !selected.sizes && <ExpandablePhoto pt={pt} label={finishName(selected.name, pt)}><img src={selected.image} alt={finishName(selected.name, pt)} /></ExpandablePhoto>}
          {selected.example && <ExpandablePhoto pt={pt} label={finishName(selected.name, pt)}><StudioImage src={selected.example} alt={pieceName(traySideTable, pt) + ' · ' + finishName(selected.name, pt)} /></ExpandablePhoto>}
          <div>
            <p>{labels[selected.kind]}{selected.manufacturer ? ` · ${selected.manufacturer}` : ''}</p><h2>{finishName(selected.name, pt)}</h2>
            {selected.code && <p>{selected.range} · {selected.code}</p>}
            {selected.sample && ropeLabel(selected, pt) && <p>{ropeLabel(selected, pt)}</p>}
            {selected.example && <p><LocalizedLink className="tray-example" to={'/product/' + traySideTable.id + '?frame=' + selected.name}>
              {pt ? 'Ver a mesa de apoio Tray' : 'View the Tray Side Table'}
            </LocalizedLink></p>}
            {selected.example && <p>{selected.study
              ? (pt ? 'Estudo de cor: as fotografias da mesa branca, recoloridas no bege das nossas mesas de jantar. Confirme a cor com uma amostra física.' : 'Colour study: the photographs of the white table, recoloured in the beige of our dining tables. Check the colour against a physical sample.')
              : (pt ? 'Fotografia da peça. Confirme a cor com uma amostra física.' : 'This is a product photograph. Check the colour against a physical sample.')}</p>}
            {selected.tables && <p className="top-tables">{selected.tables.map(t =>
              <LocalizedLink key={t.id} className="tray-example" to={'/product/' + t.id + '?top=' + selected.key}>
                {pt ? 'Ver na mesa ' + t.name : 'View on the ' + t.name + ' table'}
              </LocalizedLink>)}</p>}
            {selected.tables && <p>{pt ? 'Fotografado a partir da amostra do showroom.' : 'Photographed from the showroom sample.'}</p>}
            {selected.askReference && <p>{pt ? 'Peça ao showroom a referência desta corda.' : 'Ask the showroom for the reference of this rope.'}</p>}
            {selected.sizes && <p>{pt
              ? `Disponível em corda de ${joinSizes(selected.sizes, ' e ')}. As imagens são estudos digitais de cor: confirme com a amostra física.`
              : `Available in ${joinSizes(selected.sizes, ' and ')} rope. The swatches are digital colour studies: check the physical rope sample.`}</p>}
            {selected.sample && <p>{pt
              ? 'Estudo digital feito a partir de uma fotografia da amostra do showroom: confirme a cor com a amostra física.'
              : 'Digital study made from a photograph of the showroom sample: check the colour against the physical rope.'}</p>}
            <p>{pt ? 'Confirme as amostras disponíveis com a nossa equipa antes de escolher. A compatibilidade depende do modelo.' : 'Confirm available samples with our team before choosing. Compatibility depends on the model.'}</p>
            {compatible.length > 0 && <details className="fabric-compatible">
              <summary>{pt ? 'Peças compatíveis' : 'Compatible pieces'} ({compatible.length})</summary>
              <ul>{compatible.map(({ id, name, ptName }) => <li key={id}><LocalizedLink to={`/product/${id}?fabric=${fabricCode(selected.name)}`}>{(pt && ptName) || name}</LocalizedLink></li>)}</ul>
            </details>}
            <button className="material-select" type="button" onClick={() => { toggle(selected); setSelected(null) }}>{chosen(selected) ? removeLabel : addLabel} · {finishName(selected.name, pt)}</button>
            <SampleRequest pt={pt} choices={{[selected.kind]: finishValue(selected)}} />
            <LocalizedLink className="cb cd" to={finishPath({ [selected.kind]: finishValue(selected) })}>
              {pt ? 'Pedir informações sobre este acabamento' : 'Ask about this finish'}
            </LocalizedLink>
          </div>
        </div>
      </ImageDialog>}
    </Layout>
  )
}
