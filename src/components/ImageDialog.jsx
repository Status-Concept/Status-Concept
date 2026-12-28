import { useEffect, useRef } from 'react'
import { useBackToClose } from '../hooks/useBackToClose'

// Mounted only while open. Native modal dialogs keep keyboard focus inside,
// make the background inert and support Escape without a custom focus trap.
export default function ImageDialog({ className, label, onClose, onKeyDown, children, compact = false }) {
  const ref = useRef(null)
  useBackToClose(true, onClose)
  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    const dialog = ref.current
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.({ preventScroll: true })
    }
  }, [])
  // A control that leaves with the photograph it belonged to takes the focus with it, and the arrow keys stop.
  useEffect(() => {
    if (!ref.current.contains(document.activeElement)) ref.current.focus({ preventScroll: true })
  }, [children])
  return (
    <dialog ref={ref} tabIndex={-1} className={className} aria-label={label} onKeyDown={onKeyDown}
      style={compact ? undefined : { width: '100vw', height: '100dvh', maxWidth: 'none', maxHeight: 'none', margin: 0, border: 0 }}
      onCancel={(event) => {
        // React also passes on the Esc of a photograph opened from inside this window.
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      {children}
    </dialog>
  )
}
