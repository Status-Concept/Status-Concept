import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Choice, Field, Photo, plural } from '../ui'
import { covered, dims, fits, freePlace, gaps, isOutside, moved, settled, STEP } from './layout'
import { planPieces, sizeName } from './pieces'
import { categories, products } from '../sample'
import TopView, { swatches } from './TopView'
import './planner.css'

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
// A finger trembles while it taps: a drag starts after this many pixels.
const TREMBLE = 6
const metres = cm => (cm / 100).toLocaleString('pt-PT', { maximumFractionDigits: 2 })
const square = value => value.toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + ' m²'

/** The plan itself is kept by the account, so it is still there after opening another page. */
export default function Planner({ lists, plan, setPlan }) {
  const [listId, setListId] = useState(lists[0].id)
  const [category, setCategory] = useState(categories[0][0])
  const [active, setActive] = useState(null)
  const [drag, setDrag] = useState(null)
  const [notice, setNotice] = useState('')
  const board = useRef(null)
  const press = useRef(null)
  const { area, items } = plan
  const list = listId === 'all' ? { id: 'all', pieces: products.filter(product => product.category === category).map(product => product.id) } : lists.find(item => item.id === listId) || lists[0]
  const selected = items.find(item => item.id === active)
  const shown = drag?.place ? [...items.filter(item => item.id !== drag.place.id), drag.place] : items
  const outside = items.filter(item => isOutside(item, area))
  const floorSpace = area.width * area.depth / 1e4
  const used = covered(items.filter(item => !isOutside(item, area)))

  const put = next => setPlan(now => ({ ...now, items: next(now.items), past: [...now.past.slice(-29), now.items] }))
  const replace = item => put(now => now.some(other => other.id === item.id) ? now.map(other => other.id === item.id ? item : other) : [...now, item])
  const undo = () => { setPlan(now => ({ ...now, items: now.past.at(-1) || [], past: now.past.slice(0, -1) })); setActive(null); setNotice('') }
  const fresh = (piece, turn = 0, flip = false) => ({ ...piece, piece, turn, flip, x: 0, y: 0, id: Math.max(0, ...items.map(item => item.id), ...plan.past.flat().map(item => item.id)) + 1 })
  const add = (piece, turn, flip) => {
    const place = freePlace(items, fresh(piece, turn, flip), area)
    if (!place) return setNotice(`Não há espaço livre para ${piece.part || piece.name}. Aumente o terraço ou retire uma peça.`)
    replace(place); setActive(place.id); setNotice('')
  }
  const change = (item, find, blocked) => {
    const next = find(items, item, area)
    if (next) { replace(next); setNotice('') } else setNotice(blocked)
  }
  const turn = () => change({ ...selected, turn: (selected.turn + 1) % 4, ...middle(selected) }, settled, 'Não há espaço para rodar aqui. Afaste-a primeiro.')
  const remove = () => { put(now => now.filter(item => item.id !== active)); setActive(null); setNotice('') }

  // Dragging: the same three handlers for a piece on the plan and for one that comes from the list.
  const start = (event, item, isNew) => {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const [w, d] = dims(item)
    const rect = board.current.getBoundingClientRect()
    const scale = rect.width / area.width
    press.current = { item, isNew, scale, x: event.clientX, y: event.clientY, moving: false,
      hold: isNew ? [w / 2, d / 2] : [(event.clientX - rect.left) / scale - item.x, (event.clientY - rect.top) / scale - item.y] }
  }
  const pull = event => {
    const from = press.current
    if (!from || (!from.moving && Math.hypot(event.clientX - from.x, event.clientY - from.y) < TREMBLE)) return
    from.moving = true
    const rect = board.current.getBoundingClientRect()
    const wanted = { ...from.item, x: (event.clientX - rect.left) / from.scale - from.hold[0], y: (event.clientY - rect.top) / from.scale - from.hold[1] }
    const over = event.clientX > rect.left && event.clientX < rect.right && event.clientY > rect.top && event.clientY < rect.bottom
    const place = over || !from.isNew ? settled(items, wanted, area) : undefined
    setActive(place && !from.isNew ? place.id : null)
    setNotice('')
    setDrag({ item: from.item, isNew: from.isNew, over, place, x: event.clientX, y: event.clientY, scale: from.scale })
  }
  const drop = event => {
    const from = press.current
    press.current = null
    if (!from?.moving) return
    const { place, over, item } = drag || {}
    setDrag(null)
    if (event.type === 'pointercancel') return
    if (place) { if (place.x !== item.x || place.y !== item.y || from.isNew) replace(place); setActive(place.id) }
    else if (over) setNotice(fits(item, area) ? 'Aqui não cabe sem ficar em cima de outra peça.' : 'Esta peça é maior do que o terraço.')
  }
  const dragging = (item, isNew) => ({ onPointerDown: event => start(event, item, isNew), onPointerMove: pull, onPointerUp: drop, onPointerCancel: drop })
  const keys = (event, item) => {
    const way = arrows[event.key]
    if (way) { event.preventDefault(); const step = event.shiftKey ? 50 : STEP; change({ ...item, x: item.x + way[0] * step, y: item.y + way[1] * step }, moved, 'Está encostada a outra peça.') }
    else if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey && selected) turn()
    else if (['Delete', 'Backspace'].includes(event.key)) { event.preventDefault(); remove(); board.current.focus() }
  }
  const resize = (key, value) => { const cm = Math.round(Math.min(30, Math.max(1, +value || 1)) * 100); setPlan(now => ({ ...now, area: { ...now.area, [key]: cm } })) }

  const measure = (key, size) => setPlan(now => ({ ...now, typed: { ...now.typed, [key]: size } }))

  return (
    <>
      <h1>O meu terraço</h1>
      <p className="tp-lead">Arraste as peças que guardou para dentro do terraço. Estão todas à escala.</p>
      <div className="tp-size">
        {[['width', 'Largura em metros'], ['depth', 'Fundo em metros']].map(([key, name]) => <Field key={key} label={name}><input type="number" min="1" max="30" step="0.1" key={area[key]} defaultValue={area[key] / 100} onBlur={event => resize(key, event.target.value)} onKeyDown={event => event.key === 'Enter' && resize(key, event.target.value)} /></Field>)}
        <Choice label="Chão" options={[['stone', 'Pedra'], ['deck', 'Madeira'], ['grass', 'Relva']]} value={plan.floor} onChange={floor => setPlan(now => ({ ...now, floor }))} />
      </div>

      <div className="tp">
        <section className="tp-tray" aria-label="As suas peças">
          <Choice label="Lista" options={[...lists.map(item => [item.id, item.name]), ['all', 'Todas']]} value={list.id} onChange={setListId} />
          {listId === 'all' && <select aria-label="Tipo de peça" value={category} onChange={event => setCategory(event.target.value)}>{categories.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select>}
          <div className="tp-products" key={list.id + category}>{list.pieces.map(id => <Product key={id} id={id} fabric={plan.fabric} typed={plan.typed} measure={measure} add={add} fresh={fresh} dragging={dragging} />)}</div>
          {!list.pieces.length && <p className="ap-note">Esta lista está vazia. Guarde peças no site para as experimentar aqui.</p>}
          <Link className="ap-link" to="/conta/favoritos">Mudar as listas</Link>
        </section>

        <section className="tp-plan" aria-label="Planta do terraço">
          <div className="tp-bar">
            {selected
              ? <><p><b>{selected.part || selected.name}</b> <small>{selected.name}, {sizeName({ ...selected, w: dims(selected)[0], d: dims(selected)[1] })}</small></p>
                <div><Button onClick={turn}>Rodar</Button>{selected.look.either && <Button onClick={() => replace({ ...selected, flip: !selected.flip })}>Virar</Button>}<Button onClick={() => add(selected.piece, selected.turn, selected.flip)}>Outra igual</Button><Button onClick={remove}>Retirar</Button></div></>
              : <p>{items.length ? 'Toque numa peça para a rodar ou retirar.' : 'O terraço está vazio. Arraste a primeira peça.'}</p>}
          </div>
          <div className="tp-frame" style={{ '--ratio': area.width / area.depth }}>
            <span className="tp-wide">{metres(area.width)} m</span><span className="tp-deep">{metres(area.depth)} m</span>
            <div ref={board} tabIndex={-1} className={`tp-board is-${plan.floor}` + (drag?.over && !drag.place ? ' is-refused' : '')} style={{ aspectRatio: `${area.width} / ${area.depth}`, '--metres': area.width / 100 }}
              onPointerDown={event => { if (event.target === event.currentTarget) { setActive(null); setNotice('') } }}>
              {shown.map(item => {
                const [w, d] = dims(item)
                return (
                  <button key={item.id} type="button" className={'tp-piece' + (above(item) ? ' is-over' : item.over ? ' is-shelf' : '') + (item.id === active ? ' is-active' : '') + (isOutside(item, area) ? ' is-outside' : '') + (drag?.place?.id === item.id ? ' is-moving' : '')}
                    aria-pressed={item.id === active} aria-label={`${item.part || item.name}, ${item.name}, ${sizeName({ ...item, w, d })}, a ${metres(item.x)} m da esquerda e ${metres(item.y)} m de cima`}
                    style={{ left: item.x / area.width * 100 + '%', top: item.y / area.depth * 100 + '%', width: w / area.width * 100 + '%', height: d / area.depth * 100 + '%' }}
                    onClick={() => { setActive(item.id); setNotice('') }} onFocus={event => event.target.matches(':focus-visible') && setActive(item.id)} onKeyDown={event => keys(event, item)} {...(above(item) ? {} : dragging(item))}>
                    <TopView piece={item} turn={item.turn} flip={item.flip} fabric={plan.fabric} />
                    {above(item) && <span className="tp-grip" {...dragging(item)}><Grip /></span>}
                  </button>
                )
              })}
              <Distances item={drag ? drag.place : selected} items={shown} area={area} />
            </div>
          </div>
          <p className="tp-notice" role="status">{notice || (outside.length ? `${plural(outside.length, 'peça ficou', 'peças ficaram')} fora do terraço. Arraste para dentro ou retire.` : '')}</p>
          <div className="tp-under"><p className="ap-note">Cada quadrado do chão tem 1 metro.</p><Button kind="quiet" disabled={!plan.past.length} onClick={undo}>Anular</Button><Button kind="quiet" disabled={!items.length} onClick={() => { put(() => []); setActive(null); setNotice('') }}>Limpar tudo</Button></div>
          <dl className="tp-sum">
            <div><dt>Terraço</dt><dd>{square(floorSpace)}</dd></div><div><dt>Ocupado por móveis</dt><dd>{square(used)}</dd></div><div><dt>Chão livre</dt><dd>{square(Math.max(0, floorSpace - used))}</dd></div>
          </dl>
        </section>
      </div>

      <div className="tp-end">
        <fieldset><legend>Experimentar outra cor nos estofos</legend>
          <div className="ac-fabrics">
            <button type="button" aria-pressed={!plan.fabric} onClick={() => setPlan(now => ({ ...now, fabric: '' }))}><span className="tp-own" /><small>Cor da fotografia</small></button>
            {swatches.map(([name, key, src]) => <button key={key} type="button" aria-pressed={plan.fabric === key} onClick={() => setPlan(now => ({ ...now, fabric: key }))}><img src={src} alt="" /><small>{name}</small></button>)}
          </div>
        </fieldset>
        <div>
          <p className="ap-note">As imagens de cima são geradas a partir das fotografias de cada peça e postas à escala com as medidas dela. Do chapéu de sol vê-se a cobertura: a base também ocupa chão. A outra cor só se vê nas peças todas em tecido. A loja confirma medidas, encaixes e tecidos antes da encomenda.</p>
          <div className="ap-actions"><Button kind="solid" disabled={!items.length} onClick={() => setNotice('No site verdadeiro, a planta e a lista de peças seguem no pedido.')}>Pedir estas peças</Button></div>
        </div>
      </div>
      {drag?.isNew && !drag.place && <Ghost drag={drag} fabric={plan.fabric} />}
    </>
  )
}

