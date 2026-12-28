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
    const selector = '[data-reveal]'
    const hasReveals = root.querySelector(selector)
    // A view gets either one short dissolve or its own coordinated reveals.
    const entrance = !drawn && !hasReveals && root.animate?.([{ opacity: .8 }, { opacity: 1 }], {
      duration: 230, easing: 'ease-out',
    })
    if (!window.IntersectionObserver || !hasReveals) {
      if (!entrance) return
      const cancel = () => entrance.cancel()
      motion?.addEventListener?.('change', cancel)
      return () => {
        motion?.removeEventListener?.('change', cancel)
        cancel()
      }
    }

    // The lead photo and its markers need the same starting frame on a cold load.
    function photoReady({ target }) {
      const group = target.closest('[data-reveal-state="loading"]')
      if (group && group.querySelector('img') === target) group.dataset.revealState = 'enter'
    }

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || target.dataset.revealState !== 'waiting') continue
        observer.unobserve(target)
        const photo = target.dataset.reveal === 'photo' && target.querySelector('img')
        target.dataset.revealState = photo && !photo.complete ? 'loading' : 'enter'
      }
    })

    function observe(node) {
      if (node.dataset.revealState || node.matches(':focus-within')) return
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

    // Finish a reveal once. A CSS :focus-within override alone replays it on blur.
    function finishOnFocus({ target }) {
      const group = target.closest(selector)
      if (group) release(group)
    }
    root.addEventListener('focusin', finishOnFocus)
    root.addEventListener('load', photoReady, true)
    root.addEventListener('error', photoReady, true)
    root.querySelectorAll(selector).forEach(observe)
    const changes = new MutationObserver(records => {
      for (const record of records) {
        visit(record.removedNodes, release)
        visit(record.addedNodes, observe)
      }
    })
    changes.observe(root, { subtree: true, childList: true })

    function stop() {
      root.removeEventListener('focusin', finishOnFocus)
      root.removeEventListener('load', photoReady, true)
      root.removeEventListener('error', photoReady, true)
      observer.disconnect()
      changes.disconnect()
      root.querySelectorAll('[data-reveal-state]').forEach(node => delete node.dataset.revealState)
      motion?.removeEventListener?.('change', stop)
    }
    motion?.addEventListener?.('change', stop)
    return stop
  }, [contentRef, view])
}
