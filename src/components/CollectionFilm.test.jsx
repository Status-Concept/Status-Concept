import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../App'
import { LoopingFilm } from './CollectionFilm'

// jsdom plays nothing: keep the state and send the events a browser would.
const prototype = HTMLMediaElement.prototype
let paused
beforeEach(() => {
  paused = true
  vi.spyOn(prototype, 'paused', 'get').mockImplementation(() => paused)
  vi.spyOn(prototype, 'play').mockImplementation(function () { paused = false; fireEvent.play(this); return Promise.resolve() })
  vi.spyOn(prototype, 'pause').mockImplementation(function () { paused = true; fireEvent.pause(this) })
})
afterEach(() => { cleanup(); vi.restoreAllMocks() })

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
  vi.unstubAllGlobals()
})

it('gives the collection page its button over the film', async () => {
  render(<MemoryRouter initialEntries={['/en/products?cat=lounge&collection=luanda']}><App /></MemoryRouter>)
  const button = await screen.findByRole('button', { name: 'Play video' }, { timeout: 15000 })
  expect(button.parentElement.querySelector('video[loop]')).toBeTruthy()
})
