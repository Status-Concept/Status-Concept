import { useState } from 'react'
import { Link } from 'react-router-dom'
import { productById } from '../sample'
import { Button, Field, Photo, plural, Switch, Tag } from '../ui'

const orders = [
  { id: 'P-1048', date: '30 de dezembro', state: 'Recebido', step: 1, pieces: ['tahiti-2', 'tahiti-coffee-table'] },
  { id: 'P-0977', date: '4 de setembro', state: 'Entregue', step: 4, pieces: ['laguna-dining-table', 'laguna-dining-chair'] },
]
const steps = ['Recebido', 'Em contacto', 'Orçamento', 'Entregue']
const Pieces = ({ ids }) => <ul className="ac-row-photos">{ids.map(id => <li key={id}><Photo src={productById[id].cover} sizes="180px" /><small>{productById[id].name}</small></li>)}</ul>

export function Summary({ lists, person }) {
  const saved = lists.flatMap(list => list.pieces)
  return (
    <>
      <h1>Olá, {person.name.split(' ')[0]}.</h1>
      <section>
        <div className="ap-section-head"><h2>{plural(saved.length, 'peça guardada', 'peças guardadas')} em {plural(lists.length, 'lista', 'listas')}</h2><Link className="ap-link" to="/conta/favoritos">Ver favoritos</Link></div>
        <Pieces ids={saved.slice(0, 5)} />
      </section>
      <section>
        <div className="ap-section-head"><h2>O último pedido</h2><Link className="ap-link" to="/conta/pedidos">Ver pedidos</Link></div>
        <Order order={orders[0]} />
      </section>
      <section className="ac-visit"><img src="/photography/showroom-quinta-sunset-1200.webp" alt="Showroom da Quinta do Lago ao fim do dia" loading="lazy" /><div><h2>Ver ao vivo</h2><p>Leve a sua lista ao showroom da Quinta do Lago e experimente os tecidos.</p><Button>Marcar visita</Button></div></section>
    </>
  )
}

function Order({ order }) {
  return (
    <article className="ac-order">
      <p><b>{order.date}</b> <small>Pedido {order.id}</small></p>
      <ol className="ac-steps" aria-label={`Está em: ${order.state}`}>{steps.map((name, index) => <li key={name} className={index < order.step ? 'is-done' : ''} aria-current={index === order.step - 1 ? 'step' : undefined}>{name}</li>)}</ol>
      <Pieces ids={order.pieces} />
    </article>
  )
}

export const Orders = () => <><h1>Pedidos</h1>{orders.map(order => <section key={order.id}><Order order={order} /><div className="ap-actions"><Button>Escrever sobre este pedido</Button>{order.step === 4 && <Button kind="quiet">Pedir o mesmo outra vez</Button>}</div></section>)}</>

const fabrics = [['Lead Chiné', '/materials/sunbrella/lead-chine-3756.webp'], ['Savane Whisper', '/materials/sunbrella/savane-whisper-j349.webp'], ['Sooty', '/materials/sunbrella/sooty-3758.webp']]

export function Terrace({ lists }) {
  const pieces = lists[0].pieces
  const [size, setSize] = useState({ width: 6, depth: 4 })
  const [fabric, setFabric] = useState(fabrics[0][0])
  const area = (size.width * size.depth).toLocaleString('pt-PT', { maximumFractionDigits: 1 })
  return (
    <>
      <h1>O meu terraço</h1>
      <div className="ac-terrace">
        <figure className="ac-ground"><div style={{ aspectRatio: `${size.width} / ${size.depth}` }}><span>{size.width} m</span><span>{size.depth} m</span><b>{area} m²</b></div></figure>
        <div className="ap-form">
          <div className="ap-pair">{[['width', 'Largura em metros'], ['depth', 'Fundo em metros']].map(([key, name]) => <Field key={key} label={name}><input type="number" min="1" max="30" step="0.5" value={size[key]} onChange={event => setSize(now => ({ ...now, [key]: Math.min(30, Math.max(1, +event.target.value || 1)) }))} /></Field>)}</div>
          <fieldset><legend>Tecido preferido</legend><div className="ac-fabrics">{fabrics.map(([name, src]) => <button key={name} type="button" aria-pressed={fabric === name} onClick={() => setFabric(name)}><img src={src} alt="" /><small>{name}</small></button>)}</div></fieldset>
          <p className="ap-note">As medidas seguem com o pedido, para a loja confirmar o que cabe.</p>
        </div>
      </div>
      <section><h2>Peças escolhidas</h2><Pieces ids={pieces} /></section>
    </>
  )
}

export const Bought = () => (
  <>
    <h1>As minhas peças</h1>
    {['laguna-dining-table', 'laguna-dining-chair'].map(id => (
      <article key={id} className="ac-bought">
        <Photo src={productById[id].cover} sizes="320px" />
        <div><h2>{productById[id].name}</h2><p>Entregue em 18 de setembro. <Tag tone="good">Montada e confirmada</Tag></p><div className="ap-actions"><Button>Como cuidar</Button><Button>Pedir assistência</Button></div></div>
      </article>
    ))}
  </>
)

export function MyData({ person, setPerson }) {
  const [asked, setAsked] = useState(false)
  const [said, setSaid] = useState('')
  const set = values => setPerson(now => ({ ...now, ...values }))
  return (
    <>
      <h1>Dados e privacidade</h1>
      <div className="ac-narrow ap-form">
        <Field label="Nome"><input value={person.name} onChange={event => set({ name: event.target.value })} /></Field>
        <Field label="Email" hint="Entra com a conta Google"><input value={person.email} readOnly /></Field>
        <div className="ap-switches">
          <Switch label="Novidades por email" note="No máximo um por mês" checked={person.news} onChange={news => set({ news })} />
          <Switch label="Lembrar-me dos favoritos" note="Um email se ficarem parados" checked={person.reminders} onChange={reminders => set({ reminders })} />
          <Switch label="Mostrar peças que vi há pouco" checked={person.history} onChange={history => set({ history })} />
        </div>
        <div className="ap-actions"><Button onClick={() => setSaid('No site verdadeiro, descarrega um ficheiro com tudo.')}>Descarregar os meus dados</Button><Button kind="quiet" onClick={() => setAsked(true)}>Apagar a conta</Button></div>
        {asked && <div className="ac-ask" role="alert"><p>Apagar a conta tira os favoritos, as listas e o terraço. Não se pode anular.</p><div className="ap-actions"><Button kind="solid" onClick={() => { setAsked(false); setSaid('No desenho, nada foi apagado.') }}>Apagar tudo</Button><Button onClick={() => setAsked(false)}>Ficar com a conta</Button></div></div>}
        <p className="ap-note" role="status">{said}</p>
      </div>
    </>
  )
}
