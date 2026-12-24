import ZoomPhoto from './ZoomPhoto'
import ImageDialog from './ImageDialog'

// Use the same controls for browsing products and for inspecting one piece.
export default function PhotoViewer({ pt, label, index, count, onSelect, onClose, caption, children, products = false }) {
  const move = step => onSelect((index + step + count) % count)
  const previous = products ? (pt ? 'Produto anterior' : 'Previous product') : (pt ? 'Fotografia anterior' : 'Previous photo')
  const next = products ? (pt ? 'Produto seguinte' : 'Next product') : (pt ? 'Fotografia seguinte' : 'Next photo')

  return <ImageDialog className="photo-viewer" label={label} onClose={onClose} onKeyDown={event => {
    if (count > 1 && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }}>
    <button className="viewer-close" type="button" aria-label={pt ? 'Fechar' : 'Close'} onClick={onClose}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
    </button>
    <ZoomPhoto key={index} pt={pt} onSwipe={count > 1 ? move : undefined}>{children}</ZoomPhoto>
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
