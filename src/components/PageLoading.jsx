import { getLangFromPath } from '../utils/language'

// Shown while the files of a page arrive. The words only appear when it takes a while.
export default function PageLoading() {
  return <div className="page-loading" role="status" data-no-translate>
    <span>{getLangFromPath(window.location.pathname) === 'pt' ? 'A carregar…' : 'Loading…'}</span>
  </div>
}
