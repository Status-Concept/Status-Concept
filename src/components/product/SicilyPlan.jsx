import { useRef, useState } from 'react'
import { SICILY_PARTS, sicilyPartNames } from '../../data/sicilyModules'
import { AREA, backs, dims, freePlace, moved, modules, outline, settled, STEP } from '../../utils/planLayout'
import './planner.css'

const arrows = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }
// A finger trembles while it taps: a drag starts after this many pixels.
const TREMBLE = 5
const SIDES = [['top', 'em cima'], ['right', 'à direita'], ['bottom', 'em baixo'], ['left', 'à esquerda']]

export default function SicilyPlan({ pt }) {
  const [{ items, active, notice, tries }, update] = useState({ items: [], active: null, notice: '' })
  const serial = useRef(0)
  const drag = useRef(null)
  const board = useRef(null)
  const selected = items.find(item => item.id === active)
  const title = kind => sicilyPartNames[SICILY_PARTS[kind]][pt ? 1 : 0].replace(/Sicily ?/, '').trim()
  const facing = item => {
    const sides = backs(item).map(side => SIDES[side][pt ? 1 : 0])
    return sides.length ? (pt ? ', encosto ' : ', back at the ') + sides.join(pt ? ' e ' : ' and ') : ''
  }
  const add = kind => {
    const id = serial.current++
    update(state => {
      const next = freePlace(state.items, kind, id)
      return next ? { items: [...state.items, next], active: id, notice: '' }
        : { ...state, notice: pt ? 'Sem espaço livre para este módulo.' : 'No free space for this module.', tries: (state.tries || 0) + 1 }
    })
  }
  const place = (target, find) => update(state => {
    const next = find(state.items, target)
    return next ? { items: state.items.map(item => item.id === next.id ? next : item), active: next.id, notice: '' }
      : { ...state, active: target.id, notice: pt ? 'Espaço ocupado.' : 'Space already occupied.', tries: (state.tries || 0) + 1 }
  })
  const move = (item, [x, y]) => place({ ...item, x: item.x + x, y: item.y + y }, moved)
  const remove = () => {
    const left = items.filter(item => item.id !== active)
    update({ items: left, active: left.at(-1)?.id ?? null, notice: '' })
    if (!left.length) board.current.closest('details').querySelector('summary').focus()
  }
  // The click that ends a drag keeps what the drag said.
  const select = id => update(state => (state.active === id ? state : { ...state, active: id, notice: '' }))
  const directions = pt ? ['Esquerda', 'Direita', 'Cima', 'Baixo'] : ['Left', 'Right', 'Up', 'Down']
  const total = items.length > 1 && outline(items).join(' × ') + ' cm'
  return <details className={'sicily-plan' + (items.length ? '' : ' is-empty')} data-no-translate>
    <summary>{pt ? 'Desenhar em 2D' : 'Plan in 2D'}</summary>
    <p className="only-on-screen">{pt ? 'Esboço livre. Não valida encaixes nem altera o pedido. O desenho fica apenas nesta página.' : 'Free sketch. Does not check joins or change your enquiry. The layout stays on this page only.'}</p>
    <div className="plan-options">
      {modules.map((row, i) => <button key={row.piece} type="button" onClick={() => add(i)}>
        + {title(i)} <small>{dims({ kind: i }).join(' × ')} cm</small>
      </button>)}
    </div>
    <p>{pt ? 'Área de desenho' : 'Drawing area'} · {AREA.width} × {AREA.depth} cm · {pt ? 'quadrícula de 50 cm' : '50 cm grid'}</p>
    <div className="plan-area" ref={board}>
      {items.map(item => {
        const [w, d] = dims(item)
        return <button type="button" aria-pressed={active === item.id} key={item.id}
          aria-label={title(item.kind) + ' ' + (item.id + 1) + ', ' + w + ' × ' + d + ' cm' + facing(item)}
          style={{ left: item.x / AREA.width * 100 + '%', top: item.y / AREA.depth * 100 + '%', width: w / AREA.width * 100 + '%', height: d / AREA.depth * 100 + '%' }}
          onClick={() => select(item.id)}
          onKeyDown={event => {
            if (!arrows[event.key]) return
            event.preventDefault()
            move(item, arrows[event.key])
          }}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = { item, x: event.clientX, y: event.clientY, pointer: event.pointerId, moving: false }
          }}
          onLostPointerCapture={() => { drag.current = null }}
          onPointerMove={event => {
            const start = drag.current
            if (!start || start.pointer !== event.pointerId) return
            const [across, down] = [event.clientX - start.x, event.clientY - start.y]
            if (!start.moving && Math.hypot(across, down) < TREMBLE) return
            start.moving = true
            const rect = board.current.getBoundingClientRect()
            place({ ...start.item, x: start.item.x + across * AREA.width / rect.width, y: start.item.y + down * AREA.depth / rect.height }, settled)
          }}>
          {backs(item).map(side => <i key={side} className={`plan-back is-${SIDES[side][0]}`} aria-hidden="true" />)}
          {item.id + 1}
        </button>
      })}
    </div>
    {total && <p className="plan-total">{pt ? 'Medida total' : 'Overall size'}: <strong>{total}</strong></p>}
    <p role="status">{notice ? <span key={tries}>{notice}</span> : (selected
      ? title(selected.kind) + ' ' + (active + 1) + ' · ' + dims(selected).join(' × ') + ' cm' + facing(selected) + ' · X ' + selected.x + ' / Y ' + selected.y
      : pt ? 'Adicione um módulo para começar.' : 'Add a module to begin.')}</p>
    {selected && <>
      <p className="only-on-screen">{pt ? 'Toque numa peça e arraste-a, ou use as setas (5 cm). A linha grossa é o encosto.' : 'Tap a piece and drag it, or use the arrows (5 cm). The thick line is the back.'}</p>
      <div className="plan-options">
        {Object.values(arrows).map((vector, i) => <button type="button" key={i} aria-label={directions[i]} onClick={() => move(selected, vector)}>{'←→↑↓'[i]}</button>)}
        <button type="button" onClick={() => place({ ...selected, turn: (selected.turn + 1) % 4 }, settled)}>{pt ? 'Rodar' : 'Rotate'} 90°</button>
        <button type="button" onClick={remove}>{pt ? 'Retirar' : 'Remove'}</button>
      </div>
    </>}
  </details>
}
