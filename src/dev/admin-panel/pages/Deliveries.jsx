import { useState } from 'react'
import { usePanel } from '../state'
import { deliveryStates, productById } from '../sample'
import { Button, Choice, Drawer, Field, Page, Photo, Tag } from '../ui'

const steps = [['before', 'Antes'], ['during', 'Durante'], ['after', 'Depois']]

export default function Deliveries() {
  const { deliveries, setDeliveries, log, say } = usePanel()
  const [state, setState] = useState('')
  const [chosen, setChosen] = useState('')
  const [shots, setShots] = useState({})
  const [step, setStep] = useState('before')
  const open = deliveries.find(delivery => delivery.id === chosen)
  const edit = (id, next) => { setDeliveries(now => now.map(delivery => delivery.id === id ? { ...delivery, state: next } : delivery)); log(`Entrega ${id}: ${deliveryStates[next][0].toLowerCase()}`, 'Entregas'); say(deliveryStates[next][0] + '.') }
  const add = event => {
    const files = [...event.target.files].map(file => URL.createObjectURL(file))
    event.target.value = ''
    setShots(now => ({ ...now, [chosen + step]: [...(now[chosen + step] || []), ...files] }))
  }
  return (
    <Page title="Entregas" lead="Feito para o telemóvel de quem entrega." actions={<Choice label="Estado" value={state} onChange={setState} options={[['', 'Todas'], ...Object.entries(deliveryStates).map(([key, [name]]) => [key, name])]} />}>
      <ul className="ap-people ap-deliveries">
        {deliveries.filter(delivery => !state || delivery.state === state).map(delivery => (
          <li key={delivery.id}><button type="button" onClick={() => setChosen(delivery.id)}>
            <span><b>{delivery.date}, {delivery.place}</b><small>{delivery.customer}, {delivery.team}</small></span>
            <span className="ap-people-photos">{delivery.pieces.map(id => <Photo key={id} src={productById[id].cover} sizes="80px" />)}</span>
            <Tag tone={deliveryStates[delivery.state][1]}>{deliveryStates[delivery.state][0]}</Tag>
          </button></li>
        ))}
      </ul>
      {open && (
        <Drawer title={`${open.date}, ${open.place}`} onClose={() => setChosen('')} footer={open.state !== 'done' && <>{open.state === 'planned' ? <Button kind="solid" onClick={() => edit(open.id, 'going')}>Sair para entrega</Button> : <Button kind="solid" onClick={() => edit(open.id, 'done')}>Marcar como entregue</Button>}{open.state !== 'issue' && <Button onClick={() => edit(open.id, 'issue')}>Há um problema</Button>}</>}>
          <p className="ap-facts">{open.customer}, {open.team}. Pedido {open.from}. <Tag tone={deliveryStates[open.state][1]}>{deliveryStates[open.state][0]}</Tag></p>
          <div><h3>Peças a entregar</h3><ul className="ap-request-pieces">{open.pieces.map(id => <li key={id}><Photo src={productById[id].cover} sizes="96px" /><b>{productById[id].name}</b></li>)}</ul></div>
          <div>
            <h3>Fotografias da entrega</h3>
            <Choice label="Momento" value={step} onChange={setStep} options={steps} />
            <div className="ap-shots">{(shots[chosen + step] || []).map(src => <img key={src} src={src} alt="" />)}</div>
            <label className="ap-drop ap-file">Tirar ou escolher fotografia<input type="file" accept="image/*" capture="environment" multiple onChange={add} /></label>
            <p className="ap-note ap-gap">A data e a hora ficam gravadas com cada fotografia. O cliente vê-as na conta dele se a loja quiser.</p>
          </div>
          <Field label="Notas"><textarea rows={3} placeholder="Portão lateral, tocar à campainha da garagem" /></Field>
        </Drawer>
      )}
    </Page>
  )
}
