import { dims } from './layout'
import TopView from './TopView'
import './planner.css'

/** The plan as it was left, to look at. */
export default function MiniPlan({ plan: { area, floor, fabric, items } }) {
  return (
    <span className="tp-board tp-mini" style={{ aspectRatio: `${area.width} / ${area.depth}`, '--metres': area.width / 100 }} aria-hidden="true">
      <span className={`tp-floor is-${floor}`} data-on />
      {[...items].sort((a, b) => a.over - b.over).map(item => {
        const [w, d] = dims(item)
        return <span key={item.id} className="tp-piece" style={{ left: item.x / area.width * 100 + '%', top: item.y / area.depth * 100 + '%', width: w / area.width * 100 + '%', height: d / area.depth * 100 + '%' }}><TopView piece={item} turn={item.turn} flip={item.flip} fabric={fabric} /></span>
      })}
    </span>
  )
}
