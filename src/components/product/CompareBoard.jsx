import { useState } from 'react'
import StudioImage from '../StudioImage'
import { PrintButton } from '../PageTools'
import { fabricChip, fabricChipSrcSet, productSrcSet } from '../../utils/imageVariants'
import { currentPhoto, fabricCode, fabricFor, inLanguage, savedSeats, selectionDetails, comparisonSizes } from '../../utils/terrace'
import { dimensionText } from '../../utils/dimensions'
import './compare.css'

function Dimensions({ item, pt }) {
  const [shown, setShown] = useState(0)
  const rows = comparisonSizes(item)
  const row = rows[shown]
  const seats = savedSeats(item)
  const name = entry => (pt && entry.ptPiece) || dimensionText(entry.piece, pt)
  const axes = row?.l ? (pt ? 'C × L × A' : 'L × W × H') : (pt ? 'L × P × A' : 'W × D × H')
  return <>
    {rows.length > 1 && <>
      <select aria-label={(pt ? 'Medidas de ' : 'Measurements for ') + item.name} value={shown} onChange={event => setShown(Number(event.target.value))}>
        {rows.map((entry, i) => <option value={i} key={i}>{name(entry)}</option>)}
      </select>
      <span className="only-on-paper">{name(row)}</span>
    </>}
    {/* Of a table with its chairs only the table is measured, so the size says what it is of. A length says its seats. */}
    {rows.length === 1 && !seats && <span>{name(row)}</span>}
    {row ? <><small>{axes} · cm</small>
      <strong>{[row.l || row.w, row.l ? row.w : row.d, row.h].map(v => v?.replace(/ cm$/, '') || '—').join(' × ')}</strong>
      {row.note && <small>{dimensionText(row.note, pt)}</small>}
    </> : <span>{pt ? 'Medidas a confirmar' : 'Dimensions to confirm'}</span>}
    {seats && <span>{seats} {pt ? 'lugares' : 'seats'}</span>}
  </>
}

function Column({ saved, pt }) {
  const item = inLanguage(saved, pt)
  const image = currentPhoto(item)
  const swatch = fabricFor(fabricCode(item.fabric))
  return <section>
    <div className="board-photo">{image && <StudioImage src={image} alt="" sizes="(max-width:760px) 42vw, 360px" srcSet={productSrcSet(image)} />}</div>
    <h3>{item.name}</h3>
    <div><Dimensions item={item} pt={pt} /></div>
    <div>
      {swatch && <img width="64" height="40" alt="" src={fabricChip(swatch.image)} srcSet={fabricChipSrcSet(swatch.image)} sizes="64px" />}
      <span>{selectionDetails(item, pt, false) || (pt ? 'Acabamento a confirmar' : 'Finish to confirm')}</span>
    </div>
    {saved.note && <p>{saved.note}</p>}
  </section>
}

export default function CompareBoard({ items, pt }) {
  const [selection, setSelection] = useState(null)
  // When only two pieces remain, the selector disappears. Show both even if
  // one had been deselected while the list was longer.
  const chosen = selection && items.length > 2 ? items.filter(item => selection.includes(item.id)) : items.slice(0, 3)
  const toggle = id => {
    const ids = chosen.map(item => item.id)
    setSelection(ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id])
  }
  return <details className="compare-board" data-no-translate>
    <summary>{pt ? 'Comparar peças' : 'Compare pieces'}</summary>
    <header>
      <h2>{pt ? 'Peças em comparação' : 'Pieces compared'}</h2>
      {chosen.length > 0 && <PrintButton pt={pt} only="comparison" />}
    </header>
    {items.length > 2 && <fieldset>
      <p className="sr-only" role="status">{chosen.length >= 3 ? (pt ? 'Três peças escolhidas. Retire uma para escolher outra.' : 'Three pieces chosen. Take one off to choose another.') : ''}</p>
      <legend>{pt ? 'Escolha até três peças' : 'Choose up to three pieces'} · {chosen.length}/3</legend>
      {items.map(saved => {
        const item = inLanguage(saved, pt)
        const checked = chosen.includes(saved)
        return <label key={item.id}>
          <input type="checkbox" checked={checked} disabled={!checked && chosen.length >= 3} onChange={() => toggle(item.id)} />
          {[item.name, selectionDetails(item, pt, false)].filter(Boolean).join(' · ')}
        </label>
      })}
    </fieldset>}
    <div className="compare-pieces">
      {chosen.map(item => <Column key={item.id} saved={item} pt={pt} />)}
    </div>
  </details>
}
