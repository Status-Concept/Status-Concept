import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { kitchenCollectionPhotos } from '../../data/kitchenHero'
import { kitchenRanges } from '../../data/kitchenRanges'
import { publicSearchProducts } from '../../data/productCatalog'
import { productThumbnail } from '../../utils/productThumbnail'
import { productSrcSet } from '../../utils/imageVariants'
import LocalizedLink from '../LocalizedLink'
import StudioImage from '../StudioImage'
import '../../styles/kitchens.css'

// Each first row is an arrangement of four real modules. Use the cabinet at
// the end of the row for the close-up of its door and worktop, too.
const finishes = {
  'black-stainless-steel': {
    description: ['Black steel and granite', 'Aço preto e granito'],
    opening: [
      '6-burner-black-stainless-steel-gas-barbecue',
      'black-stainless-steel-single-fridge-cabinet-with-granite-top',
      'black-stainless-steel-sink-cabinet-with-granite-top',
      'black-stainless-steel-double-door-cabinet-with-granite-top',
    ],
  },
  'carbon-line-teak': {
    description: ['Black teak and ceramic', 'Teca preta e cerâmica'],
    opening: [
      'teak-carbon-line-6-burner-black-stainless-steel-bbq-cabinet-with-ceramic-top',
      'teak-carbon-line-black-single-fridge-cabinet-with-ceramic-top',
      'teak-carbon-line-modular-outdoor-kitchen-sink-cabinet-with-ceramic-top',
      'teak-carbon-line-modular-outdoor-kitchen-double-door-and-drawer-cabinet-with-ceramic-top',
    ],
  },
  teak: {
    description: ['Natural reclaimed teak', 'Teca natural recuperada'],
    opening: [
      'teak-modular-outdoor-kitchen-barbecue-unit-with-6-burner-barbecue',
      'teak-modular-outdoor-kitchen-single-fridge-cabinet-with-ceramic-top',
      'teak-modular-outdoor-kitchen-sink-cabinet-with-ceramic-top',
      'teak-modular-outdoor-kitchen-double-door-cabinet-with-ceramic-top',
    ],
  },
}

const ranges = kitchenRanges.map(({ key, label }) => {
  const { description, opening } = finishes[key]
  const cabinet = publicSearchProducts.find(product => product.id === opening.at(-1))
  return { key, label, description, photo: kitchenCollectionPhotos[key], sample: productThumbnail(cabinet) }
})

// Start with a teak installation when no finish is chosen. Explicit sorts
// take priority, and filtering must never bring a missing piece back.
export function featuredModules(products, range) {
  const { opening } = finishes[range || 'teak']
  const first = opening.map(id => products.find(product => product.id === id)).filter(Boolean)
  return first.concat(products.filter(product => !first.includes(product)))
}

// The range is already identified on the card. Leave the full name on its
// accessible link, in the viewer, in saved selections and on the detail page.
export function moduleTitle(title, pt) {
  const label = pt
    ? title.replace(/^(?:Teak Carbon Line|Cozinha de exterior modular em teca): /, '')
      .replace(/,? para cozinha de exterior(?: modular)?(?= (?:e|com) tampo |$)/, '')
      .replace(/ (?:e|com) tampo em (?:cerâmica|granito)$/, '')
      .replace(/^(?:[Aa]rmário(?: modular)?|[Mm]ódulo) com /, '')
    : title.replace(/^(?:Teak Carbon Line |Teak |Black Stainless Steel )/, '')
      .replace(/^(?:Modular )?Outdoor Kitchen /, '')
      .replace(/ with (?:Ceramic|Granite) Top$/, '')
      .replace(/^Barbecue Unit with /, '')
      .replace('Black Stainless Steel Gas Barbecue', 'Gas Barbecue')
      .replace('BBQ Cabinet', 'Barbecue')
      .replace(/(Sink|Fridge) Cabinet$/, '$1')
  return label.charAt(0).toUpperCase() + label.slice(1)
}

