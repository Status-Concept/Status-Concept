import { useState } from 'react'
import { usePanel } from '../state'
import { productById } from '../sample'
import { Button, Drawer, Field, Page, Photo, Section, Switch } from '../ui'

const emails = [
  { id: 'welcome', name: 'Boas-vindas', when: 'Logo que alguém cria conta', subject: 'Os seus favoritos ficam guardados', body: 'Obrigado por criar conta na STATVS. As peças que guardar ficam à sua espera, em qualquer aparelho.', pieces: [], sent: 41, on: true },
  { id: 'saved', name: 'Favoritos parados', when: '5 dias depois de guardar, sem pedido', subject: 'Ainda a pensar no seu terraço?', body: 'Guardou estas peças há uns dias. Se quiser, pode vê-las ao vivo num dos nossos showrooms.', pieces: ['tahiti-2', 'laguna-dining-table'], sent: 63, on: true },
  { id: 'request', name: 'Pedido recebido', when: 'Logo que chega um pedido', subject: 'Recebemos o seu pedido', body: 'O seu pedido chegou ao showroom. Respondemos no próprio dia, de segunda a sábado.', pieces: ['luanda'], sent: 38, on: true },
  { id: 'quote', name: 'Orçamento sem resposta', when: '7 dias depois do orçamento', subject: 'Podemos ajudar com alguma dúvida?', body: 'Enviámos-lhe o orçamento na semana passada. Se quiser mudar tecidos ou medidas, basta responder.', pieces: [], sent: 12, on: false },
  { id: 'review', name: 'Pedir opinião', when: '14 dias depois da entrega', subject: 'Como ficou o seu terraço?', body: 'Já passaram duas semanas desde a entrega. A sua opinião no Google ajuda outras pessoas a escolher.', pieces: [], sent: 9, on: true },
  { id: 'care', name: 'Cuidados da época', when: 'Em março e em outubro, a quem comprou', subject: 'Preparar os móveis para o verão', body: 'Uma limpeza simples agora deixa os tecidos e a madeira prontos para a estação.', pieces: [], sent: 0, on: false },
]
const base = 'https://status-concept.example/pt/'

export default function Marketing() {
  const { say } = usePanel()
  const [on, setOn] = useState(Object.fromEntries(emails.map(email => [email.id, email.on])))
  const [open, setOpen] = useState(null)
  const [text, setText] = useState({})
  const [link, setLink] = useState({ page: 'products/lounge', place: 'Instagram', name: 'verao' })
  const set = values => setLink(now => ({ ...now, ...values }))
  const address = `${base}${link.page}?utm_source=${encodeURIComponent(link.place.toLowerCase())}&utm_campaign=${encodeURIComponent(link.name.trim().toLowerCase().replace(/\s+/g, '-'))}`
  const copy = async () => { try { await navigator.clipboard.writeText(address); say('Ligação copiada.') } catch { say('O navegador não deixou copiar. Selecione a ligação à mão.') } }
  const edited = open && { ...open, ...text[open.id] }
  return (
    <Page title="Marketing" lead="Os emails que saem sozinhos, as opiniões e as ligações das campanhas.">
      <Section title="Emails automáticos" className="is-first" note="Só recebe quem aceitou. Todos têm, no fim, a ligação para deixar de receber.">
        <ul className="ap-emails">
          {emails.map(email => (
            <li key={email.id}>
              <Switch label={email.name} note={email.when} checked={on[email.id]} onChange={value => { setOn(now => ({ ...now, [email.id]: value })); say(value ? `${email.name}: ligado.` : `${email.name}: desligado.`) }} />
              <small>{email.sent ? `${email.sent} enviados este mês` : 'Ainda não enviado'}</small>
              <Button kind="quiet" onClick={() => setOpen(email)}>Ver e mudar</Button>
            </li>
          ))}
        </ul>
      </Section>

      <div className="ap-columns-2">
        <Section title="Opiniões no Google" note="Depois de cada entrega, a pessoa recebe a ligação para o showroom que a atendeu.">
          <table className="ap-table"><thead><tr><th>Showroom</th><th className="is-number">Pedidas</th><th className="is-number">Escritas</th></tr></thead><tbody><tr><td>Quinta do Lago</td><td className="is-number">18</td><td className="is-number">7</td></tr><tr><td>Almancil</td><td className="is-number">11</td><td className="is-number">3</td></tr></tbody></table>
        </Section>
        <Section title="Eventos e convites">
          <ul className="ap-plain-list"><li><b>Abertura da época</b><br /><small>14 de março, Quinta do Lago. 26 pessoas disseram que vão.</small></li><li><b>Visita para arquitetos</b><br /><small>2 de abril, Almancil. Convites por enviar.</small></li></ul>
          <div className="ap-actions ap-gap"><Button onClick={() => say('No painel verdadeiro, cria-se aqui o convite e a lista de quem vai.')}>Criar evento</Button></div>
        </Section>
      </div>

      <Section title="Ligação para uma campanha" note="Use uma ligação destas em cada publicação ou anúncio. As Estatísticas passam a dizer quantas visitas e pedidos vieram dali.">
        <div className="ap-linker">
          <Field label="Página"><select value={link.page} onChange={event => set({ page: event.target.value })}><option value="">Página inicial</option><option value="products/lounge">Salas de exterior</option><option value="products/dining">Refeições</option><option value="collections/oxford">Oxford</option></select></Field>
          <Field label="Onde vai pôr"><select value={link.place} onChange={event => set({ place: event.target.value })}>{['Instagram', 'Facebook', 'Pinterest', 'Google', 'Email', 'Revista'].map(name => <option key={name}>{name}</option>)}</select></Field>
          <Field label="Nome da campanha"><input value={link.name} onChange={event => set({ name: event.target.value })} /></Field>
        </div>
        <p className="ap-address"><code>{address}</code><Button onClick={copy}>Copiar</Button></p>
      </Section>

      {edited && (
        <Drawer title={edited.name} onClose={() => setOpen(null)} footer={<><Button kind="solid" onClick={() => { say('Texto guardado.'); setOpen(null) }}>Guardar</Button><Button onClick={() => say('No painel verdadeiro, recebe este email na sua caixa.')}>Enviar-me um teste</Button></>}>
          <p className="ap-facts">{edited.when}.</p>
          <Field label="Assunto"><input value={edited.subject} onChange={event => setText(now => ({ ...now, [open.id]: { ...now[open.id], subject: event.target.value } }))} /></Field>
          <Field label="Texto"><textarea rows={4} value={edited.body} onChange={event => setText(now => ({ ...now, [open.id]: { ...now[open.id], body: event.target.value } }))} /></Field>
          <div><h3>Como chega</h3><div className="ap-email"><p>STATVS</p><h4>{edited.subject}</h4><p>{edited.body}</p>{edited.pieces.length > 0 && <ul className="ap-small-pieces">{edited.pieces.map(id => <li key={id}><Photo src={productById[id].cover} sizes="160px" /><small>{productById[id].name}</small></li>)}</ul>}<small>Recebe este email porque aceitou. Deixar de receber.</small></div></div>
        </Drawer>
      )}
    </Page>
  )
}
