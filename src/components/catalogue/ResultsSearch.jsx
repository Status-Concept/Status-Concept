import { useState } from 'react'

/** The search box above the results, and the categories the results belong to. */
export default function ResultsSearch({ query, address, total, scopes, category, pt, onSearch, onScope }) {
  const [text, setText] = useState(query)
  const [shownAddress, setShownAddress] = useState(address)
  // Another list starts from its own search. The box stays, so the keyboard does not lose its place.
  if (shownAddress !== address) {
    setShownAddress(address)
    setText(query)
  }
  const label = pt ? 'Pesquisar produtos, coleções ou materiais' : 'Search products, collections or materials'
  const submit = event => {
    event.preventDefault()
    onSearch(text.trim())
  }
  const scope = (key, label, count) => (
    <button key={key || 'all'} type="button" className={category === key ? 'active' : ''} aria-pressed={category === key} onClick={() => onScope(key)}>
      <span>{label}</span><small data-no-translate>{count}</small>
    </button>
  )
  return <>
    <form className="rd-results-search" role="search" onSubmit={submit}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none">
        <circle cx="10.8" cy="10.8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="m15.7 15.7 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <label className="sr-only" htmlFor="results-search-input">{label}</label>
      <input
        id="results-search-input"
        className="ff"
        type="search"
        value={text}
        autoComplete="off"
        placeholder={pt ? 'O que procura?' : 'Search products'}
        onChange={event => setText(event.target.value)}
      />
      {text && <button type="button" className="site-search-clear fs" onClick={() => { setText(''); document.getElementById('results-search-input').focus() }}>Clear</button>}
      <button type="submit" className="fs">Search <span aria-hidden="true">→</span></button>
    </form>
    {(total > 0 || category) && <div className="rd-search-scopes" role="group" aria-label={pt ? 'Filtrar resultados por categoria' : 'Filter search results by category'}>
      {scope(null, 'All', total)}
      {scopes.map(({ key, label, count }) => scope(key, label, count))}
    </div>}
  </>
}
