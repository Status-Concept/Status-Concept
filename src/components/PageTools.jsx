import { useState } from 'react'
import { siteAddress } from '../utils/siteAddress'

/** Sends the address of a page: the phone's own menu where there is one, otherwise it is copied. `page` is written as /product/duna. */
export function ShareButton({ page, title, pt }) {
  const [copied, setCopied] = useState(null)
  const url = siteAddress(page, pt)
  const share = async () => {
    // A computer has a share menu too, but there the visitor wants the address.
    if (navigator.share && window.matchMedia?.('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return <span className="page-tool" data-no-translate>
    <button type="button" className="terrace-copy" onClick={share}>{pt ? 'Partilhar' : 'Share'}</button>
    <span aria-live="polite">{copied === true ? (pt ? 'Endereço copiado' : 'Address copied') : ''}</span>
    {copied === false && <input readOnly aria-label={pt ? 'Endereço desta página' : 'Address of this page'} value={url} onFocus={event => event.target.select()} />}
  </span>
}

// `only` names the one part of the page that goes on paper. Without it, and with the keys of the browser, the page prints as usual.
function print(only) {
  const page = document.documentElement
  if (only) {
    page.dataset.printOnly = only
    window.addEventListener('afterprint', () => { delete page.dataset.printOnly }, { once: true })
  }
  window.print()
}

export function PrintButton({ pt, only }) {
  return <button type="button" className="terrace-copy page-print" data-no-translate onClick={() => print(only)}>
    {pt ? 'Imprimir ou guardar em PDF' : 'Print or save as PDF'}
  </button>
}
