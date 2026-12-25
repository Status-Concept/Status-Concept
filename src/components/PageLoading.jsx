import { useLocation } from 'react-router-dom'
import { getLangFromPath } from '../utils/language'

// Shown while the files of a page arrive. The words only appear when it takes a while.
export default function PageLoading() {
  const { pathname } = useLocation()
  return <div className="page-loading" role="status" data-no-translate>
    <span>{getLangFromPath(pathname) === 'pt' ? 'A carregar…' : 'Loading…'}</span>
  </div>
}
