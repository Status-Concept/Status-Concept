import { useEffect, useRef, useState } from 'react'

// The studio backdrop is encoded in the film. Only the seek bar needs updating.
function followFilm(video, seek) {
  function sync() {
    if (video.seeking || !Number.isFinite(video.duration) || !video.duration) return
    const percent = Math.round(100 * video.currentTime / video.duration)
    seek.disabled = false
    seek.value = percent
    seek.style.setProperty('--played', percent + '%')
  }
  seek.disabled = true
  sync()
  const events = ['loadedmetadata', 'timeupdate', 'seeked', 'ended']
  for (const event of events) video.addEventListener(event, sync)
  return () => {
    for (const event of events) video.removeEventListener(event, sync)
  }
}

export default function OxfordPlayer({ videoRef, pt, children }) {
  const box = useRef(null)
  const seek = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [full, setFull] = useState(false)
  const [canExpand, setCanExpand] = useState(false)
  const [idle, setIdle] = useState(true)
  const timeout = useRef()

  function reveal() {
    setIdle(false)
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setIdle(true), 1800)
  }

  useEffect(() => {
    const video = videoRef.current
    const stop = followFilm(video, seek.current)
    const sync = () => setPlaying(!video.paused && !video.ended)
    const resize = () => setFull(document.fullscreenElement === box.current)
    setCanExpand(Boolean(document.fullscreenEnabled || video.webkitEnterFullscreen))
    video.addEventListener('play', sync)
    video.addEventListener('pause', sync)
    video.addEventListener('ended', sync)
    document.addEventListener('fullscreenchange', resize)
    return () => {
      clearTimeout(timeout.current)
      stop()
      video.removeEventListener('play', sync)
      video.removeEventListener('pause', sync)
      video.removeEventListener('ended', sync)
      document.removeEventListener('fullscreenchange', resize)
    }
  }, [videoRef])

  function toggle() {
    const video = videoRef.current
    if (video.paused || video.ended) video.play().catch(() => setPlaying(!video.paused))
    else video.pause()
  }

  async function expand() {
    try {
      if (full) await document.exitFullscreen()
      else if (document.fullscreenEnabled) await box.current.requestFullscreen()
      else videoRef.current.webkitEnterFullscreen()
    } catch {
      // The browser may restrict fullscreen to a native video player.
      setCanExpand(false)
    }
  }

  const playLabel = pt ? 'Reproduzir vídeo Oxford' : 'Play Oxford video'
  const pauseLabel = pt ? 'Pausar vídeo Oxford' : 'Pause Oxford video'
  const expandLabel = pt ? 'Ecrã inteiro' : 'Full screen'
  const exitLabel = pt ? 'Sair do ecrã inteiro' : 'Exit full screen'
  return <div ref={box} className="oxford-player" data-playing={playing} data-idle={idle}
    onPointerMove={reveal} onPointerDown={reveal}>
    <div className="oxford-picture">{children}</div>
    <button className="oxford-toggle" type="button" aria-label={playing ? pauseLabel : playLabel} onClick={toggle}>
      <span className="film-toggle">
        <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d={playing ? 'M5.5 3.5v9m5-9v9' : 'm6 3.5 6 4.5-6 4.5z'} />
        </svg>
      </span>
    </button>
    <div className="oxford-tools">
      <input ref={seek} type="range" min="0" max="100" defaultValue="0"
        aria-label={pt ? 'Posição no vídeo Oxford' : 'Oxford video position'}
        onChange={event => {
          const video = videoRef.current
          const percent = event.currentTarget.valueAsNumber
          event.currentTarget.style.setProperty('--played', percent + '%')
          video.currentTime = video.duration * percent / 100
        }} />
      {canExpand && <button className="film-toggle" type="button" onClick={expand} aria-label={full ? exitLabel : expandLabel}>
        <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d={full ? 'M7 2v5H2m11-5v5h5M7 18v-5H2m11 5v-5h5' : 'M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5'} />
        </svg>
      </button>}
    </div>
  </div>
}
