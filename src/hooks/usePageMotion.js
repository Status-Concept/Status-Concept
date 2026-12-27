import { useLayoutEffect } from 'react'
import { openingInSight } from '../utils/opening'

// Keep native scrolling. Each group enters once, including items added by
// “View all sets” and chapters that only have a box after opening <details>.
export function usePageMotion(contentRef, view) {
  useLayoutEffect(() => {
    const root = contentRef.current
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!root || motion?.matches) return

    // A server-drawn first screen is already visible. Never fade it out.
    const drawn = openingInSight()
    const entrance = !drawn && root.animate?.([{ opacity: .62 }, { opacity: 1 }], {
      duration: 420, easing: 'cubic-bezier(.22,.72,.24,1)',
    })
    const selector = '[data-reveal]'
    const cancelEntrance = () => { if (entrance) entrance.cancel() }
    if (!window.IntersectionObserver || !root.querySelector(selector)) return cancelEntrance
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        target.dataset.revealState = 'enter'
      }
    })

    function observe(node) {
      if (node.dataset.revealState) return
      if (drawn && node.getBoundingClientRect().top < window.innerHeight && node.getClientRects().length) return
      node.dataset.revealState = 'waiting'
      observer.observe(node)
    }

    function release(node) {
      observer.unobserve(node)
      delete node.dataset.revealState
    }

    function visit(nodes, action) {
      for (const node of nodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue
        if (node.matches(selector)) action(node)
        node.querySelectorAll(selector).forEach(action)
      }
    }

    root.querySelectorAll(selector).forEach(observe)
    const changes = new MutationObserver(records => {
      for (const record of records) {
        visit(record.removedNodes, release)
        visit(record.addedNodes, observe)
      }
    })
    changes.observe(root, { subtree: true, childList: true })

    function stop() {
      cancelEntrance()
      observer.disconnect()
      changes.disconnect()
      root.querySelectorAll('[data-reveal-state]').forEach(node => delete node.dataset.revealState)
      motion?.removeEventListener?.('change', stop)
    }
    motion?.addEventListener?.('change', stop)
    return stop
  }, [contentRef, view])
}
