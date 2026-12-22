const KEY = 'statvs-chunk-reload'
const PAUSE = 60_000
let reloading = false

// The old page stays on screen until the new one answers.
export const isReloading = () => reloading

// After a publication the old page files no longer exist, and a reload brings
// the new ones. If a recent reload did not help, the visitor gets a message.
export function reloadOnce({ storage, now = Date.now(), reload = () => window.location.reload() } = {}) {
  try {
    const store = storage || window.sessionStorage
    if (now - Number(store.getItem(KEY) || 0) < PAUSE) return false
    store.setItem(KEY, String(now))
  } catch {
    // Without storage there is no way to know, so never risk a reload loop.
    return false
  }
  reloading = true
  reload()
  return true
}
