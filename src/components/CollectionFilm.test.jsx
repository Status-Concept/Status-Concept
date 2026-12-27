import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../App'
import CollectionFilm, { FilmPlayer, LoopingFilm } from './CollectionFilm'

// jsdom plays nothing: keep the state and send the events a browser would.
const prototype = HTMLMediaElement.prototype
let paused
beforeEach(() => {
  paused = true
  vi.spyOn(prototype, 'paused', 'get').mockImplementation(() => paused)
  vi.spyOn(prototype, 'play').mockImplementation(function () { paused = false; fireEvent.play(this); return Promise.resolve() })
  vi.spyOn(prototype, 'pause').mockImplementation(function () { paused = true; fireEvent.pause(this) })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

it.each([[false, 'Pause video', 'Play video'], [true, 'Pausar vídeo', 'Reproduzir vídeo']])('pauses and resumes the looping film (Portuguese: %s)', (pt, pause, play) => {
  const { container } = render(<LoopingFilm file="film" poster="/film.jpg" pt={pt} />)
  // Nothing says "pause" until the browser really starts it.
  expect(screen.getByRole('button').getAttribute('aria-label')).toBe(play)
  container.querySelector('video').play()
  fireEvent.click(screen.getByRole('button', { name: pause }))
  expect(paused).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: play }))
  expect(paused).toBe(false)
  expect(screen.getByRole('button', { name: pause })).toBeTruthy()
})

it.each([
  ['a computer', false, false, true], ['a phone', true, false, false], ['a visitor saving data', false, true, false],
])('starts by itself or waits for the button on %s', (_, phone, saveData, auto) => {
  vi.stubGlobal('matchMedia', () => ({ matches: phone }))
  vi.stubGlobal('navigator', Object.create(navigator, { connection: { value: { saveData } } }))
  const film = render(<LoopingFilm file="film" poster="/film.jpg" />).container.querySelector('video')
  expect([film.autoplay, film.getAttribute('preload'), film.getAttribute('poster')]).toEqual([auto, auto ? 'metadata' : 'none', '/film.jpg'])
})

it.each([
  ['a computer', false, false, 1], ['a phone', true, false, 0], ['a visitor saving data', false, true, 0],
])('plays the film of a page alone, or leaves it to its button, on %s', (_, phone, saveData, plays) => {
  let seen
  vi.stubGlobal('matchMedia', query => ({ matches: phone && query.includes('max-width') }))
  vi.stubGlobal('navigator', Object.create(navigator, { connection: { value: { saveData } } }))
  vi.stubGlobal('IntersectionObserver', class { constructor(callback) { seen = callback } observe() {} disconnect() {} })
  const film = render(<FilmPlayer file="film" label="Film" />).container.querySelector('video')
  seen([{ isIntersecting: true, intersectionRatio: 1 }])
  expect(prototype.play).toHaveBeenCalledTimes(plays)
  expect([film.controls, film.getAttribute('preload')]).toEqual([true, 'none'])
})

function homepageFilm(pt = false) {
  const view = render(<MemoryRouter><CollectionFilm pt={pt}><h2>Oxford</h2></CollectionFilm></MemoryRouter>)
  const film = view.container.querySelector('video')
  return { ...view, film, figure: film.closest('figure') }
}

it('loops the homepage film and resumes after scrolling only if it was playing', () => {
  let seen
  vi.stubGlobal('IntersectionObserver', class { constructor(callback) { seen = callback } observe() {} disconnect() {} })
  const { film } = homepageFilm()
  const show = visible => act(() => seen([{ isIntersecting: visible, intersectionRatio: Number(visible) }]))
  expect(film.loop).toBe(true)
  expect(screen.getByRole('slider', { name: 'Oxford video position' })).toBeTruthy()
  show(true)
  expect(film.paused).toBe(false)
  show(false)
  expect(film.paused).toBe(true)
  show(true)
  expect(film.paused).toBe(false)
  fireEvent.click(screen.getByRole('button', { name: 'Pause Oxford video' }))
  show(false)
  show(true)
  expect(film.paused).toBe(true)
})

it('keeps the same Oxford control through play, pause, end and replay', () => {
  const { film } = homepageFilm(true)
  const button = screen.getByRole('button', { name: 'Reproduzir vídeo Oxford' })
  button.focus()
  fireEvent.click(button)
  expect(screen.getByRole('button', { name: 'Pausar vídeo Oxford' })).toBe(button)
  expect(film.controls).toBe(false)
  fireEvent.click(button)
  expect(film.paused).toBe(true)
  fireEvent.click(button)
  paused = true
  fireEvent.ended(film)
  expect(screen.getByRole('button', { name: 'Reproduzir vídeo Oxford' })).toBe(button)
  expect(document.activeElement).toBe(button)
  fireEvent.click(button)
  expect(film.paused).toBe(false)
  expect(prototype.play).toHaveBeenCalledTimes(3)
  expect(film.controls).toBe(false)
})

