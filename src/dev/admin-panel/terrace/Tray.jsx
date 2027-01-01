import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Button, Cross } from '../ui'
import { kinds, range, search } from './range'
import { planPieces, sizeName } from './pieces'
import { Heart, Look, Ruler } from './icons'
import TopView from './TopView'

// The ones that can go straight to the plan come first.
const ready = new Set(range.filter(product => planPieces(product.id).pieces.some(piece => piece.w)).map(product => product.id))
const readyFirst = group => ({ ...group, ids: [...group.ids.filter(id => ready.has(id)), ...group.ids.filter(id => !ready.has(id))] })

/**
 * The pieces to put on the plan: pictures and names. It opens on everything the shop has, by kind. The size shows on the plan, where it
 * matters. While a piece is dragged nothing here changes, and the list is long, so it is not drawn again.
 */
export default memo(function Tray({ lists, typed, fabric, hands }) {
  const [kind, setKind] = useState('all')
  const [text, setText] = useState('')
  const [asked, setAsked] = useState(null)
  const saved = new Set(lists.flatMap(list => list.pieces)).size
  const groups = text.trim() ? search(text) : kind === 'saved' ? lists.map(list => ({ key: list.id, name: list.name, ids: list.pieces })).filter(list => list.ids.length) : kinds.filter(item => kind === 'all' || item.key === kind)
  const shown = groups.map(readyFirst)
  const tab = (key, name, count) => <button key={key} type="button" aria-pressed={!text.trim() && kind === key} onClick={() => { setKind(key); setText('') }}>{name} <small>{count}</small></button>
  return (
    <section className="tp-tray" aria-label="Peças">
      <label className="tp-search"><Look /><input type="search" value={text} placeholder="Procurar" aria-label="Procurar peças" autoComplete="off" onChange={event => setText(event.target.value)} /></label>
      <div className="tp-kinds" role="group" aria-label="Tipo de peça">
        {tab('all', 'Tudo', range.length)}
        {tab('saved', <><Heart />Favoritos</>, saved)}
        {kinds.map(({ key, name, ids }) => tab(key, name, ids.length))}
      </div>
      {shown.length
        ? <ul className="tp-products" key={text.trim() ? 'search' : kind}>{shown.flatMap(group => [
            shown.length > 1 && <li key={group.key} className="tp-kind">{group.name}</li>,
            ...group.ids.map(id => <Product key={group.key + id} id={id} typed={typed} fabric={fabric} hands={hands} ask={setAsked} />),
          ])}</ul>
        : <p className="tp-nothing">{text.trim() ? 'Nada com esse nome' : 'Ainda sem favoritos'}</p>}
      {asked && <Measure {...asked} fabric={fabric} onClose={() => setAsked(null)} onUse={(size, from) => { setAsked(null); hands.measure(asked.piece, size); if (!asked.piece.w) hands.add({ ...asked.piece, ...size }, 0, false, from) }} />}
    </section>
  )
})

const Product = memo(function Product({ id, typed, fabric, hands, ask }) {
  const { product, pieces, sizes } = useMemo(() => planPieces(id, typed), [id, typed])
  const [size, setSize] = useState(0)
  const shown = sizes ? pieces.slice(size, size + 1) : pieces
  const alone = shown.length === 1
  return (
    <>
      {!alone && <li className="tp-set">{product.name}</li>}
      {shown.map(piece => {
        const name = `${piece.part}, ${product.name}`
        const picture = <><span style={{ '--size': piece.w ? Math.min(1, Math.sqrt(Math.max(piece.w, piece.d) / 230)) : 1 }}><TopView piece={piece} fabric={fabric} /></span><b>{alone ? product.name : piece.part}</b></>
        return (
          <li key={piece.key}>
            {piece.w
              ? <button type="button" className="tp-tile" aria-label={`Pôr no terraço: ${name}, ${sizeName(piece)}`} title={`${piece.part}, ${sizeName(piece)}`} {...tile(hands.dragging(piece))}
                  onClick={event => { const { dataset } = event.currentTarget; if (dataset.dragged) delete dataset.dragged; else hands.add(piece, 0, false, event.currentTarget.querySelector('.tv').getBoundingClientRect()) }}>{picture}</button>
              : <button type="button" className="tp-tile is-blank" title="Faltam as medidas" aria-label={`Escrever as medidas: ${name}`} onClick={() => ask({ piece, name })}
                  onPointerDown={event => { if (event.pointerType === 'mouse') event.currentTarget.setPointerCapture(event.pointerId) }}>{picture}</button>}
            {piece.unmeasured && <button type="button" className="tp-measure-mark" tabIndex={piece.w ? 0 : -1} aria-hidden={!piece.w} aria-label={`Mudar as medidas: ${name}`} title="Mudar as medidas" onClick={() => ask({ piece, name })}><Ruler /></button>}
            {sizes && pieces.length > 1 && <select aria-label={`Tamanho de ${product.name}`} value={size} onChange={event => setSize(+event.target.value)}>{pieces.map((item, index) => <option key={item.key} value={index}>{sizeName(item)}</option>)}</select>}
          </li>
        )
      })}
    </>
  )
})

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