/** Held by its middle, because it hides what is under it. A shelf of the kitchens is above too, but it is small. */
const above = item => item.over && item.look.canopy

/** The place that keeps the middle of a piece where it was while it turns. */
const middle = item => { const [w, d] = dims(item); return { x: item.x + (w - d) / 2, y: item.y + (d - w) / 2 } }

function Product({ id, fabric, typed, measure, add, fresh, dragging }) {
  const { product, pieces, sizes, reason } = planPieces(id, typed)
  const [size, setSize] = useState(0)
  const shown = sizes ? pieces.slice(size, size + 1) : pieces
  const waiting = shown.some(piece => !piece.w)
  return (
    <article className="tp-product">
      <header><Photo src={product.cover} sizes="64px" /><div><b>{product.name}</b>{waiting && <small>{reason || 'Sem medidas do móvel. Escreva-as em centímetros para o pôr na planta.'}</small>}
        {sizes && pieces.length > 1 && <select aria-label={`Tamanho de ${product.name}`} value={size} onChange={event => setSize(+event.target.value)}>{pieces.map((piece, index) => <option key={piece.key} value={index}>{piece.over ? sizeName(piece) : `${piece.part}, ${sizeName(piece)}`}</option>)}</select>}</div></header>
      <ul>{shown.map(piece => (
        <li key={piece.key}>
          {piece.w
            ? <button type="button" className="tp-tile" onClick={event => { if (event.currentTarget.dataset.dragged) delete event.currentTarget.dataset.dragged; else add(piece) }} aria-label={`Pôr no terraço: ${piece.part}, ${product.name}, ${sizeName(piece)}`} {...tile(dragging(fresh(piece), true))}>
                <span style={{ '--size': Math.min(1, Math.max(piece.w, piece.d) / 230) }}><TopView piece={piece} fabric={fabric} /></span>
                <small>{piece.part}</small><small>{sizeName(piece)}</small>
              </button>
            : <Measure piece={piece} product={product} fabric={fabric} measure={measure} />}
          {piece.w && piece.unmeasured && <button type="button" className="tp-again" onClick={() => measure(piece.key, undefined)}>Mudar medidas</button>}
        </li>
      ))}</ul>
    </article>
  )
}

