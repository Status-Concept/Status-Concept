import { useState } from 'react'
import { usePanel } from '../state'
import { CONTACT, OPENING, SHOWROOMS, SOCIAL_PAGES } from '../../../data/showrooms'
import { Button, Choice, Field, Page, Section, Switch } from '../ui'

const parts = [['shops', 'Showrooms'], ['notice', 'Faixa de aviso'], ['company', 'Empresa e contactos'], ['pages', 'Páginas ligadas'], ['share', 'Títulos e partilha']]
const week = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
const pageList = [['showrooms', 'Showrooms', ''], ['projects', 'Projetos', ''], ['afterCare', 'Cuidados', ''], ['favourites', 'O meu terraço', 'Favoritos e comparação'], ['archive', 'Arquivo de fotografias', ''], ['accounts', 'Conta do cliente', 'Só liga quando estiver tudo pronto e testado']]

export default function Settings() {
  const { settings, setSettings, change, say } = usePanel()
  const [part, setPart] = useState('shops')
  const [closed, setClosed] = useState([['1 de janeiro', 'Ano Novo'], ['25 de dezembro', 'Natal']])
  const [day, setDay] = useState('')
  const [hours, setHours] = useState(Object.fromEntries(week.map(name => [name, name !== 'Domingo'])))
  const set = (values, label) => { setSettings(now => ({ ...now, ...values })); change('settings-' + Object.keys(values)[0], 'Definições: ' + label) }
  const touch = label => () => change('settings-' + label, 'Definições: ' + label)
  const addDay = event => {
    event.preventDefault()
    if (!day) return say('Escolha primeiro o dia.')
    setClosed(now => [...now, [new Date(day + 'T12:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }), 'Fechado']])
    setDay(''); touch('dias fechados')()
  }
  return (
    <Page title="Definições" lead="O que muda no site todo de uma vez.">
      <Choice label="Definições" value={part} onChange={setPart} options={parts} />
      {part === 'shops' && <>
        <div className="ap-columns-2">
          {SHOWROOMS.map(shop => (
            <Section key={shop.key} title={shop.name}>
              <div className="ap-form" onChange={touch('showroom ' + shop.name)}>
                <Field label="Morada"><textarea rows={2} defaultValue={shop.address} /></Field>
                <Field label="Telefone"><input type="tel" defaultValue={shop.phone} placeholder="Por preencher" /></Field>
                <Field label="Ligação do mapa"><input type="url" defaultValue={shop.maps} /></Field>
              </div>
            </Section>
          ))}
        </div>
        <div className="ap-columns-2">
          <Section title="Horário">
            <ul className="ap-week">{week.map(name => <li key={name}><Switch label={name} checked={hours[name]} onChange={value => { setHours(now => ({ ...now, [name]: value })); touch('horário')() }} />{hours[name] ? <span><input type="time" aria-label={`${name}, abre`} defaultValue={OPENING.schema.opens} onChange={touch('horário')} /> às <input type="time" aria-label={`${name}, fecha`} defaultValue={OPENING.schema.closes} onChange={touch('horário')} /></span> : <small>Fechado</small>}</li>)}</ul>
          </Section>
          <Section title="Dias fechados" note="O site e o Google mostram o aviso sozinhos.">
            <ul className="ap-plain-list">{closed.map(([name, why], index) => <li key={name + index} className="ap-row"><span><b>{name}</b> <small>{why}</small></span><Button kind="quiet" onClick={() => { setClosed(now => now.filter((_, other) => other !== index)); touch('dias fechados')() }}>Retirar</Button></li>)}</ul>
            <form className="ap-row ap-gap" onSubmit={addDay}><input type="date" aria-label="Dia fechado" value={day} onChange={event => setDay(event.target.value)} /><Button type="submit">Acrescentar dia</Button></form>
          </Section>
        </div>
      </>}
      {part === 'notice' && <Section title="Faixa de aviso" note="Uma linha no topo do site, com data para começar e acabar.">
        <div className={'ap-banner' + (settings.bannerOn ? '' : ' is-off')}><p>{settings.bannerText || 'O texto do aviso aparece aqui'}</p></div>
        <div className="ap-narrow ap-form">
          <Switch label="Mostrar a faixa" checked={settings.bannerOn} onChange={bannerOn => set({ bannerOn }, 'faixa de aviso')} />
          <Field label="Em português"><input value={settings.bannerText} maxLength={90} onChange={event => set({ bannerText: event.target.value }, 'texto do aviso')} /></Field>
          <Field label="Em inglês"><input lang="en" value={settings.bannerTextEn} maxLength={90} onChange={event => set({ bannerTextEn: event.target.value }, 'texto do aviso em inglês')} /></Field>
          <div className="ap-pair"><Field label="De"><input type="date" value={settings.bannerFrom} onChange={event => set({ bannerFrom: event.target.value }, 'datas do aviso')} /></Field><Field label="Até"><input type="date" value={settings.bannerTo} onChange={event => set({ bannerTo: event.target.value }, 'datas do aviso')} /></Field></div>
        </div>
      </Section>}
      {part === 'company' && <div className="ap-columns-2">
        <Section title="Empresa" note="Aparece no fim do site e nas páginas legais.">
          <div className="ap-form" onChange={touch('dados da empresa')}><Field label="Nome legal"><input placeholder="Por preencher" /></Field><Field label="NIF"><input inputMode="numeric" placeholder="Por preencher" /></Field><Field label="Sede"><textarea rows={2} placeholder="Por preencher" /></Field><Field label="Email geral"><input type="email" defaultValue={CONTACT.email} /></Field></div>
        </Section>
        <Section title="Pedidos e redes">
          <div className="ap-form"><Field label="Os pedidos chegam a" hint="Endereço de exemplo"><input type="email" value={settings.requestEmail} onChange={event => set({ requestEmail: event.target.value }, 'email dos pedidos')} /></Field>
            <Switch label="Resumo à segunda-feira" note="Visitas, pedidos e vendas da semana, por email" checked={settings.weekly} onChange={weekly => set({ weekly }, 'resumo semanal')} />
            {SOCIAL_PAGES.map(([name, url]) => <Field key={name} label={name}><input type="url" defaultValue={url} onChange={touch(name)} /></Field>)}</div>
        </Section>
      </div>}
      {part === 'pages' && <Section title="Páginas ligadas" note="Uma página desligada sai do menu e do Google. Nada se apaga."><div className="ap-narrow ap-switches">{pageList.map(([key, name, note]) => <Switch key={key} label={name} note={note} checked={settings.pages[key]} onChange={value => { setSettings(now => ({ ...now, pages: { ...now.pages, [key]: value } })); change('page-' + key, `Página ${name}: ${value ? 'ligada' : 'desligada'}`) }} />)}</div></Section>}
      {part === 'share' && <Share touch={touch('títulos e partilha')} />}
    </Page>
  )
}

function Share({ touch }) {
  const [title, setTitle] = useState('Mobiliário de exterior no Algarve')
  const [text, setText] = useState('Sofás, mesas, espreguiçadeiras, chapéus de sol e cozinhas de exterior. Dois showrooms no Algarve.')
  return (
    <div className="ap-columns-2">
      <Section title="Página inicial">
        <div className="ap-form" onChange={touch}>
          <Field label="Título" hint={`${title.length} de 60 letras`}><input value={title} maxLength={70} onChange={event => setTitle(event.target.value)} /></Field>
          <Field label="Descrição" hint={`${text.length} de 155 letras`}><textarea rows={3} maxLength={170} value={text} onChange={event => setText(event.target.value)} /></Field>
        </div>
      </Section>
      <Section title="Como aparece">
        <h3 className="ap-subhead is-top">No Google</h3><div className="ap-google"><b>{title} | STATVS</b><p>{text}</p></div>
        <h3 className="ap-subhead">No WhatsApp e no Facebook</h3><div className="ap-shared"><img src="/photography/hero-antalya-lead-chine-v2-space-800.webp" alt="" /><b>{title}</b><small>{text}</small></div>
      </Section>
    </div>
  )
}
