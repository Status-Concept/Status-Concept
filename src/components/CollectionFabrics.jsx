import { useRef, useState } from 'react'
import LocalizedLink from './LocalizedLink'
import StudioImage from './StudioImage'
import { fabricLabel, fabricTitle } from '../data/fabrics'
import { fabricRoute, fabricVariants } from '../utils/collectionFabrics'
import { fabricChip, fabricChipSrcSet, productSrcSet } from '../utils/imageVariants'
import { titleOf } from '../utils/productList'
import { productSlug } from '../utils/productSlugs'
import { productThumbnail } from '../utils/productThumbnail'
import { fabricCode } from '../utils/terrace'
import '../styles/collection-fabrics.css'

export function FabricSelector({ variants, selected, onChange, pt, original, showNames = true }) {
  if (!variants.length) return null
  const labelClass = showNames ? 'fabric-name' : 'sr-only'
  return <div className="fabric-picker" data-no-translate>
    <div className="fabric-choices" role="group" aria-label={pt ? 'Cor do tecido' : 'Fabric colour'}>
      {original && <button type="button" aria-pressed={!selected} title="Original" onClick={() => onChange(null)}>
        <span className="fabric-texture"><StudioImage src={original} srcSet={productSrcSet(original)} sizes="104px" alt="" aria-hidden="true" width="104" height="104" /></span>
        <span className={labelClass}>Original</span>
      </button>}
      {variants.map(variant => (
        <button type="button" key={variant.name} aria-pressed={variant.name === selected}
          title={fabricLabel(variant.name)} onClick={() => onChange(variant)}>
          <span className="fabric-texture"><img src={fabricChip(variant.swatch)} srcSet={fabricChipSrcSet(variant.swatch)} alt="" aria-hidden="true" width="104" height="104" /></span>
          <span className={labelClass}>{fabricLabel(variant.name)}</span>
        </button>
      ))}
    </div>
    <div className="fabric-caption" aria-live="polite">
      <span key={selected}>{selected ? fabricLabel(selected) : original ? 'Original' : pt ? 'Escolha um tecido' : 'Select a fabric'}</span>
    </div>
  </div>
}

// Keep the last decoded photo above its replacement until the browser can paint the new one.
// The cover is local to this piece, so a late request cannot overwrite another choice.
// When it cannot be loaded, the one before leaves too: it is of another piece or another colour.
export function PiecePhoto({ src, pt, onError, ...props }) {
  const [last, setLast] = useState(null)
  const [failed, setFailed] = useState(null)
  const cover = useRef(null)
  const show = async ({ currentTarget: image }) => {
    const url = image.currentSrc
    try { await image.decode?.() } catch { return }
    if (!image.isConnected || image.currentSrc !== url) return
    const previous = cover.current
    if (previous && globalThis.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
      const fade = previous.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' })
      if (fade) await fade.finished.catch(() => {})
    }
    if (image.isConnected && image.currentSrc === url && previous === cover.current) setLast({ src, url })
  }
  return <>
    <StudioImage src={src} srcSet={productSrcSet(src)} alt="" decoding="async" onLoad={event => { setFailed(null); show(event) }} {...props} onError={event => { setFailed(src); onError?.(event) }} />
    {failed === src ? <span className="photo-failed" role="alert" data-no-translate>{pt ? 'Não foi possível carregar esta fotografia.' : 'This photograph could not be loaded.'}</span>
      : last && last.src !== src && <i key={src} ref={cover} className="piece-cover" aria-hidden="true"
      style={{ backgroundImage: `url("${last.url}")` }} />}
  </>
}

// Retain each link across changes so the focused piece stays reachable after a selection.
export function CollectionStrip({ pieces, currentId, fabric, pt, name, addressWith, listRef }) {
  if (!pieces?.length) return null
  const heading = pt ? 'Mais desta coleção' : 'More from this collection'
  const overview = addressWith && !currentId
  const label = name ? (pt ? `Peças ${name}` : `${name} pieces`) : heading
  const list = <>
    {!overview && <h2 className="fabric-strip-title ff">{heading}</h2>}
    <ul className={overview ? 'collection-pieces' : 'collection-pieces fabric-strip'} ref={listRef} aria-label={label} data-no-translate>
      {pieces.map((piece, index) => {
        const match = fabric && fabricVariants(piece).find(option => option.name === fabric)
        const to = addressWith ? addressWith({ piece: productSlug(piece.id), fabric: fabricCode(fabric) }) : fabricRoute(piece, match)
        return <li key={piece.id}>
          <LocalizedLink to={to} state={addressWith ? { keepPlace: true } : { product: piece }}
            aria-current={piece.id === currentId ? 'true' : undefined}>
            <div className="collection-thumbnail">
              <PiecePhoto src={match?.src || productThumbnail(piece)} sizes={`(max-width: 760px) 44vw, (max-width: 1080px) 33vw, ${overview ? 18 : 23}vw`}
                loading={index < 4 ? 'eager' : 'lazy'} />
            </div>
            <span>{fabricTitle(titleOf(piece, pt), match?.name)}</span>
          </LocalizedLink>
        </li>
      })}
    </ul>
  </>
  return addressWith ? list : <section id="collection-pieces" className="fabric-related statvs-frame">{list}</section>
}
