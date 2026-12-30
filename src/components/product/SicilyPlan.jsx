import { useRef, useState } from 'react'
import { furnitureSizes } from '../../data/furnitureSizes'
import { SICILY_PARTS, sicilyPartNames } from '../../data/sicilyModules'
import './planner.css'

const width = 560
const depth = 450
const step = 5
const modules = furnitureSizes['sicily-modular-set']
const dims = ({ kind, turned }) => {
  const size = modules[kind]
  const pair = [parseInt(size.w, 10), parseInt(size.d, 10)]
  return turned ? pair.reverse() : pair
}
const clamp = (n, limit) => Math.min(limit, Math.max(0, Math.round(n / step) * step))
const overlaps = (a, b) => {
  const [w, d] = dims(a)
  const [bw, bd] = dims(b)
  return a.x < b.x + bw && a.x + w > b.x && a.y < b.y + bd && a.y + d > b.y
}

function freePlace(items, kind, id) {
  const piece = { id, kind, x: 0, y: 0, turned: false }
  const [w, d] = dims(piece)
  for (let y = 0; y + d <= depth; y += step) {
    for (let x = 0; x + w <= width; x += step) {
      const candidate = { ...piece, x, y }
      if (!items.some(item => overlaps(item, candidate))) return candidate
    }
  }
}

const arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
export default function SicilyPlan({ pt }) {
  const [{ items, active, notice }, update] = useState({ items: [], active: null, notice: '' })
  const serial = useRef(0)
  const drag = useRef(null)
  const board = useRef(null)
  const selected = items.find(item => item.id === active)
  const title = kind => sicilyPartNames[SICILY_PARTS[kind]][pt ? 1 : 0].replace(/Sicily ?/, '').trim()
  const add = kind => {
    const id = serial.current++
    update(state => {
      const next = freePlace(state.items, kind, id)
      return next ? { items: [...state.items, next], active: id, notice: '' }
        : { ...state, notice: pt ? 'Sem espaço livre para este módulo.' : 'No free space for this module.' }
    })
  }
  const place = target => {
    const [w, d] = dims(target)
    const next = { ...target, x: clamp(target.x, width - w), y: clamp(target.y, depth - d) }
    update(state => state.items.some(item => item.id !== next.id && overlaps(item, next))
      ? { ...state, notice: pt ? 'Espaço ocupado.' : 'Space already occupied.' }
      : { ...state, notice: '', items: state.items.map(item => item.id === next.id ? next : item) })
  }
  const move = (item, [x, y]) => place({ ...item, x: item.x + x, y: item.y + y })
  const remove = () => {
    const left = items.filter(item => item.id !== active)
    update({ items: left, active: left.at(-1)?.id ?? null, notice: '' })
    if (!left.length) board.current.closest('details').querySelector('summary').focus()
  }
  const select = id => {
    update(state => ({ ...state, active: id, notice: '' }))
  }
  const directions = pt ? ['Esquerda', 'Direita', 'Cima', 'Baixo'] : ['Left', 'Right', 'Up', 'Down']
  return <details className="sicily-plan" data-no-translate>
    <summary>{pt ? 'Desenhar em 2D' : 'Plan in 2D'}</summary>
    <p>{pt ? 'Esboço livre. Não valida encaixes nem altera o pedido. O desenho fica apenas nesta página.' : 'Free sketch. Does not check joins or change your enquiry. The layout stays on this page only.'}</p>
    <div className="plan-options">
      {modules.map((row, i) => <button key={row.piece} type="button" onClick={() => add(i)}>
        + {title(i)} <small>{dims({ kind: i }).join(' × ')} cm</small>
      </button>)}
    </div>
    <p>{pt ? 'Área de desenho' : 'Drawing area'} · {width} × {depth} cm</p>
    <div className="plan-area" ref={board}>
      {items.map(item => {
        const [w, d] = dims(item)
        return <button type="button" aria-pressed={active === item.id} key={item.id}
          aria-label={title(item.kind) + ' ' + (item.id + 1) + ', ' + w + ' × ' + d + ' cm'}
          style={{ left: item.x / width * 100 + '%', top: item.y / depth * 100 + '%', width: w / width * 100 + '%', height: d / depth * 100 + '%' }}
          onClick={() => select(item.id)}
          onKeyDown={event => {
            if (!arrows[event.key]) return
            event.preventDefault()
            select(item.id)
            move(item, arrows[event.key])
          }}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = { item, x: event.clientX, y: event.clientY, pointer: event.pointerId }
            select(item.id)
          }}
          onLostPointerCapture={() => { drag.current = null }}
          onPointerMove={event => {
            const start = drag.current
            if (!start || start.pointer !== event.pointerId) return
            const rect = board.current.getBoundingClientRect()
            place({ ...start.item, x: start.item.x + (event.clientX - start.x) * width / rect.width,
              y: start.item.y + (event.clientY - start.y) * depth / rect.height })
          }}>
          {item.id + 1}
        </button>
      })}
    </div>
    <p role="status">{notice || (selected
      ? title(selected.kind) + ' ' + (active + 1) + ' · ' + dims(selected).join(' × ') + ' cm · X ' + selected.x + ' / Y ' + selected.y
      : pt ? 'Adicione um módulo para começar.' : 'Add a module to begin.')}</p>
    {selected && <>
      <p>{pt ? 'Arraste ou use as setas (5 cm).' : 'Drag or use the arrows (5 cm).'}</p>
      <div className="plan-options">
        {Object.values(arrows).map((vector, i) => <button type="button" key={i} aria-label={directions[i]} onClick={() => move(selected, vector)}>{'←→↑↓'[i]}</button>)}
        <button type="button" onClick={() => place({ ...selected, turned: !selected.turned })}>{pt ? 'Rodar' : 'Rotate'} 90°</button>
        <button type="button" onClick={remove}>{pt ? 'Retirar' : 'Remove'}</button>
      </div>
    </>}
  </details>
}
