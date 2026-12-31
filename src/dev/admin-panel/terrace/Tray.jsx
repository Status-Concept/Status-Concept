import { useEffect, useRef, useState } from 'react'
import { Button, Choice, Cross } from '../ui'
import { categories, products } from '../sample'
import { planPieces, sizeName } from './pieces'
import { Ruler } from './icons'
import TopView from './TopView'

/** The pieces to put on the plan: pictures and names. The size shows on the plan, where it matters. */
export default function Tray({ lists, plan, measure, add, dragging }) {
  const [listId, setListId] = useState(lists[0].id)
  const [category, setCategory] = useState(categories[0][0])
  const [asked, setAsked] = useState(null)
  const list = listId === 'all' ? { id: 'all', pieces: products.filter(product => product.category === category).map(product => product.id) } : lists.find(item => item.id === listId) || lists[0]
  return (
    <section className="tp-tray" aria-label="As suas peças">
      <Choice label="Lista" options={[...lists.map(item => [item.id, item.name]), ['all', 'Todas']]} value={list.id} onChange={setListId} />
      {listId === 'all' && <select aria-label="Tipo de peça" value={category} onChange={event => setCategory(event.target.value)}>{categories.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select>}
      {list.pieces.length
        ? <ul className="tp-products" key={list.id + category}>{list.pieces.map(id => <Product key={id} id={id} plan={plan} add={add} ask={setAsked} dragging={dragging} />)}</ul>
        : <p className="ap-note">Lista vazia</p>}
      {asked && <Measure {...asked} fabric={plan.fabric} onClose={() => setAsked(null)} onUse={(size, from) => { setAsked(null); measure(asked.piece, size); if (!asked.piece.w) add({ ...asked.piece, ...size }, 0, false, from) }} />}
    </section>
  )
}

function Product({ id, plan, add, ask, dragging }) {
  const { product, pieces, sizes } = planPieces(id, plan.typed)
  const [size, setSize] = useState(0)
  const shown = sizes ? pieces.slice(size, size + 1) : pieces
  const alone = shown.length === 1
  return (
    <>
      {!alone && <li className="tp-set">{product.name}</li>}
      {shown.map(piece => {
        const name = `${piece.part}, ${product.name}`
        const picture = <><span style={{ '--size': piece.w ? Math.min(1, Math.sqrt(Math.max(piece.w, piece.d) / 230)) : 1 }}><TopView piece={piece} fabric={plan.fabric} /></span><b>{alone ? product.name : piece.part}</b></>
        return (
          <li key={piece.key}>
            {piece.w
              ? <button type="button" className="tp-tile" aria-label={`Pôr no terraço: ${name}, ${sizeName(piece)}`} title={`${piece.part}, ${sizeName(piece)}`} {...tile(dragging(piece))}
                  onClick={event => { const { dataset } = event.currentTarget; if (dataset.dragged) delete dataset.dragged; else add(piece, 0, false, event.currentTarget.querySelector('.tv').getBoundingClientRect()) }}>{picture}</button>
              : <button type="button" className="tp-tile is-blank" title="Faltam as medidas" aria-label={`Escrever as medidas: ${name}`} onClick={() => ask({ piece, name })}
                  onPointerDown={event => { if (event.pointerType === 'mouse') event.currentTarget.setPointerCapture(event.pointerId) }}>{picture}</button>}
            {piece.unmeasured && <button type="button" className="tp-measure-mark" tabIndex={piece.w ? 0 : -1} aria-hidden={!piece.w} aria-label={`Mudar as medidas: ${name}`} title="Mudar as medidas" onClick={() => ask({ piece, name })}><Ruler /></button>}
            {sizes && pieces.length > 1 && <select aria-label={`Tamanho de ${product.name}`} value={size} onChange={event => setSize(+event.target.value)}>{pieces.map((item, index) => <option key={item.key} value={index}>{sizeName(item)}</option>)}</select>}
          </li>
        )
      })}
    </>
  )
}

/** A piece the site gives no measurements for: whoever has them writes them along its sides, as on the plan. */
function Measure({ piece, name, fabric, onClose, onUse }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    if (!element.open) element.showModal?.()
    element.querySelector('input').focus()
    return () => element.close?.()
  }, [])
  const use = event => {
    event.preventDefault()
    const [w, d] = ['w', 'd'].map(key => Math.round(+event.currentTarget.elements[key].value))
    if (w >= 10 && d >= 10) onUse({ w, d }, dialog.current.querySelector('.tv').getBoundingClientRect())
  }
  const box = (key, label) => <label className={'is-' + key}><span>{label}</span><input name={key} type="number" inputMode="numeric" min="10" max="1500" required placeholder="cm" defaultValue={piece[key]} aria-label={`${label} em centímetros`} /></label>
  return (
    <dialog ref={dialog} className="tp-measure" aria-label={`Medidas: ${name}`} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => event.target === dialog.current && onClose()}>
      <form onSubmit={use}>
        <button type="button" className="ap-close" onClick={onClose} aria-label="Fechar"><Cross /></button>
        <h2>Quanto mede?</h2>
        <div>{box('w', 'Largura')}{box('d', 'Fundo')}<TopView piece={{ ...piece, w: undefined }} fabric={fabric} /></div>
        <Button kind="solid" type="submit">{piece.w ? 'Guardar' : 'Pôr no terraço'}</Button>
      </form>
    </dialog>
  )
}

/** The click that ends a drag is not a tap. */
const tile = handlers => ({
  ...handlers,
  onPointerDown: event => { delete event.currentTarget.dataset.dragged; handlers.onPointerDown(event); event.currentTarget.dataset.from = event.clientX + ',' + event.clientY },
  onPointerUp: event => {
    const [x, y] = (event.currentTarget.dataset.from || '0,0').split(',').map(Number)
    if (Math.hypot(event.clientX - x, event.clientY - y) >= TREMBLE) event.currentTarget.dataset.dragged = 'yes'
    handlers.onPointerUp(event)
  },
})
/** A finger trembles while it taps: a drag starts after this many pixels. */
const TREMBLE = 6
