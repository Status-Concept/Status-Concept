import { useEffect } from 'react'

// While a panel is open, the keyboard and screen readers stay in it: everything around it goes to sleep.
// Call it before the effect that gives the focus back, so the page is awake again by then.
export function useInertPage(open, panel) {
  useEffect(() => {
    if (!open) return undefined
    const asleep = []
    for (let node = panel.current; node && node !== document.body; node = node.parentElement) {
      for (const other of node.parentElement?.children || []) {
        // The veil behind the panel closes it when it is clicked.
        if (other === node || other.hasAttribute('inert') || other.getAttribute('aria-hidden') === 'true') continue
        other.setAttribute('inert', '')
        asleep.push(other)
      }
    }
    return () => asleep.forEach(node => node.removeAttribute('inert'))
  }, [open, panel])
}
