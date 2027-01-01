import { Link, NavLink } from 'react-router-dom'

const Icon = ({ children }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
const pages = [
  ['resumo', 'Resumo', <path key="i" d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />],
  ['favoritos', 'Favoritos', <path key="i" d="M12 20S4 15.4 4 9.5A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 8 2.3C20 15.4 12 20 12 20z" />],
  ['terraco', 'Terraço', <path key="i" d="M4 4h16v16H4zM4 10h9V4M13 10v3M20 14h-6v6" />],
  ['pedidos', 'Pedidos', <path key="i" d="M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9.5 8.5h5M9.5 12.5h5" />],
  ['pecas', 'Peças', <path key="i" d="M6 11V6.5A2.5 2.5 0 0 1 8.5 4h7A2.5 2.5 0 0 1 18 6.5V11M4 11.5a2 2 0 0 1 4 0V14h8v-2.5a2 2 0 0 1 4 0V18H4zM6 18v2M18 18v2" />],
  ['dados', 'Definições', <path key="i" d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9M15 5.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9 14.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />],
]

/** The pages of the account, down the left side. On a phone this list is the first page, and each page leads back to it. */
export default function AccountMenu({ person, first }) {
  return (
    <div className={'ac-side' + (first ? ' is-first' : '')}>
      <nav className="ac-menu" aria-label="A minha conta">
        <b>{person.name}</b>
        <ul>{pages.map(([key, name, icon]) => <li key={key}><NavLink to={'/conta/' + key}><Icon>{icon}</Icon>{name}</NavLink></li>)}</ul>
        <Link to="/conta/entrar"><Icon><path d="M14 4h5v16h-5M4 12h10M10.5 8.5 14 12l-3.5 3.5" /></Icon>Sair</Link>
      </nav>
      <Link className="ac-back" to="/conta/resumo"><Icon><path d="M14.5 5.5 8 12l6.5 6.5" /></Icon>A minha conta</Link>
    </div>
  )
}
