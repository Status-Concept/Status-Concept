import { useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import BrandLogo from '../../../components/BrandLogo'
import SignIn from './SignIn'
import Favourites from './Favourites'
import { Bought, MyData, Orders, Summary, Terrace } from './AccountPages'

const pages = [['resumo', 'Resumo'], ['favoritos', 'Favoritos'], ['terraco', 'O meu terraço'], ['pedidos', 'Pedidos'], ['pecas', 'As minhas peças'], ['dados', 'Dados e privacidade']]
const firstLists = [
  { id: 'terrace', name: 'Terraço', pieces: ['tahiti-2', 'tahiti-coffee-table', 'manila', 'luanda'], note: '' },
  { id: 'pool', name: 'Piscina', pieces: ['gibraltar', 'crete-lounger', 'glatz-fortano'], note: 'Confirmar se cabem três espreguiçadeiras.' },
  { id: 'dining', name: 'Mesa grande', pieces: ['laguna-dining-table', 'reno-dining-chair'], note: '' },
]

export default function Account() {
  const [lists, setLists] = useState(firstLists)
  const [person, setPerson] = useState({ name: 'Ana Exemplo', email: 'ana@example.com', news: true, reminders: true, history: false })
  const navigate = useNavigate()
  const props = { lists, setLists, person, setPerson }
  return (
    <div className="ap-account">
      <header className="ac-top">
        <Link to="/conta/resumo" aria-label="STATVS"><BrandLogo className="ap-logo" alt="" /></Link>
        <p className="ap-sample">Desenho com dados de exemplo</p>
        <Link className="ap-link" to="/inicio">Voltar ao painel</Link>
      </header>
      <Routes>
        <Route path="entrar" element={<SignIn onEnter={() => navigate('/conta/resumo')} />} />
        <Route path="*" element={(
          <div className="ac-frame">
            <nav className="ac-nav" aria-label="A minha conta">
              {pages.map(([key, name]) => <NavLink key={key} to={'/conta/' + key}>{name}</NavLink>)}
              <Link to="/conta/entrar">Sair</Link>
            </nav>
            <main id="conteudo">
              <Routes>
                <Route path="resumo" element={<Summary {...props} />} />
                <Route path="favoritos" element={<Favourites {...props} />} />
                <Route path="terraco" element={<Terrace {...props} />} />
                <Route path="pedidos" element={<Orders />} />
                <Route path="pecas" element={<Bought />} />
                <Route path="dados" element={<MyData {...props} />} />
                <Route path="*" element={<Navigate to="/conta/entrar" replace />} />
              </Routes>
            </main>
          </div>
        )} />
      </Routes>
    </div>
  )
}
