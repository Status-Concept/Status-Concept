import { Component } from 'react'
import { getLangFromPath } from '../utils/language'
import { closeOpening } from '../utils/opening'
import { openFailedPagesAgain } from '../utils/lazyPage'
import { isReloading } from '../utils/reloadOnce'

// Works without the router, because the router may be what failed.
export default class PageErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('Page failed to load', error)
    if (!isReloading()) closeOpening()
  }

  componentDidUpdate(previous) {
    if (!this.state.failed || previous.resetKey === this.props.resetKey) return
    openFailedPagesAgain()
    this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    if (isReloading()) return null
    if (this.props.fallback) return this.props.fallback
    const lang = getLangFromPath(window.location.pathname)
    const pt = lang === 'pt'
    return (
      <main className="not-found-page" data-no-translate>
        <span className="terrace-eyebrow">STATVS</span>
        <h1 className="ff" role="alert">{pt ? 'Não foi possível carregar esta página' : 'This page could not be loaded'}</h1>
        <div className="not-found-actions">
          <button type="button" className="cb cg" onClick={() => window.location.reload()}>{pt ? 'Recarregar a página' : 'Reload the page'}</button>
          <a className="cb co" href={`/${lang}/`}>{pt ? 'Ir para a página inicial' : 'Go to the home page'}</a>
        </div>
      </main>
    )
  }
}
