import { useEffect, useRef, useState } from 'react'
import { Photo } from './ui'

/** One measure for a few names. The value sits at the end of each bar. */
export function Bars({ rows, unit = '', label }) {
  const most = Math.max(...rows.map(row => row.value), 1)
  return (
    <ul className="ap-bars" aria-label={label}>
      {rows.map(row => (
        <li key={row.name} className={row.src ? 'has-photo' : ''} title={`${row.name}: ${row.value.toLocaleString('pt-PT')} ${unit}`.trim()}>
          {row.src && <Photo src={row.src} sizes="56px" />}
          <span className="ap-bar-name">{row.name}</span>
          <span className="ap-bar-line"><i style={{ width: `calc((100% - 56px) * ${row.value / most})` }} /><b>{row.value.toLocaleString('pt-PT')}</b></span>
        </li>
      ))}
    </ul>
  )
}

export function Columns({ rows, label }) {
  const most = Math.max(...rows.map(([, value]) => value))
  return (
    <ul className="ap-columns" aria-label={label}>
      {rows.map(([name, value]) => <li key={name} title={`${name}: ${value}`}><b>{value}</b><i style={{ height: `${value / most * 150}px` }} /><span>{name}</span></li>)}
    </ul>
  )
}

const shortDate = date => date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' }).replace('.', '')
const path = points => points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

/** Visits a day against the same number of days before. Pointer or arrow keys read a day. */
export function Visits({ now, before }) {
  const box = useRef(null)
  const [width, setWidth] = useState(720)
  const [at, setAt] = useState(null)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => entry && setWidth(Math.max(280, entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  const height = 240, left = 40, right = 12, topSpace = 14, bottom = 28
  const most = Math.ceil(Math.max(...now.map(day => day.visits), ...before.map(day => day.visits)) / 50) * 50
  const x = index => left + index * (width - left - right) / Math.max(now.length - 1, 1)
  const y = value => topSpace + (1 - value / most) * (height - topSpace - bottom)
  const line = list => list.map((day, index) => [x(index), y(day.visits)])
  const read = event => {
    const place = event.clientX - box.current.getBoundingClientRect().left
    setAt(Math.max(0, Math.min(now.length - 1, Math.round((place - left) / (width - left - right) * (now.length - 1)))))
  }
  const keys = event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setAt(index => Math.max(0, Math.min(now.length - 1, (index ?? (step > 0 ? -1 : now.length)) + step)))
  }
  const marks = [0, Math.floor((now.length - 1) / 2), now.length - 1]
  return (
    <div className="ap-visits">
      <p className="ap-legend"><span><i />Este período</span><span className="is-before"><i />Período anterior</span></p>
      <div ref={box} className="ap-plot" tabIndex={0} role="group" aria-label="Visitas por dia. Use as setas para ler cada dia." onPointerMove={read} onPointerLeave={() => setAt(null)} onKeyDown={keys} onBlur={() => setAt(null)}>
        <svg width={width} height={height} aria-hidden="true">
          {[0, most / 2, most].map(value => <g key={value}><line x1={left} x2={width - right} y1={y(value)} y2={y(value)} className="ap-grid" /><text x={left - 8} y={y(value) + 4} textAnchor="end">{value}</text></g>)}
          {marks.map((index, place) => <text key={index} x={x(index)} y={height - 6} textAnchor={['start', 'middle', 'end'][place]}>{shortDate(now[index].date)}</text>)}
          <path d={path(line(before))} className="ap-line is-before" />
          <path d={path(line(now))} className="ap-line" />
          {at !== null && <><line x1={x(at)} x2={x(at)} y1={topSpace} y2={height - bottom} className="ap-cross" /><circle cx={x(at)} cy={y(now[at].visits)} r="5" /></>}
        </svg>
        {at !== null && (
          <p className="ap-tip" role="status" style={{ left: Math.min(Math.max(x(at), 80), width - 80) }}>
            <b>{now[at].visits}</b> visitas<br /><span>{shortDate(now[at].date)}, antes {before[at]?.visits ?? 0}</span>
          </p>
        )}
      </div>
    </div>
  )
}

/** Each step as a part of the first, with what is lost on the way. */
export function Steps({ rows }) {
  return (
    <ol className="ap-steps">
      {rows.map(([name, value], index) => (
        <li key={name}>
          <span>{name}</span>
          <i style={{ width: `${Math.max(value / rows[0][1] * 100, .6)}%` }} />
          <b>{value.toLocaleString('pt-PT')}</b>
          <small>{index ? `${Math.round(value / rows[index - 1][1] * 100)}% do passo anterior` : 'Todas as visitas a peças'}</small>
        </li>
      ))}
    </ol>
  )
}
