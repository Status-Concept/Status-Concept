import { useEffect, useState } from 'react'

const savedList = favorites => favorites.map(item => `${item.quantity || 1} × ${item.name || item.id}`).join('\n')

/** The message that names the pieces and materials the visitor chose. It loads the catalogue, so only an address that asks for them does. */
export function useSelectionDraft(params, favorites, pt) {
  const listsPieces = params.has('terrace') && favorites.length > 0
  const isBespoke = params.get('bespoke') === '1'
  const [draft, setDraft] = useState('')
  useEffect(() => {
    if (!listsPieces && !isBespoke) return undefined
    let current = true
    const load = listsPieces
      ? import('./terrace').then(({ savedState, terraceMessage }) => (
        favorites.some(item => savedState(item) === 'offered') ? terraceMessage(favorites, pt) : ''))
      : import('./bespoke').then(({ bespokeMessage }) => bespokeMessage(params, pt))
    // Without the catalogue, the names the pieces were saved with still tell the showroom what they are.
    load.catch(() => (listsPieces ? savedList(favorites) : '')).then(text => { if (current) setDraft(text) })
    return () => { current = false }
  }, [listsPieces, isBespoke, params, favorites, pt])
  return listsPieces || isBespoke ? draft : ''
}
