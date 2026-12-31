// The fabrics to try, with the colour each one has in its own photograph.
export const swatches = [['Lead Chiné', 'lead', '/materials/sunbrella/lead-chine-3756.webp', '#8b8b89'], ['Savane Whisper', 'savane', '/materials/sunbrella/savane-whisper-j349.webp', '#a4a9a8'], ['Sooty', 'sooty', '/materials/sunbrella/sooty-3758.webp', '#22211f']]
const colours = Object.fromEntries(swatches.map(([, key, , colour]) => [key, colour]))

/**
 * A piece seen from straight above, in a picture generated from its photographs. It is cut to the edge of the piece, so stretching it over the
 * measurements is what puts it to scale. `light` is how bright its fabric is: it brings every fabric to the same colour.
 */
export default function TopView({ piece, turn = 0, flip = false, fabric = '' }) {
  const { w, d, look } = piece
  const [wide, deep] = turn % 2 ? [d, w] : [w, d]
  const mirror = flip !== Boolean(look.mirror)
  const place = w ? { width: w / wide * 100 + '%', height: d / deep * 100 + '%', transform: `translate(-50%, -50%) rotate(${turn * 90}deg)${mirror ? ' scaleX(-1)' : ''}` } : undefined
  const colour = look.cloth && colours[fabric]
  const own = w ? { aspectRatio: `${wide} / ${deep}`, '--shape': wide / deep } : undefined
  return (
    <span className={'tv' + (look.canopy ? ' is-canopy' : '') + (w ? '' : ' is-loose')} style={own} aria-hidden="true">
      {look.src
        ? <span className="tv-photo" style={place}>
            <img src={look.src} alt="" draggable="false" loading="lazy" style={colour ? { filter: `grayscale(1) brightness(${(.92 / (look.light || .7)).toFixed(2)})` } : undefined} />
            {colour && <i style={{ backgroundColor: colour, maskImage: `url(${look.src})` }} />}
          </span>
        : <span className="tv-photo tv-none" style={place} />}
    </span>
  )
}