// On the combined page every range already has its cards in the grid.
// Fetch their first rows once, at the actual four-column size, so a change
// of finish can reuse them immediately without competing with the lead photo.
export const kitchenCards = {
  title: moduleTitle,
  opening: new Set(Object.values(finishes).flatMap(finish => finish.opening)),
  sizes: '(max-width: 760px) calc(45vw - 6px), (max-width: 1920px) 21.3vw, 410px',
}

function moveTo(target, section = target) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  target.focus({ preventScroll: true })
  section.scrollIntoView?.({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
}

export default function KitchenRanges({ range, addressWith, pt, children }) {
  const { state, key } = useLocation()
  const navigation = useNavigationType()
  const picker = useRef(null)
  const modules = useRef(null)
  const selected = ranges.find(item => item.key === range)
  // The other two kitchens are photographs nobody sees yet. They come once the page has what it shows, or as soon as
  // someone reaches for the ranges, so that a change of range still fades from one to the other.
  const [others, setOthers] = useState(false)
  useEffect(() => {
    if (others || navigator.connection?.saveData) return undefined
    let wait
    const later = () => { wait = setTimeout(() => setOthers(true), 2500) }
    if (document.readyState === 'complete') later()
    else window.addEventListener('load', later, { once: true })
    return () => { clearTimeout(wait); window.removeEventListener('load', later) }
  }, [others])
  const reach = () => setOthers(true)

  // Only a deliberate change of range moves the viewport. A direct link
  // shows its full kitchen, and Back restores the visitor's last position.
  useLayoutEffect(() => {
    if (state?.showKitchenModules && navigation !== 'POP') moveTo(modules.current)
  }, [key, state, navigation])

  return <div className="kitchen-overview" data-no-translate>
    <div className="kitchen-intro">
      <div className="kitchen-scene">
        {ranges.map(({ key, label, photo }) => {
          const current = key === (range || 'teak')
          return (current || others) && <img key={key} {...photo} sizes="(max-width: 760px) 90vw, (max-width: 1920px) 60vw, 1160px"
            fetchPriority={current ? 'high' : 'low'} decoding="async" aria-hidden={!current}
            alt={current ? (pt ? 'Cozinha de exterior ' : 'Outdoor kitchen in ') + label : ''} />
        })}
      </div>
      <nav className="kitchen-ranges" ref={picker} aria-label={pt ? 'Gamas de cozinhas' : 'Kitchen ranges'}
        onPointerEnter={reach} onTouchStart={reach} onFocus={reach}>
        {ranges.map(({ key, label, description, sample }) => (
          <LocalizedLink key={key} to={addressWith({ collection: key })} state={{ keepPlace: true, showKitchenModules: true }}
            aria-current={key === range ? 'page' : undefined}>
            <div className="kitchen-sample" data-range={key}>
              <StudioImage src={sample} srcSet={productSrcSet(sample)} sizes="(max-width: 760px) 280px, 42vw" alt="" />
            </div>
            <div><span>{label}</span><small>{description[pt ? 1 : 0]}</small></div>
          </LocalizedLink>
        ))}
      </nav>
    </div>
    <div className="kitchen-module-bar">
      <h2 tabIndex={-1} ref={modules}>{pt ? 'Explorar módulos' : 'Explore modules'}</h2>
      {selected && <div className="kitchen-selection">
        <button type="button" onClick={() => moveTo(picker.current.querySelector('[aria-current]'), picker.current)}
          aria-label={(pt ? 'Mudar de gama, ' : 'Change range, ') + selected.label}>
          {selected.label}<span aria-hidden="true">↑</span>
        </button>
        <LocalizedLink className="kitchen-all" to={addressWith({ collection: null })} state={{ keepPlace: true, showKitchenModules: true }}>
          {pt ? 'Ver todas as gamas' : 'All ranges'}
        </LocalizedLink>
      </div>}
      {children}
    </div>
  </div>
}
