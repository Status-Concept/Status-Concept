import { useState } from 'react'
import { Link } from 'react-router-dom'
import { productById } from '../sample'
import { Arrow, Button, Field, Photo, Switch } from '../ui'
import MiniPlan from '../terrace/MiniPlan'

const orders = [
  { id: 'P-1048', date: '30 de dezembro', state: 'Recebido', step: 1, pieces: ['tahiti-2', 'tahiti-coffee-table'] },
  { id: 'P-0977', date: '4 de setembro', state: 'Entregue', step: 4, pieces: ['laguna-dining-table', 'laguna-dining-chair'] },
]
const steps = ['Recebido', 'Em contacto', 'Orçamento', 'Entregue']
const Pieces = ({ ids }) => <ul className="ac-row-photos">{ids.map(id => <li key={id}><Photo src={productById[id].cover} sizes="180px" /><small>{productById[id].name}</small></li>)}</ul>

const Head = ({ title, children }) => <header className="ac-head"><h1>{title}</h1>{children}</header>

export function Summary({ lists, person, plan }) {
  const saved = [...new Set(lists.flatMap(list => list.pieces))]
  return (
    <>
      <Head title={`Olá, ${person.name.split(' ')[0]}`} />
      <div className="ac-two">
        <section data-reveal=""><Link className="ac-open" to="/conta/terraco"><MiniPlan plan={plan} /><h2>O meu terraço <Arrow /></h2></Link></section>
        <section data-reveal="" data-reveal-order="1"><Link className="ac-open" to="/conta/pedidos"><Pieces ids={orders[0].pieces} /><Steps order={orders[0]} /><h2>Último pedido <Arrow /></h2></Link></section>
      </div>
      <section data-reveal=""><Link className="ac-open" to="/conta/favoritos"><Pieces ids={saved.slice(0, 5)} /><h2>Favoritos <small>{saved.length}</small> <Arrow /></h2></Link></section>
      <section className="ac-visit" data-reveal="photo"><img src="/photography/showroom-quinta-sunset-1200.webp" alt="Showroom da Quinta do Lago ao fim do dia" loading="lazy" /><div><h2>Ver ao vivo</h2><Button>Marcar visita</Button></div></section>
    </>
  )
}

const Steps = ({ order }) => <ol className="ac-steps" aria-label={`Está em: ${order.state}`}>{steps.map((name, index) => <li key={name} className={index < order.step ? 'is-done' : ''} aria-current={index === order.step - 1 ? 'step' : undefined}>{name}</li>)}</ol>

export const Orders = () => (
  <>
    <Head title="Pedidos" />
    {orders.map(order => (
      <article key={order.id} className="ac-order" data-reveal="">
        <div><h2>{order.date}</h2><small>{order.id}</small><Steps order={order} /><div className="ap-actions"><Button>Falar connosco</Button>{order.step === 4 && <Button kind="quiet">Pedir outra vez</Button>}</div></div>
        <Pieces ids={order.pieces} />
      </article>
    ))}
  </>
)

export const Bought = () => (
  <>
    <Head title="As minhas peças" />
    <div className="ac-two">
      {['laguna-dining-table', 'laguna-dining-chair'].map((id, index) => (
        <article key={id} className="ac-bought" data-reveal="" data-reveal-order={index}>
          <Photo src={productById[id].cover} sizes="(max-width: 900px) 90vw, 45vw" />
          <h2>{productById[id].name}</h2><small>Entregue a 18 de setembro</small>
          <div className="ap-actions"><Button>Como cuidar</Button><Button kind="quiet">Pedir assistência</Button></div>
        </article>
      ))}
    </div>
  </>
)

export function MyData({ person, setPerson }) {
  const [asked, setAsked] = useState(false)
  const [said, setSaid] = useState('')
  const set = values => setPerson(now => ({ ...now, ...values }))
  return (
    <>
      <Head title="Definições" />
      <section className="ac-set">
        <h2>Dados</h2>
        <div><Field label="Nome"><input value={person.name} onChange={event => set({ name: event.target.value })} /></Field><Field label="Email"><input value={person.email} readOnly /></Field></div>
      </section>
      <section className="ac-set">
        <h2>Avisos</h2>
        <div>
          <Switch label="Novidades por email" checked={person.news} onChange={news => set({ news })} />
          <Switch label="Lembretes dos favoritos" checked={person.reminders} onChange={reminders => set({ reminders })} />
        </div>
      </section>
      <section className="ac-set">
        <h2>Privacidade</h2>
        <div>
          <Switch label="Peças que vi há pouco" checked={person.history} onChange={history => set({ history })} />
          <div className="ap-actions"><Button onClick={() => setSaid('No site verdadeiro, descarrega um ficheiro com tudo.')}>Descarregar dados</Button><Button kind="quiet" onClick={() => setAsked(true)}>Apagar a conta</Button></div>
          {asked && <div className="ac-ask" role="alert"><p>Apaga favoritos, listas e terraço. Não se pode anular.</p><div className="ap-actions"><Button kind="solid" onClick={() => { setAsked(false); setSaid('No desenho, nada foi apagado.') }}>Apagar tudo</Button><Button onClick={() => setAsked(false)}>Cancelar</Button></div></div>}
          <p className="ap-note" role="status">{said}</p>
        </div>
      </section>
    </>
  )
}
