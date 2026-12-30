import { useState } from 'react'
import { furnitureSizes } from '../../data/furnitureSizes'
import { dimensionText } from '../../utils/dimensions'

// Only the approved centimetre rows. The rectangle shows the space occupied,
// never a guessed furniture outline or the total footprint of a whole set.
const cm = value => /^\d+ cm$/.test(value) ? parseInt(value, 10) : 0

export default function Footprint({ product, rows, pt, length, part }) {
  const [shown, setShown] = useState(0)
  const confirmed = furnitureSizes[product.id]
  if (!confirmed || !rows.length) return null
  const piece = { corner: 'Corner Module', centre: 'Centre Module', ottoman: 'Ottoman' }[part]
  const index = length ? rows.findIndex(row => row.l === length)
    : piece ? rows.findIndex(row => row.piece === piece) : shown
  const row = rows[index]
  if (!row || !confirmed.some(size => ['piece', 'l', 'w', 'd', 'h'].every(key => size[key] === row[key]))) return null
  const horizontal = row.l || row.w
  const vertical = row.l ? row.w : row.d
  const x = cm(horizontal)
  const y = cm(vertical)
  if (!x || !y) return null
  const scale = Math.min(196 / x, 114 / y)
  const width = x * scale
  const depth = y * scale
  const left = 126 - width / 2
  const top = 92 - depth / 2
  const name = item => (pt && item.ptPiece) || dimensionText(item.piece, pt)
  return <figure className="piece-footprint" data-no-translate>
    <figcaption>
      <span>{pt ? 'Espaço ocupado' : 'Footprint'}</span>
      {rows.length > 1 && !piece && !length
        ? <select aria-label={pt ? 'Peça no esquema' : 'Piece in diagram'} value={index} onChange={event => setShown(Number(event.target.value))}>
            {rows.map((entry, i) => <option key={entry.piece} value={i}>{name(entry)}</option>)}
          </select>
        : <strong>{name(row)}</strong>}
    </figcaption>
    <svg viewBox="0 0 310 164" aria-hidden="true" focusable="false">
      <g transform={`translate(${left} ${top})`}>
        <rect width={width} height={depth} fill="#e1dbd0" stroke="#958671" />
        <path stroke="currentColor" fill="none" d={`M0 -7v-8m0 4h${width}m0 -4v8 M${width+7} 0h8m-4 0v${depth}m-4 0h8`} />
        <text x={width/2} y="-18" textAnchor="middle">{horizontal}</text>
        <text x={width+21} y={depth/2} dominantBaseline="middle">{vertical}</text>
      </g>
    </svg>
    <span className="sr-only" aria-live="polite">{name(row)}: {horizontal} × {vertical}</span>
    {cm(row.h) > 0 && <span>{pt ? 'Altura' : 'Height'}: {row.h}</span>}
  </figure>
}
