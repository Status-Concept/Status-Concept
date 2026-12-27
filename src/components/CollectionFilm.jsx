import { useEffect, useRef, useState } from 'react'
import LocalizedLink from './LocalizedLink'
import OxfordPlayer from './OxfordPlayer'

// Phones and visitors saving data get the poster and can start the film themselves.
const startsAlone = () => !navigator.connection?.saveData && !window.matchMedia?.('(max-width: 760px)')?.matches

export function FilmPlayer({ file, label, studio, pt, playOnOpen = false }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)
  const poster = '/videos/' + file + '-poster.webp'
  useEffect(() => {
    const player = ref.current
    if (!player || !window.IntersectionObserver) return
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let started = false
    let resume = false
    const played = () => { started = true; resume = false }
    const pause = () => { if (!player.paused) player.pause() }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        // Only resume a loop that we paused ourselves, never a visitor's pause.
        resume = player.loop && !player.paused
        pause()
      } else if (entry.intersectionRatio >= 0.55 && !motion?.matches && (resume || (!started && startsAlone()))) {
        played()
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
  const video = (
    <video ref={ref} controls={!studio} loop={Boolean(studio)} muted playsInline preload="none" autoPlay={playOnOpen}
      loading={studio ? 'lazy' : undefined} width={studio ? 3000 : undefined} height={studio ? 1080 : undefined}
      poster={poster} aria-label={label}
      onError={() => setFailed(true)}>
      <source src={'/videos/' + file + '.mp4'} type="video/mp4" onError={() => setFailed(true)} />
    </video>
  )
  if (!studio) return video
  return <OxfordPlayer videoRef={ref} pt={pt}>{video}</OxfordPlayer>
}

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

export default function CollectionFilm({ pt, children, playOnOpen }) {
  const caption = pt ? 'Filme da coleção' : 'Collection film'
  const description = (
    <figcaption>
      {children}
      <LocalizedLink className="home-text-link fs" to="/product/oxford-modular-sofa">
        {pt ? 'Ver o sofá modular Oxford' : 'View the Oxford modular sofa'}
      </LocalizedLink>
    </figcaption>
  )
  return <figure className="collection-film" data-no-translate>
    {children && description}
    <FilmPlayer file={children ? 'oxford-studio-wide' : 'oxford-collection-hero-20261105'} label={'Oxford · ' + caption}
      pt={pt} studio={Boolean(children)} playOnOpen={playOnOpen} />
    {!children && description}
  </figure>
}
