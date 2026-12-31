// A piece seen from above, drawn in centimetres from its measurements. It is a drawing, never a photograph.
const tones = { lead: '#a9a9a8', nature: '#8f867d', sand: '#cbc4b9', linen: '#d0c5b8', coal: '#5a5b5e' }
export const swatches = [['Lead Chiné', 'lead', '/materials/sunbrella/lead-chine-3756.webp'], ['Savane Whisper', 'savane', '/materials/sunbrella/savane-whisper-j349.webp'], ['Sooty', 'sooty', '/materials/sunbrella/sooty-3758.webp']]
const frames = { white: '#f4f3f0', dark: '#2f2f31' }

/** The fabrics, the wood and the light that every drawing on the page uses. It goes on the page once. */
export function Materials() {
  return (
    <svg className="tv-materials" width="0" height="0" aria-hidden="true">
      <defs>
        {swatches.map(([, key, src]) => <pattern key={key} id={'tv-' + key} width="68" height="48" patternUnits="userSpaceOnUse"><image href={src} width="68" height="48" preserveAspectRatio="none" /></pattern>)}
        <pattern id="tv-teak" width="190" height="190" patternUnits="userSpaceOnUse"><image href="/product-images/catalog/bora-bora-slim/04.webp" width="190" height="190" preserveAspectRatio="none" /></pattern>
        <pattern id="tv-teak-down" width="190" height="190" patternUnits="userSpaceOnUse" patternTransform="rotate(90)"><image href="/product-images/catalog/bora-bora-slim/04.webp" width="190" height="190" preserveAspectRatio="none" /></pattern>
        <pattern id="tv-quilt" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0l12 12M12 0L0 12" stroke="#000" strokeOpacity=".22" strokeWidth=".7" /></pattern>
        <radialGradient id="tv-puff" cx=".5" cy=".44" r=".72"><stop offset="0" stopColor="#fff" stopOpacity=".3" /><stop offset=".62" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#000" stopOpacity=".24" /></radialGradient>
        <linearGradient id="tv-roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".2" /><stop offset=".45" stopColor="#fff" stopOpacity=".26" /><stop offset="1" stopColor="#000" stopOpacity=".2" /></linearGradient>
        <linearGradient id="tv-roll-side"><stop offset="0" stopColor="#000" stopOpacity=".2" /><stop offset=".45" stopColor="#fff" stopOpacity=".26" /><stop offset="1" stopColor="#000" stopOpacity=".2" /></linearGradient>
      </defs>
    </svg>
  )
}

/** Something soft: the fabric and the light on it. */
function Soft({ x, y, w, h, r = 6, fill, light = 'puff', children }) {
  if (w <= 0 || h <= 0) return null
  const box = { x, y, width: w, height: h, rx: Math.min(r, w / 2, h / 2) }
  return <g><rect {...box} fill={fill} /><rect {...box} fill={`url(#tv-${light})`} />{children}<rect {...box} fill="none" stroke="#000" strokeOpacity=".28" strokeWidth=".9" /></g>
}
const Wood = ({ down, ...box }) => <g><rect {...box} fill={`url(#tv-teak${down ? '-down' : ''})`} /><rect {...box} fill="none" stroke="#5b3d1c" strokeOpacity=".55" strokeWidth=".8" /></g>

function Sofa({ w, d, look, fill }) {
  const { back, arm, cushion = 18, wood, tufts, frame } = look
  const left = look.left === 'back' ? back : look.left ? arm : 0
  const right = look.right === 'back' ? back : look.right ? arm : 0
  const front = frame || wood ? 3 : 1
  const wide = w - left - right
  const seat = wide / look.seats
  const soft = { fill }
  const side = (kind, x, width) => kind === 'back'
    ? <Soft key={x} x={x} y={0} w={width} h={d - front} r={7} light="roll-side" {...soft} />
    : kind && (wood ? <Wood key={x} x={x} y={2} width={width} height={d - 4} rx="2.5" down /> : <Soft key={x} x={x} y={0} w={width} h={d - front} r={7} light="roll-side" {...soft} />)
  return (
    <>
      <rect x="0" y="0" width={w} height={d} rx="7" fill={wood ? 'none' : fill} />
      {!wood && <rect x="0" y="0" width={w} height={d} rx="7" fill="#000" fillOpacity=".3" />}
      {frame && <rect x="1" y={d - 8} width={w - 2} height="8" rx="1.5" fill={frames[frame]} />}
      {wood ? <Wood x={left} y={0} width={wide} height={back} rx="2" /> : <Soft x={0} y={0} w={w} h={back} r={7} light="roll" {...soft} />}
      {Array.from({ length: look.seats }, (_, index) => (
        <Soft key={index} x={left + index * seat + .6} y={back - 1} w={seat - 1.2} h={d - back - front} r={6} {...soft}>
          {tufts && Array.from({ length: Math.max(2, Math.round(seat / 24)) * 3 }, (_, n) => { const across = Math.max(2, Math.round(seat / 24)); return <circle key={n} cx={left + index * seat + seat * ((n % across) + .5) / across} cy={back + (d - back) * (Math.floor(n / across) + .5) / 3} r="1.7" fill="#000" fillOpacity=".4" /> })}
        </Soft>
      ))}
      {side(look.left, 0, left)}{side(look.right, w - right, right)}
      {cushion > 0 && Array.from({ length: look.seats }, (_, index) => <Soft key={'b' + index} x={left + index * seat + 2.5} y={back - 5} w={seat - 5} h={cushion} r={8} {...soft} />)}
      {cushion > 0 && look.left === 'back' && <Soft x={left - 5} y={back + cushion - 3} w={cushion} h={d - back - cushion - 6} r={8} {...soft} />}
      {cushion > 0 && look.right === 'back' && <Soft x={w - right - cushion + 5} y={back + cushion - 3} w={cushion} h={d - back - cushion - 6} r={8} {...soft} />}
    </>
  )
}

