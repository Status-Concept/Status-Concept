import { useEffect, useRef, useState } from 'react'

const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const home = { scale: 1, x: 0, y: 0 }
const centre = { x: 0, y: 0 }
// The photograph moves against the arrow, so the arrow shows what is on that side.
const arrows = { ArrowLeft: { x: 60, y: 0 }, ArrowRight: { x: -60, y: 0 }, ArrowUp: { x: 0, y: 60 }, ArrowDown: { x: 0, y: -60 } }
const distance = (a,b) => Math.hypot(a.x - b.x, a.y - b.y)
const midpoint = (a,b) => ({x: (a.x + b.x)/2, y: (a.y + b.y)/2})

// Remount on each gallery change so a previous pan can't hide the next item.
export default function ZoomPhoto({ pt, onSwipe, children }) {
  const panel = useRef(null)
  const pointers = useRef(new Map())
  const tap = useRef(null)
  const [pose, setPose] = useState(home)

  useEffect(() => {
    const node = panel.current
    const dialog = node.closest('dialog')
    function wheel(event) {
      if (event.ctrlKey || event.metaKey) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : 1
      adjust(node, Math.exp(clamp(-event.deltaY * unit * .002, -.45, .45)), pointer(event))
    }
    function key(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === '0') setPose(home)
      else if (['+', '=', '-'].includes(event.key)) adjust(node, event.key === '-' ? 1/1.5 : 1.5)
      else if (arrows[event.key] && node.dataset.zoomed === 'true') {
        event.stopPropagation() // Only a photograph at its normal size gives way to the next one.
        adjust(node, 1, centre, arrows[event.key])
      }
      else return
      event.preventDefault()
    }
    const reset = () => setPose(home)
    node.addEventListener('wheel', wheel, {passive: false})
    dialog.addEventListener('keydown', key)
    window.addEventListener('resize', reset)
    return () => {
      node.removeEventListener('wheel', wheel)
      dialog.removeEventListener('keydown', key)
      window.removeEventListener('resize', reset)
    }
  }, [])

  // Keep the material under the cursor or the midpoint of the pinch stationary.
  function adjust(node, factor, from = centre, to = from) {
    const { clientWidth: width, clientHeight: height } = node
    const image = node.querySelector('img')
    const ratio = image?.naturalWidth / image?.naturalHeight || width / height
    setPose(previous => {
      const scale = clamp(previous.scale * factor, 1, 5)
      if (scale === 1) return home
      const limitX = Math.max(0, (Math.min(width, height * ratio)*scale - width)/2)
      const limitY = Math.max(0, (Math.min(height, width / ratio)*scale - height)/2)
      const x = to.x + (previous.x - from.x) * scale / previous.scale
      const y = to.y + (previous.y - from.y) * scale / previous.scale
      return {scale, x: clamp(x,-limitX,limitX), y: clamp(y,-limitY,limitY)}
    })
  }
  function pointer(event) {
    const box = event.currentTarget.getBoundingClientRect()
    return {x:event.clientX - box.left - box.width/2, y:event.clientY - box.top - box.height/2}
  }
  function start(event) {
    const active = pointers.current
    if (event.button !== 0 || active.size >= 2) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const p = pointer(event)
    active.set(event.pointerId, p)
    tap.current = active.size === 1 ? p : null
  }
  function track(event) {
    const active = pointers.current
    const before = active.get(event.pointerId)
    if (!before) return
    const after = pointer(event)
    active.set(event.pointerId, after)
    if (active.size === 2) {
      const other = [...active.values()].find(p => p !== after)
      const factor = distance(after,other) / Math.max(1,distance(before,other))
      adjust(event.currentTarget, factor, midpoint(before,other), midpoint(after,other))
    } else if (pose.scale > 1) {
      adjust(event.currentTarget, 1, before, after)
    }
  }
  function end(event) {
    if (!pointers.current.delete(event.pointerId)) return
    const first = tap.current
    tap.current = null
    if (!first || event.type !== 'pointerup') return
    const last = pointer(event)
    const dx = last.x - first.x
    if (distance(first,last) < 7) {
      const { clientWidth, clientHeight } = event.currentTarget
      if (pose.scale === 1) adjust(event.currentTarget, 2.5, last)
      // Without dragging: a tap away from the middle brings that part to the middle, a tap in the middle goes back.
      else if (distance(last, centre) > Math.min(clientWidth, clientHeight) / 5) adjust(event.currentTarget, 1, last, centre)
      else setPose(home)
    } else if (pose.scale === 1 && Math.abs(dx) > Math.max(48,Math.abs(last.y - first.y))) {
      onSwipe?.(dx < 0 ? 1 : -1)
    }
  }

  return <>
    {/* A button that is switched off loses the focus, and the arrow keys of the viewer with it: these only say so. */}
    <div className="viewer-zoom" role="group" aria-label={pt ? 'Ampliação' : 'Zoom'}>
      <button type="button" aria-disabled={pose.scale === 1} aria-label={pt ? 'Reduzir' : 'Zoom out'} onClick={() => adjust(panel.current,1/1.5)}>−</button>
      <button type="button" className="viewer-reset" aria-label={(pt ? 'Repor ampliação' : 'Reset zoom') + ' (' + Math.round(pose.scale*100) + '%)'} onClick={() => setPose(home)}>{Math.round(pose.scale*100)}%</button>
      <button type="button" aria-disabled={pose.scale >= 5} aria-label={pt ? 'Ampliar' : 'Zoom in'} onClick={() => adjust(panel.current,1.5)}>+</button>
    </div>
    <div ref={panel} className="viewer-photo" data-zoomed={pose.scale > 1}
      onPointerDown={start} onPointerMove={track} onPointerUp={end} onPointerCancel={end}
      onLostPointerCapture={end} onDragStart={event => event.preventDefault()}>
      <div className="viewer-plane" style={{transform: 'translate('+pose.x+'px,'+pose.y+'px) scale('+pose.scale+')'}}>
        {children}
      </div>
    </div>
  </>
}
