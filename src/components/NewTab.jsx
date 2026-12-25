import { useLocation } from 'react-router-dom'
import { getLangFromPath } from '../utils/language'
import { newTabNote } from '../utils/newTabNote'

/**
 * The end of the text of a link that opens a new tab: the arrow for who sees it, and the words for who hears it.
 * "↗" is only for these; a link to another page of the site has no arrow.
 */
export default function NewTab() {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  return <><span aria-hidden="true">↗</span><span className="sr-only" data-no-translate> {newTabNote(pt)}</span></>
}
