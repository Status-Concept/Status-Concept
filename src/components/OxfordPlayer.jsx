import { useEffect, useRef, useState } from 'react'

// The cuts in the Oxford film are at frames 96 and 168 (24 fps).
// Change the background and progress with the picture, without rendering React on every frame.
function followFilm(video, studio, seek, canvas) {
  let frame
  let painted = -1
  const wide = window.matchMedia?.('(min-width: 901px)')
  // The browser can composite a native video one refresh ahead of its CSS mask.
  // Paint this same decoded frame with the desktop backdrop. The video underneath
  // stays visible until the first paint, on small screens and in fullscreen.
  const draw = time => {
    if (video.seeking) return
    // The animation-frame fallback can run several times per video frame.
    const index = Math.floor(time * 24)
    if (!wide?.matches || document.fullscreenElement || video.readyState < video.HAVE_CURRENT_DATA) {
      canvas.hidden = true
    } else if (video.requestVideoFrameCallback || index !== painted || canvas.hidden) {
      if (canvas.width !== video.videoWidth) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }
      const context = canvas.getContext('2d', { alpha: false })
      if (context && !context.isContextLost?.()) {
        context.drawImage(video, 0, 0)
        canvas.hidden = false
        painted = index
      } else canvas.hidden = true
    }
    const shot = time < 4 ? 'opening' : time < 7 ? 'detail' : 'closing'
    if (studio.dataset.shot !== shot) studio.dataset.shot = shot
    if (!Number.isFinite(video.duration) || !video.duration) return
    const percent = Math.round(100 * time / video.duration)
    if (seek.valueAsNumber === percent && !seek.disabled) return
    seek.disabled = false
    seek.value = percent
    seek.style.setProperty('--played', percent + '%')
  }
  const present = (_, metadata) => {
    draw(metadata?.mediaTime ?? video.currentTime)
    if (video.requestVideoFrameCallback) frame = video.requestVideoFrameCallback(present)
    else frame = video.paused || video.ended ? undefined : requestAnimationFrame(present)
  }
  const sync = () => {
    draw(video.currentTime)
    if (frame === undefined && !video.paused && !video.ended) frame = requestAnimationFrame(present)
  }
  seek.disabled = true
  present()
  const events = ['loadedmetadata', 'play', 'seeked', 'ended']
  for (const event of events) video.addEventListener(event, sync)
  wide?.addEventListener?.('change', sync)
  document.addEventListener('fullscreenchange', sync)
  return () => {
    if (frame !== undefined) {
      if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frame)
      else cancelAnimationFrame(frame)
    }
    for (const event of events) video.removeEventListener(event, sync)
    wide?.removeEventListener?.('change', sync)
    document.removeEventListener('fullscreenchange', sync)
    delete studio.dataset.shot
  }
}

export default function OxfordPlayer({ videoRef, studioRef, pt, children }) {
  const box = useRef(null)
  const seek = useRef(null)
  const canvas = useRef(null)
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
    const stop = followFilm(video, studioRef.current, seek.current, canvas.current)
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
  }, [videoRef, studioRef])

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
    <div className="oxford-picture">
      {children}
      <canvas ref={canvas} hidden aria-hidden="true" />
    </div>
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
