import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Button, plural } from '../ui'
import { covered, dims, fits, freePlace, gaps, isOutside, moved, settled, STEP } from './layout'
import { sizeName } from './pieces'
import { fade, fly, land, lay, turnIn } from './motion'
import { Bin, Copy, Grip, Mirror, Turn, Undo } from './icons'
import Tray from './Tray'
import TopView, { swatches } from './TopView'
import './planner.css'

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
// A finger trembles while it taps: a drag starts after this many pixels.
const TREMBLE = 6
const metres = cm => (cm / 100).toLocaleString('pt-PT', { maximumFractionDigits: 2 })
const square = value => value.toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + ' m²'
const floors = [['stone', 'Pedra'], ['deck', 'Madeira'], ['grass', 'Relva']]

/** The plan itself is kept by the account, so it is still there after opening another page. */
export default function Planner({ lists, plan, setPlan }) {
  const [active, setActive] = useState(null)
  const [drag, setDrag] = useState(null)
  const [notice, setNotice] = useState('')
  const board = useRef(null)
  const press = useRef(null)
  const next = useRef(null)
  const { area, items } = plan
  const selected = items.find(item => item.id === active)
  const shown = drag?.place ? [...items.filter(item => item.id !== drag.place.id), drag.place] : items
  const outside = items.filter(item => isOutside(item, area))
  const floorSpace = area.width * area.depth / 1e4
  const used = covered(items.filter(item => !isOutside(item, area)))

  const node = id => board.current.querySelector(`[data-piece="${id}"]`)
  // What was just done, to be shown once the page has the piece in its new place.
  useLayoutEffect(() => { const play = next.current; next.current = null; play?.() }, [items])
  useLayoutEffect(() => lay([...board.current.querySelectorAll('.tp-piece')]), [])

  const put = change => setPlan(now => ({ ...now, items: change(now.items), past: [...now.past.slice(-29), now.items] }))
  const replace = item => put(now => now.some(other => other.id === item.id) ? now.map(other => other.id === item.id ? item : other) : [...now, item])
  const undo = () => { setPlan(now => ({ ...now, items: now.past.at(-1) || [], past: now.past.slice(0, -1) })); setActive(null); setNotice('') }
  const fresh = (piece, turn = 0, flip = false) => ({ ...piece, piece, turn, flip, x: 0, y: 0, id: Math.max(0, ...items.map(item => item.id), ...plan.past.flat().map(item => item.id)) + 1 })
  const add = (piece, turn, flip, from) => {
    const place = freePlace(items, fresh(piece, turn, flip), area)
    if (!place) return setNotice(`Não há espaço para ${piece.part || piece.name}.`)
    next.current = () => fly(node(place.id), from)
    replace(place); setActive(place.id); setNotice('')
  }
  const change = (item, find, blocked) => {
    const place = find(items, item, area)
    if (place) { replace(place); setNotice('') } else setNotice(blocked)
    return place
  }
  const turn = () => {
    const from = node(active).getBoundingClientRect()
    if (change({ ...selected, turn: (selected.turn + 1) % 4, ...middle(selected) }, settled, 'Não há espaço para rodar aqui.')) next.current = () => turnIn(node(active), from)
  }
  const remove = () => { fade(node(active)); put(now => now.filter(item => item.id !== active)); setActive(null); setNotice('') }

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
    if (place) { if (place.x !== item.x || place.y !== item.y || from.isNew) { next.current = () => land(node(place.id)); replace(place) } setActive(place.id) }
    else if (over) setNotice(fits(item, area) ? 'Aqui não cabe.' : 'É maior do que o terraço.')
  }
  const dragging = item => ({ onPointerDown: event => start(event, item, false), onPointerMove: pull, onPointerUp: drop, onPointerCancel: drop })
  const keys = (event, item) => {
    const way = arrows[event.key]
    if (way) { event.preventDefault(); const step = event.shiftKey ? 50 : STEP; change({ ...item, x: item.x + way[0] * step, y: item.y + way[1] * step }, moved, 'Está encostada a outra peça.') }
    else if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey && selected) turn()
    else if (['Delete', 'Backspace'].includes(event.key)) { event.preventDefault(); remove(); board.current.focus() }
  }
  const resize = (key, value) => { const cm = Math.round(Math.min(30, Math.max(1, +value || 1)) * 100); setPlan(now => ({ ...now, area: { ...now.area, [key]: cm } })) }

  // The ones already on the plan take the new measurements too, each where it still fits.
  const measure = (piece, size) => {
    setPlan(now => ({ ...now, typed: { ...now.typed, [piece.key]: size } }))
    const sized = items.reduce((done, item) => item.key === piece.key ? done.map(other => other.id === item.id ? settled(done, { ...item, ...size, piece: { ...item.piece, ...size } }, area) || item : other) : done, items)
    if (sized.some((item, index) => item !== items[index])) put(() => sized)
    setNotice(sized.some(item => item.key === piece.key && item.w !== size.w) ? 'Com essas medidas não cabe onde está.' : '')
  }

  // The list keeps the same hands for as long as it is open, so it does not have to be drawn again with each step of a drag.
  const now = useRef(null)
  useLayoutEffect(() => { now.current = { add, measure, start, pull, drop, fresh } })
  const hands = useMemo(() => ({
    add: (...piece) => now.current.add(...piece), measure: (...piece) => now.current.measure(...piece),
    dragging: piece => ({ onPointerDown: event => now.current.start(event, now.current.fresh(piece), true), onPointerMove: event => now.current.pull(event), onPointerUp: event => now.current.drop(event), onPointerCancel: event => now.current.drop(event) }),
  }), [])

  const side = (key, name) => (
    <label className={'tp-side is-' + key}><input type="number" min="1" max="30" step="0.1" aria-label={`${name} em metros`} key={area[key]} defaultValue={area[key] / 100} onFocus={event => event.target.select()} onBlur={event => resize(key, event.target.value)} onKeyDown={event => event.key === 'Enter' && resize(key, event.target.value)} /> m</label>
  )
  const swatch = (group, value, name, look) => <button key={value} type="button" className="tp-swatch" aria-pressed={plan[group] === value} aria-label={name} title={name} onClick={() => setPlan(now => ({ ...now, [group]: value }))}>{look}</button>

  return (
    <>
      <header className="ac-head">
        <h1>O meu terraço</h1>
        <Button kind="solid" disabled={!items.length} onClick={() => setNotice('No site verdadeiro, a planta segue no pedido.')}>Pedir proposta</Button>
      </header>

      <div className="tp">
        <section className="tp-plan" aria-label="Planta do terraço">
          <div className="tp-frame" style={{ '--ratio': area.width / area.depth }}>
            {side('width', 'Largura')}{side('depth', 'Fundo')}
            <div className="tp-undo"><Tool name="Anular" disabled={!plan.past.length} onClick={undo}><Undo /></Tool><button type="button" className="tp-word" aria-label="Limpar tudo" disabled={!items.length} onClick={() => { board.current.querySelectorAll('.tp-piece').forEach(fade); put(() => []); setActive(null); setNotice('') }}>Limpar</button></div>
            <div ref={board} tabIndex={-1} className={'tp-board' + (drag?.over && !drag.place ? ' is-refused' : '')} style={{ aspectRatio: `${area.width} / ${area.depth}`, '--metres': area.width / 100 }}
              onPointerDown={event => { if (event.target === event.currentTarget) { setActive(null); setNotice('') } }}>
              {floors.map(([key]) => <span key={key} className={`tp-floor is-${key}`} data-on={plan.floor === key || undefined} />)}
              {!items.length && !drag && <p className="tp-empty">Arraste uma peça para aqui</p>}
              {shown.map(item => {
                const [w, d] = dims(item)
                return (
                  <button key={item.id} type="button" data-piece={item.id} className={'tp-piece' + (above(item) ? ' is-over' : item.over ? ' is-shelf' : '') + (item.id === active ? ' is-active' : '') + (isOutside(item, area) ? ' is-outside' : '') + (drag?.place?.id === item.id ? ' is-moving' : '')}
                    aria-pressed={item.id === active} aria-label={`${item.part || item.name}, ${item.name}, ${sizeName({ ...item, w, d })}, a ${metres(item.x)} m da esquerda e ${metres(item.y)} m de cima`}
                    style={{ left: item.x / area.width * 100 + '%', top: item.y / area.depth * 100 + '%', width: w / area.width * 100 + '%', height: d / area.depth * 100 + '%' }}
                    onClick={() => { setActive(item.id); setNotice('') }} onFocus={event => event.target.matches(':focus-visible') && setActive(item.id)} onKeyDown={event => keys(event, item)} {...(above(item) ? {} : dragging(item))}>
                    <TopView piece={item} turn={item.turn} flip={item.flip} fabric={plan.fabric} />
                    {above(item) && <span className="tp-grip" {...dragging(item)}><Grip /></span>}
                  </button>
                )
              })}
              <Distances item={drag ? drag.place : selected} items={shown} area={area} />
              {selected && !drag && (
                <div key={active} className="tp-tools" role="group" aria-label={selected.part || selected.name} style={beside(selected, area)}>
                  <span>{sizeName({ ...selected, w: dims(selected)[0], d: dims(selected)[1] })}</span>
                  <Tool name="Rodar" onClick={turn}><Turn /></Tool>
                  {selected.look.either && <Tool name="Virar" onClick={() => replace({ ...selected, flip: !selected.flip })}><Mirror /></Tool>}
                  <Tool name="Outra igual" onClick={() => add(selected.piece, selected.turn, selected.flip, node(active).getBoundingClientRect())}><Copy /></Tool>
                  <Tool name="Retirar" onClick={remove}><Bin /></Tool>
                </div>
              )}
            </div>
          </div>
          <div className="tp-bar">
            <div role="group" aria-label="Chão"><span>Chão</span>{floors.map(([key, name]) => swatch('floor', key, name, <i className={`tp-floor is-${key}`} data-on />))}</div>
            <div role="group" aria-label="Tecido"><span>Tecido</span>{swatch('fabric', '', 'Cor da fotografia', <i className="tp-own" />)}{swatches.map(([name, key, src]) => swatch('fabric', key, name, <img src={src} alt="" />))}</div>
            <p><b key={used}>{square(Math.max(0, floorSpace - used))}</b> livres</p>
          </div>
          <p className="tp-notice" role="status">{notice || (outside.length ? `${plural(outside.length, 'peça ficou', 'peças ficaram')} fora do terraço.` : selected?.look.canopy ? 'A base do chapéu também ocupa chão.' : '')}</p>
        </section>

        <Tray lists={lists} typed={plan.typed} fabric={plan.fabric} hands={hands} />
      </div>
      <p className="ap-note tp-note">Vistas geradas a partir das fotografias. A loja confirma as medidas.</p>
      {drag?.isNew && !drag.place && <Ghost drag={drag} fabric={plan.fabric} />}
    </>
  )
}

const Tool = ({ name, ...props }) => <button type="button" className="tp-tool" aria-label={name} title={name} {...props} />

/** The tools stand above the piece, or under it when it is against the top. The parasol keeps them by its handle. */
function beside(item, area) {
  const [w, d] = dims(item)
  const y = value => value / area.depth * 100 + '%'
  const top = above(item) ? `calc(${y(item.y + d / 2)} + 32px)` : item.y / area.depth < .16 ? `min(calc(100% - 54px), calc(${y(item.y + d)} + 10px))` : `calc(${y(item.y)} - 56px)`
  return { '--x': (item.x + w / 2) / area.width * 100 + '%', top }
}

/** Held by its middle, because it hides what is under it. A shelf of the kitchens is above too, but it is small. */
const above = item => item.over && item.look.canopy

/** The place that keeps the middle of a piece where it was while it turns. */
const middle = item => { const [w, d] = dims(item); return { x: item.x + (w - d) / 2, y: item.y + (d - w) / 2 } }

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
