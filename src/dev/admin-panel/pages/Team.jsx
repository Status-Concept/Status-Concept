import { useState } from 'react'
import { usePanel } from '../state'
import { roles } from '../sections'
import { Button, Drawer, Field, Page, Section } from '../ui'

const can = { admin: 'Vê e muda tudo', sales: 'Pedidos, vendas, clientes e estatísticas. Não muda o site', delivery: 'Só as entregas que lhe foram dadas' }
const start = [{ id: 1, name: 'Administração', email: 'admin@example.com', role: 'admin', seen: 'Agora' }, { id: 2, name: 'Vendas 1', email: 'vendas1@example.com', role: 'sales', seen: 'Hoje, 10:02' }, { id: 3, name: 'Vendas 2', email: 'vendas2@example.com', role: 'sales', seen: '29 dez' }, { id: 4, name: 'Entregas 1', email: 'entregas1@example.com', role: 'delivery', seen: 'Hoje, 8:15' }]

export default function Team() {
  const { history, setHistory, log, say } = usePanel()
  const [people, setPeople] = useState(start)
  const [open, setOpen] = useState(false)
  const [where, setWhere] = useState('')
  const invite = event => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPeople(now => [...now, { id: now.length + 1, name: data.get('email').split('@')[0], email: data.get('email'), role: data.get('role'), seen: 'Convite por aceitar' }])
    log('Enviou um convite', 'Equipa'); say('Convite criado no desenho. Nenhum email saiu.'); setOpen(false)
  }
  const undo = item => { setHistory(now => [{ id: 'u' + now.length, when: 'Agora', who: 'Administração', what: 'Anulou: ' + item.what, where: item.where }, ...now.map(other => other.id === item.id ? { ...other, undone: true } : other)]); say('Voltou ao que estava antes.') }
  return (
    <Page title="Equipa e histórico" lead="Quem entra no painel, e tudo o que cada pessoa mudou." actions={<Button kind="solid" onClick={() => setOpen(true)}>Convidar pessoa</Button>}>
      <div className="ap-table-wrap"><table className="ap-table"><thead><tr><th>Pessoa</th><th>Acesso</th><th>O que pode fazer</th><th>Última vez</th></tr></thead>
        <tbody>{people.map(person => <tr key={person.id}><td>{person.name}<br /><small>{person.email}</small></td><td><select className="ap-inline" aria-label={`Acesso de ${person.name}`} value={person.role} disabled={person.id === 1} onChange={event => { setPeople(now => now.map(other => other.id === person.id ? { ...other, role: event.target.value } : other)); log(`Mudou o acesso de ${person.name}`, 'Equipa') }}>{roles.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></td><td>{can[person.role]}</td><td>{person.seen}</td></tr>)}</tbody></table></div>
      <Section title="Histórico" action={<select className="ap-inline" aria-label="Filtrar o histórico" value={where} onChange={event => setWhere(event.target.value)}><option value="">Tudo</option>{[...new Set(history.map(item => item.where))].map(name => <option key={name}>{name}</option>)}</select>}>
        <ol className="ap-history">{history.filter(item => !where || item.where === where).map(item => <li key={item.id}><time>{item.when}</time><span><b>{item.what}</b><small>{item.who}, em {item.where}</small></span>{item.undone ? <small>Anulado</small> : !item.what.startsWith('Anulou') && <Button kind="quiet" onClick={() => undo(item)} aria-label={`Anular: ${item.what}`}>Anular</Button>}</li>)}</ol>
      </Section>
      {open && <Drawer title="Convidar pessoa" onClose={() => setOpen(false)} footer={<Button kind="solid" type="submit" form="invite">Enviar convite</Button>}>
        <form id="invite" className="ap-form" onSubmit={invite}>
          <Field label="Email"><input name="email" type="email" required placeholder="nome@example.com" /></Field>
          <fieldset className="ap-roles"><legend>Acesso</legend>{roles.map(([key, name]) => <label key={key} className="ap-tick"><input type="radio" name="role" value={key} defaultChecked={key === 'sales'} /><span>{name}<small>{can[key]}</small></span></label>)}</fieldset>
        </form>
      </Drawer>}
    </Page>
  )
}
