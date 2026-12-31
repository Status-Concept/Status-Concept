import { useId, useLayoutEffect, useRef } from 'react'
import LocalizedLink from './LocalizedLink'
import StudioImage from './StudioImage'
import { getStudyView } from '../colour-preview/variants'
import { finishName } from '../data/finishNames'
import { isIllustration } from '../data/illustratedPhotos'
import { publicSearchProducts } from '../data/productCatalog'
import { finishSample } from '../data/fabrics'
import { traySideTable } from '../data/traySideTable'
import { pieceName } from '../utils/bespoke'
import { materialStripSrcSet, productSrcSet } from '../utils/imageVariants'
import { fabricCode } from '../utils/terrace'

// Keep the centre of each photograph true to the sample. The name and the
// control sit over opposite edges, with contrast chosen for each weave.
const lightSamples = new Set([
  'Savane Whisper', 'Lungo 002', 'White', 'Beige', 'Snow Mountain', 'Australia Sandstone',
  'Beige Cement', 'Ivory White', 'Ivory', 'Cookie', 'Light Grey', 'Carbon Grey',
])

// Only an exact match is an example of the selected finish. A study is
// labelled as such and links to the product with the same fabric applied.
function previewFor(finish) {
  if (finish.example) return {
    name: traySideTable.name, ptName: traySideTable.ptName, src: finish.example, study: finish.study,
    to: '/product/' + traySideTable.id + '?frame=' + encodeURIComponent(finish.name),
  }
  if (finish.kind !== 'fabric') return
  const product = publicSearchProducts.find(p => p.photosByFabric?.[finish.name] || p.photographedFabric === finish.name)
    || publicSearchProducts.find(p => getStudyView(p.id, finish.name)?.colour)
  if (!product) return
  const study = getStudyView(product.id, finish.name)?.colour
  const src = product.photosByFabric?.[finish.name]?.[0] ||
    (product.photographedFabric === finish.name ? product.img : study?.image)
  if (!src) return
  return {
    src, name: product.name, ptName: product.ptName,
    study: src === study?.image || isIllustration(src),
    to: '/product/' + product.id + '?fabric=' + fabricCode(finish.name),
  }
}

function showStrip(strip) {
  // On narrow screens the controls unfold below the sample. Only move the
  // page if the header or a bottom notice would cover part of the selection.
  const rect = strip.getBoundingClientRect()
  const page = getComputedStyle(document.documentElement)
  if (rect.top < parseFloat(page.scrollPaddingTop) || rect.bottom > innerHeight - parseFloat(page.scrollPaddingBottom)) {
    strip.scrollIntoView?.({ block: 'nearest', behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
}

export default function MaterialStrip({ finish, pt, reference, chosen, expanded, onExpand, onSelect, onDetails, first }) {
  const id = useId()
  const trigger = useRef(null)
  const row = useRef(null)
  const name = finishName(finish.name, pt)
  const surface = finishSample(finish)
  const preview = previewFor(finish)
  const light = lightSamples.has(finish.name)

  useLayoutEffect(() => {
    if (expanded) showStrip(row.current)
  }, [expanded])

  return <article ref={row} className="material-strip" data-light={light} data-open={expanded}
    onKeyDown={event => {
      if (event.key === 'Escape' && expanded) {
        event.preventDefault()
        trigger.current.focus({ preventScroll: true })
        onExpand()
      }
    }}>
    <h2>
      <button ref={trigger} className="material-strip-toggle" type="button" onClick={onExpand}
        aria-expanded={expanded} aria-controls={id}>
        {surface && <img src={surface} srcSet={materialStripSrcSet(surface)}
          // On a phone the strip is 94vw wide. Two dots for each pixel are enough for cloth, and spare half the download.
          sizes="(max-width: 760px) 64vw, min(75vw, 1430px)"
          alt="" fetchPriority={first ? 'high' : undefined} loading={first ? 'eager' : 'lazy'} decoding="async" />}
        <span className="material-strip-name">{name}{chosen && <span aria-hidden="true"> ✓</span>}</span>
        <span className="material-strip-plus" aria-hidden="true" />
      </button>
    </h2>
    <div id={id} className="material-drawer" inert={!expanded} aria-hidden={!expanded}
      onTransitionEnd={event => {
        if (expanded && event.target === event.currentTarget && event.propertyName === 'grid-template-rows') showStrip(row.current)
      }}>
      <div>
        <div className="material-drawer-body">
          {preview && <LocalizedLink className="material-example" to={preview.to}>
            <StudioImage src={preview.src} srcSet={productSrcSet(preview.src)} sizes="(max-width: 760px) 90px, 120px" alt="" />
            <span>{preview.study && <small>{pt ? 'Estudo de cor' : 'Colour study'}</small>}
              {pt ? 'Ver na peça: ' : 'View on the '}{pieceName(preview, pt)} <span aria-hidden="true">→</span>
            </span>
          </LocalizedLink>}
          <div className="material-reference">
            {reference && <span>{reference}</span>}
            <button type="button" onClick={onDetails} aria-haspopup="dialog" aria-label={(pt ? 'Ver ' : 'View ') + name}>
              {pt ? 'Detalhes' : 'Details'} <span aria-hidden="true">↗</span>
            </button>
          </div>
          <button type="button" className="material-select" aria-pressed={chosen} onClick={onSelect}
            aria-label={(chosen ? (pt ? 'Selecionado' : 'Selected') : (pt ? 'Escolher' : 'Select')) + ' ' + name}>
            {chosen ? (pt ? '✓ Selecionado' : '✓ Selected') : (pt ? 'Escolher' : 'Select')}
          </button>
        </div>
      </div>
    </div>
  </article>
}