function Lounger({ w, d, look, fill }) {
  const edge = look.frame ? 4 : 0
  const bed = (w - edge * 2) / look.seats
  const head = d * .36
  return (
    <>
      <rect width={w} height={d} rx={look.frame ? 2 : 9} fill={look.frame ? frames[look.frame] : fill} />
      {Array.from({ length: look.seats }, (_, index) => {
        const x = edge + index * bed + .6
        return (
          <g key={index}>
            <Soft x={x} y={head} w={bed - 1.2} h={d - head - edge} r={8} fill={fill} />
            <Soft x={x} y={edge} w={bed - 1.2} h={head - edge} r={8} fill={fill} />
            {[.14, .25, .48, .6, .72, .84].map(at => <path key={at} d={`M${x + 2} ${d * at}h${bed - 5}`} stroke="#000" strokeOpacity={look.stripe ? 0 : .17} strokeWidth=".8" />)}
            {look.stripe && <rect x={x + bed * .36} y="1" width={bed * .28} height={d - 2} fill="#d3d3d1" fillOpacity=".62" />}
            {look.stripe && <Soft x={x + 8} y={head - 9} w={bed - 17} h={16} r={8} fill={fill} light="roll" />}
          </g>
        )
      })}
    </>
  )
}

function Slats({ w, d }) {
  const boards = Math.max(4, Math.round(d / 9))
  return Array.from({ length: boards }, (_, index) => <Wood key={index} x="0" y={index * d / boards + .5} width={w} height={d / boards - 1} rx="1.2" />)
}

function Canopy({ w, d, look }) {
  const rim = look.round
    ? Array.from({ length: 8 }, (_, n) => [w / 2 + w / 2 * Math.cos((n + .5) * Math.PI / 4), d / 2 + d / 2 * Math.sin((n + .5) * Math.PI / 4)])
    : [[0, 0], [w / 2, 0], [w, 0], [w, d / 2], [w, d], [w / 2, d], [0, d], [0, d / 2]]
  return (
    <>
      {look.round ? <ellipse cx={w / 2} cy={d / 2} rx={w / 2} ry={d / 2} className="tv-cloth" /> : <rect width={w} height={d} rx="3" className="tv-cloth" />}
      {rim.map(([x, y], n) => <path key={n} d={`M${w / 2} ${d / 2}L${x} ${y}`} stroke="#82704f" strokeOpacity=".5" strokeWidth="1.2" />)}
    </>
  )
}

const shapes = {
  sofa: Sofa, lounger: Lounger, slats: Slats, canopy: Canopy,
  ottoman: ({ w, d, look, fill }) => <Soft x={0} y={0} w={w} h={d} r={9} fill={fill}>{look.quilt && <rect width={w} height={d} rx="9" fill="url(#tv-quilt)" />}</Soft>,
  plain: ({ w, d, fill }) => <Soft x={0} y={0} w={w} h={d} r={5} fill={fill} />,
  stone: ({ w, d }) => <><Wood x="0" y="0" width={w} height={d} rx="1.5" /><image href="/materials/table/snow-mountain.webp" x="1.6" y="1.6" width={w - 3.2} height={d - 3.2} preserveAspectRatio="xMidYMid slice" /><rect x="1.6" y="1.6" width={w - 3.2} height={d - 3.2} fill="none" stroke="#000" strokeOpacity=".25" strokeWidth=".7" /></>,
}

export default function TopView({ piece, turn = 0, flip = false, fabric = '' }) {
  const { w, d, look } = piece
  const Shape = shapes[look.kind]
  const [wide, deep] = turn % 2 ? [d, w] : [w, d]
  const place = [`translate(${wide / 2} ${deep / 2})`, `rotate(${turn * 90})`, flip ? 'scale(-1 1)' : '', `translate(${-w / 2} ${-d / 2})`].join(' ')
  return <svg className="tv" viewBox={`0 0 ${wide} ${deep}`} aria-hidden="true"><g transform={place}><Shape w={w} d={d} look={look} fill={fabric ? `url(#tv-${fabric})` : tones[look.tone] || tones.lead} /></g></svg>
}