it('matches the Oxford background to the presented frame, including both cuts and the restart', () => {
  let present
  const cancel = vi.fn()
  const proto = HTMLVideoElement.prototype
  const request = Object.getOwnPropertyDescriptor(proto, 'requestVideoFrameCallback')
  const stop = Object.getOwnPropertyDescriptor(proto, 'cancelVideoFrameCallback')
  proto.requestVideoFrameCallback = callback => { present = callback; return 42 }
  proto.cancelVideoFrameCallback = cancel
  try {
    const { figure, unmount } = homepageFilm()
    for (const [time, shot] of [[3.958, 'opening'], [4, 'detail'], [6.958, 'detail'], [7, 'closing'], [0, 'opening']]) {
      present(0, { mediaTime: time })
      expect(figure.dataset.shot).toBe(shot)
    }
    unmount()
    expect(cancel).toHaveBeenCalledWith(42)
  } finally {
    if (request) Object.defineProperty(proto, 'requestVideoFrameCallback', request)
    else delete proto.requestVideoFrameCallback
    if (stop) Object.defineProperty(proto, 'cancelVideoFrameCallback', stop)
    else delete proto.cancelVideoFrameCallback
  }
})

it('seeks both ways while paused and reflects the selected Oxford shot without starting playback', () => {
  const { film, figure } = homepageFilm()
  const seek = screen.getByRole('slider', { name: 'Oxford video position' })
  expect(seek.disabled).toBe(true)
  Object.defineProperty(film, 'duration', { value: 10 })
  fireEvent.loadedMetadata(film)
  expect(seek.disabled).toBe(false)
  for (const [percent, shot] of [[83, 'closing'], [50, 'detail'], [20, 'opening']]) {
    fireEvent.change(seek, { target: { value: String(percent) } })
    expect(film.currentTime).toBeCloseTo(percent / 10)
    fireEvent.seeked(film)
    expect(figure.dataset.shot).toBe(shot)
  }
  expect(prototype.play).not.toHaveBeenCalled()
})

it('holds the previous image and background together until a seek has decoded, and falls back to video if needed', () => {
  vi.stubGlobal('matchMedia', query => ({ matches: query.includes('min-width') }))
  const drawImage = vi.fn()
  const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage })
  const { film, figure } = homepageFilm()
  const canvas = figure.querySelector('canvas')
  expect(canvas.hidden).toBe(true)
  Object.defineProperties(film, {
    readyState: { value: film.HAVE_CURRENT_DATA },
    videoWidth: { value: 1920 },
    videoHeight: { value: 1080 },
    seeking: { value: true, writable: true },
  })
  film.currentTime = 5
  fireEvent.play(film)
  expect(figure.dataset.shot).toBe('opening')
  expect(drawImage).not.toHaveBeenCalled()
  film.seeking = false
  fireEvent.seeked(film)
  expect(drawImage).toHaveBeenCalledWith(film, 0, 0)
  expect([canvas.hidden, canvas.width, canvas.height, figure.dataset.shot]).toEqual([false, 1920, 1080, 'detail'])
  context.mockReturnValue(null)
  film.currentTime = 8
  fireEvent.seeked(film)
  expect(canvas.hidden).toBe(true)
  expect(figure.dataset.shot).toBe('closing')
})

it('leaves the Oxford poster and product link available on a media error', () => {
  const { film, figure } = homepageFilm()
  fireEvent.error(film.querySelector('source'))
  expect(figure.querySelector('img').src).toBe(film.poster)
  expect(screen.queryByRole('button', { name: 'Play Oxford video' })).toBeNull()
  expect(screen.getByRole('link').href).toContain('/product/oxford-modular-sofa')
})

it('keeps native controls on the Inspiration version of the Oxford film', () => {
  const { container } = render(<MemoryRouter><CollectionFilm /></MemoryRouter>)
  expect(container.querySelector('video').controls).toBe(true)
  expect(container.querySelector('video').loop).toBe(false)
  expect(screen.queryByRole('slider')).toBeNull()
})

it('gives the collection page its button over the film', async () => {
  render(<MemoryRouter initialEntries={['/en/products?cat=lounge&collection=luanda']}><App /></MemoryRouter>)
  const button = await screen.findByRole('button', { name: 'Play video' })
  expect(button.parentElement.querySelector('video[loop]')).toBeTruthy()
})
