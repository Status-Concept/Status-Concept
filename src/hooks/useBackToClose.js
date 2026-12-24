import { useEffect, useRef } from 'react'

// On a phone, Back closes what is open over the page (menu, search, enlarged photograph) instead of
// leaving the page. Each open window adds one step to the history and closing takes it away.
const windows = [] // the last one is on top
let steps = 0 // how many of them have a step
let site = null // see followHistory
let returning = false // our own step back is on its way
let kept = null // the address to put back when it arrives

const addressNow = () => window.location.pathname + window.location.search + window.location.hash

function addSteps() {
  if (!site || returning) return
  for (; steps < windows.length; steps += 1) site.push({ ...window.history.state, overlay: true }, '')
}

// After every window of this moment has closed or opened again.
function removeSteps() {
  const extra = steps - windows.length
  if (extra <= 0 || returning) return
  steps = windows.length
  returning = true
  // A colour or a language chosen in the window belongs to the page under it. A link to that same page took the
  // place of the step, and the page still has to open again from the top.
  kept = { address: addressNow(), state: window.history.state?.usr, opened: !window.history.state?.overlay }
  window.history.go(-extra)
}

function onPop() {
  if (returning) {
    returning = false
    const { address, state, opened } = kept
    const open = () => site?.navigate(address, { replace: true, state })
    if (address !== addressNow()) open()
    // The browser puts the page back where it was only after this event, so the way to the top comes later.
    else if (opened) window.requestAnimationFrame(() => window.setTimeout(() => { if (address === addressNow()) open() }))
    addSteps()
    return
  }
  if (windows.length) {
    steps = Math.max(0, steps - 1)
    windows.pop().close()
  } else if (window.history.state?.overlay) {
    // The step of a window that is no longer open shows the same page: go past it.
    window.history.back()
  }
}

export function useBackToClose(open, onClose) {
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    if (!open || !window.matchMedia?.('(pointer: coarse)').matches) return undefined
    const entry = { close: () => close.current() }
    windows.push(entry)
    addSteps()
    return () => {
      const index = windows.indexOf(entry)
      if (index >= 0) windows.splice(index, 1)
      window.setTimeout(removeSteps, 0)
    }
  }, [open])
}

/** Watches the history for the windows above. The site calls it once, with the function that changes page. */
export function followHistory(navigate) {
  const { history } = window
  const push = history.pushState.bind(history)
  site = { push, navigate }
  // A page opened from a window takes the place of its step, so Back and Forward go from page to page.
  history.pushState = (...page) => {
    if (!steps || !windows.length) return push(...page)
    steps = 0
    return history.replaceState(...page)
  }
  window.addEventListener('popstate', onPop)
  return () => {
    window.removeEventListener('popstate', onPop)
    delete history.pushState
    site = null
    steps = 0
    returning = false
  }
}
