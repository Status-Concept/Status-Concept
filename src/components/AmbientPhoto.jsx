import { useEffect, useRef, useState } from 'react'
import PictureLabel from './PictureLabel'
import { productSrcSet } from '../utils/imageVariants'

// The product in a setting, shown over the white card photo while the pointer is on the card.
// The picture is only requested on the first hover or focus, so the grid loads no extra images.
export default function AmbientPhoto({ src, sizes, pt }) {
  const ref = useRef(null)
  const [armed, setArmed] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const card = ref.current?.closest('article')
    if (!card || armed) return undefined
    const arm = () => setArmed(true)
    card.addEventListener('pointerenter', arm)
    card.addEventListener('focusin', arm)
    return () => {
      card.removeEventListener('pointerenter', arm)
      card.removeEventListener('focusin', arm)
    }
  }, [armed])

  return (
    <span ref={ref} className="rd-product-ambient" data-ready={ready ? '' : undefined} aria-hidden="true">
      {armed && <img src={src} srcSet={productSrcSet(src)} sizes={sizes} alt="" decoding="async" onLoad={() => setReady(true)} />}
      {armed && <PictureLabel image={src} pt={pt} className="ambient-label fs" />}
    </span>
  )
}
