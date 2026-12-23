import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/** A row of links that scrolls sideways on phones and keeps the open one in sight. */
export default function CategoryRail(props) {
  const rail = useRef(null)
  const { pathname, search } = useLocation()
  useLayoutEffect(() => {
    const nav = rail.current
    const active = nav.querySelector('[aria-current="page"]')
    if (!active || nav.scrollWidth <= nav.clientWidth) return
    const item = active.getBoundingClientRect()
    const bounds = nav.getBoundingClientRect()
    if (item.left < bounds.left || item.right > bounds.right) {
      nav.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2
    }
  }, [pathname, search])
  return <nav ref={rail} {...props} />
}
