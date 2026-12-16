import { useRef } from 'react'
import ImageDialog from './ImageDialog'

// Use the same controls for browsing products and for inspecting one piece.
export default function PhotoViewer({ pt, label, index, count, onSelect, onClose, caption, children, products = false }) {
  const drag = useRef(null)
  const move = step => onSelect((index + step + count) % count)
  const previous = products ? (pt ? 'Produto anterior' : 'Previous product') : (pt ? 'Imagem anterior' : 'Previous image')
  const next = products ? (pt ? 'Produto seguinte' : 'Next product') : (pt ? 'Imagem seguinte' : 'Next image')

  function start(event) {
    if (count < 2 || !event.isPrimary || event.button !== 0) return
    const target = event.currentTarget
    target.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, id: event.pointerId }
  }

  function track(event) {
    if (drag.current?.id !== event.pointerId || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const offset = event.clientX - drag.current.x
    event.currentTarget.style.translate = Math.max(-120, Math.min(120, offset)) + 'px'
  }

  function end(event) {
    if (drag.current?.id !== event.pointerId) return
    const offset = event.clientX - drag.current.x
    drag.current = null
    event.currentTarget.style.translate = ''
    if (event.type === 'pointerup' && Math.abs(offset) > 48) move(offset < 0 ? 1 : -1)
  }

  return <ImageDialog className="photo-viewer" label={label} onClose={onClose} onKeyDown={event => {
    if (count > 1 && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }}>
    <button className="viewer-close" type="button" aria-label={pt ? 'Fechar' : 'Close'} onClick={onClose}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
    </button>
    <div className="viewer-photo" onPointerDown={start} onPointerMove={track} onPointerUp={end}
      onPointerCancel={end} onLostPointerCapture={end} onDragStart={event => event.preventDefault()}>
      {children}
    </div>
    <div className="viewer-footer" data-no-translate>
      {count > 1 && <div className="viewer-steps">
        <button type="button" aria-label={previous} onClick={() => move(-1)}>←</button>
        <span role="status">{index + 1} / {count}</span>
        <button type="button" aria-label={next} onClick={() => move(1)}>→</button>
      </div>}
      {caption}
    </div>
  </ImageDialog>
}
