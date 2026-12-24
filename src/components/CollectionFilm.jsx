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

// A film weighs about 5 MB, so a phone and a visitor saving data get the picture and start it themselves.
const startsAlone = () => !navigator.connection?.saveData && !window.matchMedia?.('(max-width: 760px)')?.matches

// A silent film that repeats behind the collection heading. It never stops by itself, so it has a button.
export function LoopingFilm({ file, poster, pt }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [auto] = useState(startsAlone)
  const toggle = () => {
    const player = ref.current
    if (player.paused) player.play().catch(() => {}) // Browser policy may refuse.
    else player.pause()
  }
  return <>
    <video ref={ref} autoPlay={auto} loop muted playsInline preload={auto ? 'metadata' : 'none'} poster={poster} aria-hidden="true"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
      <source src={`/videos/${file}.mp4`} type="video/mp4" />
    </video>
    <button type="button" className="film-toggle" onClick={toggle}
      aria-label={playing ? (pt ? 'Pausar vídeo' : 'Pause video') : (pt ? 'Reproduzir vídeo' : 'Play video')}>
      <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d={playing ? 'M5.5 3.5v9m5-9v9' : 'm6 3.5 6 4.5-6 4.5z'} />
      </svg>
    </button>
  </>
}

export default function CollectionFilm({ pt }) {
  const caption = pt ? 'Filme da coleção' : 'Collection film'
  return <figure className="collection-film" data-no-translate>
    <FilmPlayer file="oxford-collection-hero-20261105" label={'Oxford · ' + caption}/>
    <figcaption>
      <LocalizedLink to="/product/oxford-modular-sofa">Oxford <span aria-hidden="true">→</span></LocalizedLink>
      <span>{caption} · 10 s</span>
    </figcaption>
  </figure>
}