/** A piece the site gives no measurements for: whoever has them writes them, and then it goes on the plan like any other. */
function Measure({ piece, product, fabric, measure }) {
  const use = event => {
    event.preventDefault()
    const [w, d] = ['w', 'd'].map(key => Math.round(+event.currentTarget.elements[key].value))
    if (w >= 10 && d >= 10) measure(piece.key, { w, d })
  }
  const box = (key, name) => <input name={key} type="number" min="10" max="1500" required placeholder={name} aria-label={`${name} em centímetros: ${piece.part}, ${product.name}`} />
  return <form className="tp-tile is-blank" onSubmit={use}><span style={{ '--size': 1 }}><TopView piece={piece} fabric={fabric} /></span><small>{piece.part}</small><div>{box('w', 'Largura')}{box('d', 'Fundo')}</div><button type="submit">Usar medidas</button></form>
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

function Ghost({ drag, fabric }) {
  const [w, d] = dims(drag.item)
  return <div className="tp-ghost" style={{ left: drag.x - w * drag.scale / 2, top: drag.y - d * drag.scale / 2, width: w * drag.scale, height: d * drag.scale }}><TopView piece={drag.item} turn={drag.item.turn} fabric={fabric} /></div>
}

function Distances({ item, items, area }) {
  if (!item || item.over || isOutside(item, area)) return null
  const [w, d] = dims(item)
  const free = gaps(items, item, area)
  const x = value => value / area.width * 100 + '%'
  const y = value => value / area.depth * 100 + '%'
  const lines = {
    left: { left: x(item.x - free.left), top: y(item.y + d / 2), width: x(free.left) }, right: { left: x(item.x + w), top: y(item.y + d / 2), width: x(free.right) },
    top: { left: x(item.x + w / 2), top: y(item.y - free.top), height: y(free.top) }, bottom: { left: x(item.x + w / 2), top: y(item.y + d), height: y(free.bottom) },
  }
  return Object.entries(lines).filter(([side]) => free[side] >= 20).map(([side, style]) => <span key={side} className={'tp-gap ' + (style.width ? 'is-across' : 'is-down')} style={style} aria-hidden="true"><i>{metres(free[side])} m</i></span>)
}

const Grip = () => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M10 2v16M2 10h16M7.5 4.5L10 2l2.5 2.5M7.5 15.5L10 18l2.5-2.5M4.5 7.5L2 10l2.5 2.5M15.5 7.5L18 10l-2.5 2.5" /></svg>
