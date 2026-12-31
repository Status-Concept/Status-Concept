import { useState } from 'react'
import { compared, days, fabricsLiked, productById, products, searches, sources, top } from '../sample'
import { Bars, Steps, Visits } from '../charts'
import { Button, Choice, Page, Photo, plural, Section } from '../ui'

const views = [
  ['views', 'Mais vistas', 'As peças que mais pessoas abriram.', () => top('views', 8)],
  ['sold', 'Mais vendidas', 'Conta os pedidos marcados como vendidos e as vendas registadas à mão.', () => top('sold', 8)],
  ['ignored', 'Vistas e não pedidas', 'Muita gente abre a peça, quase ninguém a pede. Costuma ser a fotografia, a falta de medidas ou o preço.', () => products.filter(item => item.views > 250 && item.asked <= 3).sort((a, b) => b.views - a.views).slice(0, 8)],
  ['unsold', 'Pedidas e não vendidas', 'As pessoas querem a peça, mas a venda não fecha. Vale a pena ver o motivo nos pedidos perdidos.', () => products.filter(item => item.asked >= 5 && item.sold <= 1).sort((a, b) => b.asked - a.asked).slice(0, 8)],
  ['saved', 'Guardadas e não pedidas', 'Ficaram nos favoritos e pararam aí. São boas para um lembrete.', () => products.filter(item => item.asked <= 3).sort((a, b) => b.saved - a.saved).slice(0, 8)],
]
const measures = [['views', 'Vistas'], ['saved', 'Guardadas'], ['asked', 'Pedidos'], ['sold', 'Vendas']]
const main = { views: 'views', sold: 'sold', ignored: 'views', unsold: 'asked', saved: 'saved' }

export default function Statistics() {
  const [period, setPeriod] = useState(30)
  const [view, setView] = useState('views')
  const [table, setTable] = useState(false)
  const [, , note, pick] = views.find(([key]) => key === view)
  // The sample counts a month; another period takes its share.
  const share = value => Math.round(value * period / 30)
  const rows = pick()
  const now = days.slice(-period)
  const before = days.slice(-period * 2, -period)
  const visits = now.reduce((sum, day) => sum + day.visits, 0)
  const part = portion => Math.round(visits * portion)
  return (
    <Page title="Estatísticas" lead="O que as pessoas procuram, abrem, guardam e pedem." actions={<Choice label="Período" value={period} onChange={setPeriod} options={[[7, '7 dias'], [30, '30 dias'], [45, '45 dias']]} />}>
      <Section title={`${visits.toLocaleString('pt-PT')} visitas em ${period} dias`} className="is-first"><Visits now={now} before={before} /></Section>

      <Section title="Peças" action={<Button kind="quiet" onClick={() => setTable(!table)} aria-pressed={table}>{table ? 'Ver em barras' : 'Ver em tabela'}</Button>}>
        <Choice label="Lista de peças" value={view} onChange={setView} options={views.map(([key, name]) => [key, name])} />
        <p className="ap-note ap-gap">{note}</p>
        {table
          ? <div className="ap-table-wrap"><table className="ap-table"><thead><tr><th>Peça</th>{measures.map(([key, name]) => <th key={key} className="is-number">{name}</th>)}</tr></thead>
            <tbody>{rows.map(item => <tr key={item.id}><td><span className="ap-piece"><Photo src={item.cover} sizes="64px" />{item.name}</span></td>{measures.map(([key]) => <td key={key} className="is-number">{share(item[key])}</td>)}</tr>)}</tbody></table></div>
          : <Bars label={views.find(([key]) => key === view)[1]} unit={measures.find(([key]) => key === main[view])[1].toLowerCase()} rows={rows.map(item => ({ name: item.name, value: share(item[main[view]]), src: item.cover }))} />}
      </Section>

      <Section title="Da visita à venda" note="Onde é que as pessoas param."><Steps rows={[['Abriram uma peça', part(.62)], ['Guardaram', part(.094)], ['Abriram o pedido', part(.041)], ['Enviaram o pedido', part(.012)], ['Compraram', Math.max(1, part(.0035))]]} /></Section>

      <div className="ap-columns-2">
        <Section title="O que escrevem na pesquisa">
          <div className="ap-table-wrap"><table className="ap-table"><thead><tr><th>Palavras</th><th className="is-number">Vezes</th><th>Encontrou</th></tr></thead>
            <tbody>{searches.map(([word, times, found]) => <tr key={word}><td>{word}</td><td className="is-number">{times}</td><td>{found ? plural(found, 'peça', 'peças') : <b className="ap-nothing">Nada</b>}</td></tr>)}</tbody></table></div>
        </Section>
        <div>
          <Section title="De onde vêm"><Bars label="De onde vêm as visitas" unit="visitas" rows={sources.map(([name, value]) => ({ name, value }))} /></Section>
          <Section title="Tecidos preferidos"><Bars label="Tecidos mais escolhidos" unit="escolhas" rows={fabricsLiked.map(([name, value]) => ({ name, value }))} /></Section>
        </div>
      </div>

      <div className="ap-columns-2">
        <Section title="Comparadas em conjunto">
          <ul className="ap-pairs">{compared.map(([one, other, times]) => <li key={one}><Photo src={productById[one].cover} sizes="110px" /><Photo src={productById[other].cover} sizes="110px" /><p><b>{productById[one].name} e {productById[other].name}</b><small>{times} vezes</small></p></li>)}</ul>
        </Section>
        <Section title="Os dois showrooms">
          <table className="ap-table"><thead><tr><th /><th className="is-number">Quinta do Lago</th><th className="is-number">Almancil</th></tr></thead>
            <tbody>{[['Pedidos', 24, 14], ['Vendas', 9, 6], ['Primeira resposta', '4 h', '7 h'], ['Pedidos perdidos', 5, 4]].map(([name, one, two]) => <tr key={name}><td>{name}</td><td className="is-number">{one}</td><td className="is-number">{two}</td></tr>)}</tbody></table>
        </Section>
      </div>
      <p className="ap-note ap-gap">As visitas contam-se sem cookies e sem saber quem é a pessoa. Com menos de 20 visitas, uma peça aparece como «ainda há poucos dados».</p>
    </Page>
  )
}
