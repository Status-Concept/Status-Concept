import { useEffect, useRef, useState } from 'react'
import LocalizedLink from './LocalizedLink'

export function FilmPlayer({ file, label }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)
  const poster = '/videos/' + file + '-poster.jpg'
  useEffect(() => {
    const player = ref.current
    if (!player || !window.IntersectionObserver) return
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let started = false
    const played = () => { started = true }
    const pause = () => { if (!player.paused) player.pause() }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause()
      else if (entry.intersectionRatio >= 0.55 && !started && !motion?.matches && !navigator.connection?.saveData) {
        started = true
        player.play().catch(() => {}) // Browser policy may require a tap.
      }
    }, { threshold: [0, 0.55] })
    player.addEventListener('play', played)
    motion?.addEventListener?.('change', pause)
    observer.observe(player)
    return () => {
      observer.disconnect()
      player.removeEventListener('play', played)
      motion?.removeEventListener?.('change', pause)
    }
  }, [file, failed])
  if (failed) return <img src={poster} alt={label} />
  return <video ref={ref} controls muted playsInline preload="none" poster={poster} aria-label={label} onError={() => setFailed(true)}>
    <source src={'/videos/' + file + '.mp4'} type="video/mp4" onError={() => setFailed(true)} />
  </video>
}

export default function CollectionFilm({ berlin = false, pt }) {
  const file = berlin ? 'berlin-villa-preview' : 'oxford-collection-hero-20261105'
  const title = berlin ? 'Berlin · Lead Chiné' : 'Oxford'
  const caption = berlin ? (pt ? 'Visualização do terraço' : 'Terrace visualisation') : (pt ? 'Filme da coleção' : 'Collection film')
  return <figure className="collection-film" data-no-translate>
    <FilmPlayer file={file} label={title + ' · ' + caption}/>
    <figcaption>
      <LocalizedLink to={berlin ? '/product/berlin' : '/product/oxford-modular-sofa'}>{title} ↗</LocalizedLink>
      <span>{caption} · 10 s</span>
    </figcaption>
  </figure>
}
