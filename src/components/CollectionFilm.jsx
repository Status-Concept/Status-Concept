import { useEffect, useRef, useState } from 'react'
import LocalizedLink from './LocalizedLink'
import OxfordPlayer from './OxfordPlayer'

// Phones and visitors saving data get the poster and can start the film themselves.
const startsAlone = () => !navigator.connection?.saveData && !window.matchMedia?.('(max-width: 760px)')?.matches

function FilmPlayer({ file, label, pt }) {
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
        resume = !player.paused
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
    <video ref={ref} loop muted playsInline preload="none"
      loading="lazy" width="3000" height="1080"
      poster={poster} aria-label={label}
      onError={() => setFailed(true)}>
      <source src={'/videos/' + file + '.mp4'} type="video/mp4" onError={() => setFailed(true)} />
    </video>
  )
  return <OxfordPlayer videoRef={ref} pt={pt}>{video}</OxfordPlayer>
}

// Stops and starts a silent film.
export function FilmToggle({ video, playing, pt }) {
  const toggle = () => {
    if (video.current.paused) video.current.play().catch(() => {}) // Browser policy may refuse.
    else video.current.pause()
  }
  return <button type="button" className="film-toggle" onClick={toggle} data-no-translate
    aria-label={playing ? (pt ? 'Pausar vídeo' : 'Pause video') : (pt ? 'Reproduzir vídeo' : 'Play video')}>
    <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d={playing ? 'M5.5 3.5v9m5-9v9' : 'm6 3.5 6 4.5-6 4.5z'} />
    </svg>
  </button>
}

// A silent film that repeats behind the collection heading. It never stops by itself, so it has a button.
export function LoopingFilm({ file, poster, pt }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [auto] = useState(startsAlone)
  return <>
    <video ref={ref} autoPlay={auto} loop muted playsInline preload={auto ? 'metadata' : 'none'} poster={poster} aria-hidden="true"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
      <source src={`/videos/${file}.mp4`} type="video/mp4" />
    </video>
    <FilmToggle video={ref} playing={playing} pt={pt} />
  </>
}

export default function CollectionFilm({ pt, children }) {
  const caption = pt ? 'Filme da coleção' : 'Collection film'
  return <figure className="collection-film" data-no-translate>
    <figcaption>
      {children}
      <LocalizedLink className="home-text-link fs" to="/product/oxford-modular-sofa">
        {pt ? 'Ver o sofá modular Oxford' : 'View the Oxford modular sofa'}
      </LocalizedLink>
    </figcaption>
    <FilmPlayer file="oxford-studio-wide" label={'Oxford · ' + caption} pt={pt} />
  </figure>
}
