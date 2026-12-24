import { useEffect, useRef } from 'react'

// On a phone, Back closes what is open over the page (menu, search, enlarged photograph)
// instead of leaving the page. Opening adds one step to the history and closing takes it away.
let leaving = 0

export function useBackToClose(open, onClose) {
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    if (!open || !window.matchMedia?.('(pointer: coarse)').matches) return undefined
    // Closed and opened again at once: the step is still there.
    if (leaving) window.clearTimeout(leaving)
    else window.history.pushState({ ...window.history.state, overlay: true }, '')
    leaving = 0
    let wentBack = false
    const onBack = () => {
      wentBack = true
      close.current()
    }
    window.addEventListener('popstate', onBack)
    return () => {
      window.removeEventListener('popstate', onBack)
      // A link followed from the menu or the search has already added its own step.
      if (wentBack || !window.history.state?.overlay) return
      leaving = window.setTimeout(() => {
        leaving = 0
        window.history.back()
      }, 0)
    }
  }, [open])
}

// Coming back from that link lands on the step of the menu, which shows the same page: go past it.
export function skipClosedOverlays() {
  const skip = ({ state }) => { if (state?.overlay) window.history.back() }
  window.addEventListener('popstate', skip)
  return () => window.removeEventListener('popstate', skip)
}
