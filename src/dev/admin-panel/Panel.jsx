import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import BrandLogo from '../../components/BrandLogo'
import { PanelProvider, usePanel } from './state'
import { canOpen, firstFor, groups, roles, sections } from './sections'
import { Button, Drawer, plural } from './ui'
import Home from './pages/Home'
import Requests from './pages/Requests'
import Sales from './pages/Sales'
import Customers from './pages/Customers'
import Deliveries from './pages/Deliveries'
import Homepage from './pages/Homepage'
import Photos from './pages/Photos'
import Products from './pages/Products'
import Statistics from './pages/Statistics'
import Marketing from './pages/Marketing'
import Settings from './pages/Settings'
import Team from './pages/Team'
import Account from './account/Account'

const pages = {
  inicio: Home, pedidos: Requests, vendas: Sales, clientes: Customers, entregas: Deliveries, 'pagina-inicial': Homepage,
  fotografias: Photos, produtos: Products, estatisticas: Statistics, marketing: Marketing, definicoes: Settings, equipa: Team,
}

function Navigation({ onGo }) {
  const { role, requests } = usePanel()
  const waiting = requests.filter(request => request.stage === 'new').length
  return (
    <nav className="ap-nav" aria-label="Painel">
      {groups.map(([group, items]) => {
        const open = items.filter(([key]) => canOpen(role, key))
        return open.length > 0 && (
          <div key={group}>
            <p>{group}</p>
            {open.map(([key, name]) => (
              <NavLink key={key} to={'/' + key} onClick={onGo}>
                {name}{key === 'pedidos' && waiting > 0 && <b aria-label={`${waiting} por responder`}>{waiting}</b>}
              </NavLink>
            ))}
          </div>
        )
      })}
    </nav>
  )
}

function RolePicker() {
  const { role, setRole } = usePanel()
  return (
    <label className="ap-role">
      <span>Ver como</span>
      <select value={role} onChange={event => setRole(event.target.value)}>{roles.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select>
    </label>
  )
}

function PublishBar() {
  const { changes, publish, role } = usePanel()
  const [open, setOpen] = useState(false)
  const list = Object.entries(changes)
  if (role !== 'admin') return null
  return (
    <div className={'ap-publish' + (list.length ? ' has-changes' : '')}>
      <p role="status">{list.length ? plural(list.length, 'mudança por publicar', 'mudanças por publicar') : 'Tudo publicado'}</p>
      {list.length > 0 && <><Button kind="quiet" onClick={() => setOpen(true)}>Rever</Button><Button kind="solid" onClick={publish}>Publicar</Button></>}
      {open && list.length > 0 && (
        <Drawer title="Por publicar" onClose={() => setOpen(false)} footer={<Button kind="solid" onClick={() => { publish(); setOpen(false) }}>Publicar</Button>}>
          <ul className="ap-plain-list">{list.map(([key, label]) => <li key={key}>{label}</li>)}</ul>
          <p className="ap-note">Depois de publicar, o site fica atualizado em poucos minutos. Cada mudança fica no histórico e pode ser anulada.</p>
        </Drawer>
      )}
    </div>
  )
}

function Message() {
  const { message, say } = usePanel()
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => say(''), 4500)
    return () => clearTimeout(timer)
  }, [message, say])
  return <div className="ap-message" role="status">{message && <p>{message}</p>}</div>
}

function Workspace() {
  const { role } = usePanel()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const key = pathname.slice(1).split('/')[0]
  const Current = pages[key]
  useEffect(() => { window.scrollTo?.(0, 0) }, [pathname])
  if (!Current || !canOpen(role, key)) return <Navigate to={'/' + firstFor(role)} replace />
  const name = sections.find(([id]) => id === key)[1]
  const quick = ['inicio', 'pedidos', 'fotografias', 'entregas'].filter(id => canOpen(role, id))
  return (
    <div className="ap-shell">
      <a className="ap-skip" href="#conteudo" onClick={event => { event.preventDefault(); document.getElementById('conteudo').focus() }}>Saltar para o conteúdo</a>
      <aside className="ap-side">
        <BrandLogo className="ap-logo" alt="STATVS" />
        <Navigation />
        <div className="ap-side-end">
          <RolePicker />
          <NavLink to="/conta/entrar">Ver a conta do cliente</NavLink>
        </div>
      </aside>
      <div className="ap-main">
        <div className="ap-top">
          <BrandLogo className="ap-logo ap-logo--small" alt="STATVS" />
          <p className="ap-sample">Desenho com dados de exemplo</p>
          <PublishBar />
        </div>
        <main id="conteudo" tabIndex={-1}><Current /></main>
      </div>
      <nav className="ap-bottom" aria-label="Atalhos">
        {quick.map(id => <NavLink key={id} to={'/' + id}>{sections.find(([other]) => other === id)[1]}</NavLink>)}
        <button type="button" onClick={() => setMenu(true)} aria-label={`Menu. Está em ${name}`}>Menu</button>
      </nav>
      {menu && (
        <Drawer title="Menu" onClose={() => setMenu(false)}>
          <Navigation onGo={() => setMenu(false)} />
          <div className="ap-side-end"><RolePicker /><NavLink to="/conta/entrar">Ver a conta do cliente</NavLink></div>
        </Drawer>
      )}
      <Message />
    </div>
  )
}

export default function Panel() {
  return (
    <PanelProvider>
      <Routes>
        <Route path="/conta/*" element={<Account />} />
        <Route path="*" element={<Workspace />} />
      </Routes>
    </PanelProvider>
  )
}
