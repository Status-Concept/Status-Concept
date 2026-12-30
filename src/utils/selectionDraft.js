import { useEffect, useState } from 'react'

const empty = { text: '', rows: [] }

/** The message that names the pieces and materials the visitor chose, after `opening` when there is one. It loads the catalogue, so only an address that asks for them does. */
export function useSelectionDraft(params, favorites, pt, opening) {
  const listsPieces = params.has('terrace') && favorites.length > 0
  const kind = listsPieces ? 'terrace' : params.get('bespoke') === '1' ? 'bespoke' : ''
  // Load the formatter, not a snapshot of the visitor's changing list.
  const [loaded, setLoaded] = useState(null)
  useEffect(() => {
    if (!kind) return undefined
    let current = true
    const load = kind === 'terrace' ? import('./terrace') : import('./bespoke')
    load.catch(() => null).then(module => { if (current) setLoaded({ kind, module }) })
    return () => { current = false }
  }, [kind])
  if (!kind) return empty
  if (loaded?.kind !== kind) return { ...empty, pending: true }
  if (!loaded.module) return { ...empty, failed: true }
  return listsPieces
    ? loaded.module.terraceDraft(favorites, pt, opening)
    : { ...empty, text: loaded.module.bespokeMessage(params, pt) }
}
