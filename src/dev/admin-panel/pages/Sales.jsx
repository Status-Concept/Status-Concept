import { useState } from 'react'
import { usePanel } from '../state'
import { productById, products, salesByMonth } from '../sample'
import { Bars, Columns } from '../charts'
import { Button, Drawer, Field, Page, Photo, plural, Section } from '../ui'

const add = (rows, key) => Object.entries(rows.reduce((sum, row) => ({ ...sum, [key(row)]: (sum[key(row)] || 0) + row.count }), {})).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
const pieces = [...products].sort((a, b) => a.name.localeCompare(b.name, 'pt'))

export default function Sales() {
  const { sales, setSales, log, say } = usePanel()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({ piece: 'tahiti-2', count: 1, showroom: 'Quinta do Lago', seller: 'Vendas 1' })
  const set = values => setDraft(now => ({ ...now, ...values }))
  const save = event => {
    event.preventDefault()
    const id = 'V-' + (211 + sales.length)
    setSales(now => [{ ...draft, id, date: '31 dez', from: '' }, ...now])
    log(`Registou a venda ${id}`, 'Vendas'); say('Venda registada.'); setOpen(false)
  }
  const total = sales.reduce((sum, sale) => sum + sale.count, 0)
  return (
    <Page title="Vendas" lead="Um pedido marcado como vendido entra aqui sozinho. As vendas feitas ao balcão registam-se à mão." actions={<Button kind="solid" onClick={() => setOpen(true)}>Registar venda</Button>}>
      <div className="ap-sales-top">
        <Section title="Peças vendidas por mês" className="is-first"><Columns label="Peças vendidas por mês" rows={salesByMonth} /></Section>
        <Section title="Por showroom" className="is-first"><Bars label="Peças vendidas por showroom" unit="peças" rows={add(sales, sale => sale.showroom)} /><h3 className="ap-subhead">Por vendedor</h3><Bars label="Peças vendidas por vendedor" unit="peças" rows={add(sales, sale => sale.seller)} /></Section>
      </div>
      <Section title="As peças que mais saíram"><Bars label="Peças que mais saíram" unit="peças" rows={add(sales, sale => sale.piece).slice(0, 5).map(row => ({ ...row, name: productById[row.name].name, src: productById[row.name].cover }))} /></Section>
      <Section title="As últimas vendas" note={plural(total, 'peça', 'peças') + ' nesta lista.'} action={<Button kind="quiet" onClick={() => say('No painel verdadeiro, descarrega a folha de cálculo.')}>Descarregar em Excel</Button>}>
        <div className="ap-table-wrap"><table className="ap-table"><thead><tr><th>Peça</th><th className="is-number">Quantidade</th><th>Data</th><th>Showroom</th><th>Vendedor</th><th>Pedido</th></tr></thead>
          <tbody>{sales.map(sale => <tr key={sale.id}><td><span className="ap-piece"><Photo src={productById[sale.piece].cover} sizes="64px" />{productById[sale.piece].name}</span></td><td className="is-number">{sale.count}</td><td>{sale.date}</td><td>{sale.showroom}</td><td>{sale.seller}</td><td>{sale.from || 'Balcão'}</td></tr>)}</tbody></table></div>
      </Section>
      {open && (
        <Drawer title="Registar venda" onClose={() => setOpen(false)} footer={<Button kind="solid" type="submit" form="sale">Registar venda</Button>}>
          <form id="sale" className="ap-form" onSubmit={save}>
            <Photo className="ap-form-photo" src={productById[draft.piece].cover} sizes="480px" />
            <Field label="Peça"><select value={draft.piece} onChange={event => set({ piece: event.target.value })}>{pieces.map(piece => <option key={piece.id} value={piece.id}>{piece.name}</option>)}</select></Field>
            <Field label="Quantidade"><input type="number" min="1" max="200" required value={draft.count} onChange={event => set({ count: Math.max(1, +event.target.value) })} /></Field>
            <Field label="Showroom"><select value={draft.showroom} onChange={event => set({ showroom: event.target.value })}><option>Quinta do Lago</option><option>Almancil</option></select></Field>
            <Field label="Vendedor"><select value={draft.seller} onChange={event => set({ seller: event.target.value })}><option>Vendas 1</option><option>Vendas 2</option></select></Field>
          </form>
        </Drawer>
      )}
    </Page>
  )
}
