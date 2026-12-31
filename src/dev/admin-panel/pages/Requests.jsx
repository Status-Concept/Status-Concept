import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { usePanel } from '../state'
import { lostReasons, productById, stageName, stages } from '../sample'
import { age, Button, Choice, Drawer, Field, Page, Photo, plural, stageTone, Tag } from '../ui'

const people = ['Vendas 1', 'Vendas 2']

function Details({ request, onClose, onStage, onEdit }) {
  const { say } = usePanel()
  const steps = [['Chegou pelo site', age(request.hours)], ...(request.owner ? [[`Ficou com ${request.owner}`, '']] : []), ...(request.stage === 'new' ? [] : [[`Passou a «${stageName(request.stage)}»`, '']])]
  return (
    <Drawer title={request.customer} onClose={onClose} footer={<><Button kind="solid" onClick={() => say('No painel verdadeiro, abre o email já com a resposta começada.')}>Responder por email</Button><Button onClick={() => say('No painel verdadeiro, abre a conversa no WhatsApp.')}>WhatsApp</Button></>}>
      <p className="ap-facts">{request.kind}, {request.showroom}. Pedido {request.id}, {age(request.hours)}.{request.source && ` Conheceu a loja por: ${request.source}.`}</p>
      {request.note && <blockquote className="ap-quote">{request.note}</blockquote>}
      <div>
        <h3>Peças pedidas</h3>
        <ul className="ap-request-pieces">{request.pieces.map(([id, count, fabric]) => <li key={id}><Photo src={productById[id].cover} sizes="96px" /><span><b>{productById[id].name}</b><small>{plural(count, 'unidade', 'unidades')}{fabric && `, tecido ${fabric}`}</small></span></li>)}</ul>
      </div>
      <Field label="Fase"><select value={request.stage} onChange={event => onStage(request.id, event.target.value)}>{stages.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></Field>
      {request.stage === 'lost' && <Field label="Porque se perdeu"><select value={request.reason} onChange={event => onEdit(request.id, { reason: event.target.value })}><option value="">Escolher</option>{lostReasons.map(reason => <option key={reason}>{reason}</option>)}</select></Field>}
      <div className="ap-pair">
        <Field label="Quem trata"><select value={request.owner} onChange={event => onEdit(request.id, { owner: event.target.value })}><option value="">Ninguém</option>{people.map(name => <option key={name}>{name}</option>)}</select></Field>
        <Field label="Próximo contacto"><select value={request.next} onChange={event => onEdit(request.id, { next: event.target.value })}>{['', 'Hoje', 'Amanhã', 'Sexta-feira', 'Segunda-feira', 'Atrasado'].map(day => <option key={day} value={day}>{day || 'Sem data'}</option>)}</select></Field>
      </div>
      <Field label="Notas da equipa" hint="O cliente nunca as vê"><textarea rows={3} defaultValue="" /></Field>
      <div><h3>O que já aconteceu</h3><ol className="ap-timeline">{steps.map(([what, when]) => <li key={what}>{what} {when && <small>{when}</small>}</li>)}</ol></div>
    </Drawer>
  )
}

export default function Requests() {
  const { requests, setRequests, setSales, log, say } = usePanel()
  const { '*': address } = useParams()
  const navigate = useNavigate()
  const [showroom, setShowroom] = useState('')
  const [dragged, setDragged] = useState('')
  const [over, setOver] = useState('')
  const open = requests.find(request => request.id === address.split('/')[1])
  const shown = requests.filter(request => !showroom || request.showroom === showroom)
  const edit = (id, values) => setRequests(now => now.map(request => request.id === id ? { ...request, ...values } : request))
  const toStage = (id, stage) => {
    const request = requests.find(item => item.id === id)
    if (!request || request.stage === stage) return
    edit(id, { stage })
    log(`Passou o pedido ${id} a «${stageName(stage)}»`, 'Pedidos')
    // A sold request becomes a sale, which is what the statistics count. Moving it back takes the sale away.
    setSales(now => [...(stage === 'sold' ? request.pieces.map(([piece, count], index) => ({ id: `V-${id}-${index}`, date: '31 dez', piece, count, showroom: request.showroom, seller: request.owner || 'Vendas 1', from: id })) : []), ...now.filter(sale => sale.from !== id)])
    say(stage === 'sold' ? 'Vendido. As peças entraram nas Vendas.' : `Passou a «${stageName(stage)}».`)
  }
  return (
    <Page title="Pedidos" lead="Arraste um pedido para a fase seguinte, ou abra-o para ver tudo." actions={<Choice label="Showroom" value={showroom} onChange={setShowroom} options={[['', 'Todos'], ['Quinta do Lago', 'Quinta do Lago'], ['Almancil', 'Almancil']]} />}>
      <div className="ap-board">
        {stages.map(([stage, name]) => {
          const list = shown.filter(request => request.stage === stage)
          return (
            <section key={stage} aria-label={name} className={over === stage ? 'is-over' : ''} onDragOver={event => { event.preventDefault(); setOver(stage) }} onDragLeave={() => setOver('')} onDrop={event => { event.preventDefault(); toStage(dragged, stage); setOver('') }}>
              <h2><Tag tone={stageTone[stage]}>{name}</Tag><small>{list.length}</small></h2>
              {list.map(request => (
                <div key={request.id} draggable onDragStart={event => { event.dataTransfer.setData('text/plain', request.id); setDragged(request.id) }}><button type="button" onClick={() => navigate('/pedidos/' + request.id)}>
                  <span className="ap-board-photos">{request.pieces.map(([id]) => <Photo key={id} src={productById[id].cover} sizes="80px" />)}</span>
                  <b>{request.customer}</b>
                  <small>{request.pieces.map(([id, count]) => `${count} × ${productById[id].name}`).join(', ')}</small>
                  <span className="ap-board-end"><small>{age(request.hours)}</small>{request.reason ? <small>{request.reason}</small> : request.next && <small className={request.next === 'Atrasado' ? 'is-late' : ''}>{request.next === 'Atrasado' ? 'Contacto atrasado' : request.next}</small>}</span>
                </button></div>
              ))}
              {!list.length && <p className="ap-note">Sem pedidos nesta fase.</p>}
            </section>
          )
        })}
      </div>
      {open && <Details request={open} onClose={() => navigate('/pedidos')} onStage={toStage} onEdit={edit} />}
    </Page>
  )
}
