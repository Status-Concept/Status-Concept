import { useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { usePageMotion } from '../../../hooks/usePageMotion'
import { SiteEnd, SiteTop } from './SiteFrame'
import AccountMenu from './AccountMenu'
import SignIn from './SignIn'
import Favourites from './Favourites'
import { Bought, MyData, Orders, Summary } from './AccountPages'
import Planner from '../terrace/Planner'
import { examplePlan } from '../terrace/examplePlan'

const firstLists = [
  { id: 'terrace', name: 'Terraço', pieces: ['sicily-modular-set', 'tokyo-lounge', 'glatz-fortano', 'tahiti-2'], note: '' },
  { id: 'pool', name: 'Piscina', pieces: ['crete-sun-lounger', 'gibraltar', 'glatz-sombrano-s-plus'], note: 'Confirmar se cabem três espreguiçadeiras.' },
  { id: 'dining', name: 'Mesa grande', pieces: ['local-product-2c87b088d9e8', 'bora-bora-slim', 'reno-dining-chair'], note: '' },
  { id: 'kitchen', name: 'Cozinha', pieces: ['4-burner-black-stainless-steel-gas-barbecue', 'black-stainless-steel-sink-cabinet-with-granite-top', 'black-stainless-steel-double-fridge-cabinet-with-granite-top', 'black-stainless-steel-double-door-cabinet-with-granite-top', 'black-stainless-steel-90-degree-corner-with-granite-top'], note: '' },
]

export default function Account() {
  const [lists, setLists] = useState(firstLists)
  const [person, setPerson] = useState({ name: 'Ana Exemplo', email: 'ana@example.com', news: true, reminders: true, history: false })
  const [plan, setPlan] = useState(examplePlan)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const content = useRef(null)
  usePageMotion(content, pathname)
  const props = { lists, setLists, person, setPerson }
  return (
    <div className="ap-account" id="root">
      <SiteTop />
      <div ref={content} data-no-translate>
        <Routes>
          <Route path="entrar" element={<SignIn onEnter={() => navigate('/conta/resumo')} />} />
          <Route path="*" element={(
            <div className="ac-shell">
              <AccountMenu person={person} first={pathname.endsWith('/resumo')} />
              <main className="ac-main" id="conteudo">
                <Routes>
                  <Route path="resumo" element={<Summary {...props} plan={plan} />} />
                  <Route path="favoritos" element={<Favourites {...props} />} />
                  <Route path="terraco" element={<Planner lists={lists} plan={plan} setPlan={setPlan} />} />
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
      <SiteEnd />
      <p className="ac-draft" data-no-translate><span>Desenho com dados de exemplo</span> <Link to="/inicio">Painel da equipa</Link></p>
    </div>
  )
}
