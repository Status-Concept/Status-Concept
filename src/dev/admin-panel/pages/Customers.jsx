import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePanel } from '../state'
import { customers, productById, stageName } from '../sample'
import { Button, Choice, Drawer, Field, Page, Photo, plural, stageTone, Tag } from '../ui'

const lists = [
  ['all', 'Todos', () => true], ['saved', 'Guardaram e não pediram', (customer, asked) => !asked && customer.saved.length > 0],
  ['bought', 'Já compraram', customer => customer.bought.length > 0], ['news', 'Querem novidades', customer => customer.news], ['trade', 'Arquitetos e hotéis', customer => ['Arquiteto', 'Hotel', 'Restaurante'].includes(customer.kind)],
]
const Pieces = ({ ids }) => <ul className="ap-small-pieces">{ids.map(id => <li key={id}><Photo src={productById[id].cover} sizes="120px" /><small>{productById[id].name}</small></li>)}</ul>

export default function Customers() {
  const { requests, say } = usePanel()
  const [list, setList] = useState('all')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(null)
  const of = customer => requests.filter(request => request.customer === customer.name)
  const test = lists.find(([key]) => key === list)[2]
  const words = search.trim().toLocaleLowerCase('pt')
  const shown = customers.filter(customer => test(customer, of(customer).length) && (!words || (customer.name + customer.email).toLocaleLowerCase('pt').includes(words)))
  return (
    <Page title="Clientes" lead="Quem criou conta ou enviou um pedido.">
      <div className="ap-filters">
        <Choice label="Lista" value={list} onChange={setList} options={lists} />
        <div><input type="search" aria-label="Procurar cliente" placeholder="Procurar cliente" value={search} onChange={event => setSearch(event.target.value)} /></div>
      </div>
      <ul className="ap-people">
        {shown.map(customer => (
          <li key={customer.id}>
            <button type="button" onClick={() => setOpen(customer)}>
              <span><b>{customer.name}</b><small>{customer.kind}, desde {customer.since}</small></span>
              <span className="ap-people-photos">{customer.saved.slice(0, 4).map(id => <Photo key={id} src={productById[id].cover} sizes="80px" />)}</span>
              <small>{plural(customer.saved.length, 'peça guardada', 'peças guardadas')}, {plural(of(customer).length, 'pedido', 'pedidos')}</small>
            </button>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="ap-note ap-gap">Ninguém nesta lista.</p>}
      {open && (
        <Drawer title={open.name} onClose={() => setOpen(null)} footer={<><Button kind="solid" onClick={() => say('No painel verdadeiro, abre um email novo.')}>Escrever email</Button><Button onClick={() => say('No painel verdadeiro, descarrega tudo o que a loja tem desta pessoa.')}>Descarregar dados</Button></>}>
          <p className="ap-facts">{open.kind}, {open.showroom}. {open.email}. {open.news ? 'Aceitou receber novidades.' : 'Não quer receber novidades.'}</p>
          <div><h3>Favoritos</h3><Pieces ids={open.saved} /></div>
          {of(open).length > 0 && <div><h3>Pedidos</h3><ul className="ap-plain-list">{of(open).map(request => <li key={request.id}><Link to={'/pedidos/' + request.id}>{request.id}</Link> <Tag tone={stageTone[request.stage]}>{stageName(request.stage)}</Tag></li>)}</ul></div>}
          {open.bought.length > 0 && <div><h3>Já comprou</h3><Pieces ids={open.bought} /></div>}
          <Field label="Notas da equipa" hint="O cliente nunca as vê"><textarea rows={3} defaultValue={open.note} /></Field>
          <p className="ap-note">Se a pessoa pedir para apagar a conta, tudo isto desaparece. Os pedidos ficam sem nome, só para as contas.</p>
        </Drawer>
      )}
    </Page>
  )
}
