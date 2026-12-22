import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Legal from './status-concept-legal'

vi.mock('../components/Layout', () => ({ default: ({ children }) => children }))
afterEach(cleanup)

const open = (doc, lang) => render(<MemoryRouter initialEntries={[`/${lang}/${doc}`]}><Legal doc={doc} /></MemoryRouter>).container

it.each(['privacy', 'cookies'])('gives the %s page the same sections in both languages', doc => {
  const sections = lang => open(doc, lang).querySelectorAll('h2').length
  expect(sections('en')).toBeGreaterThan(0)
  const english = sections('en')
  cleanup()
  expect(sections('pt')).toBe(english)
})

it('lists everything that the site keeps in the browser', () => {
  const files = readdirSync('src', { recursive: true }).filter(file => /\.jsx?$/.test(file) && !/\.test\./.test(file))
  const keys = new Set(files.flatMap(file => [...readFileSync(join('src', file), 'utf8')
    .matchAll(/(?:KEY|storageKey) = ['"]([\w-]+)['"]/g)].map(match => match[1])))
  expect(keys.size).toBeGreaterThanOrEqual(6)
  for (const lang of ['en', 'pt']) {
    const text = open('cookies', lang).textContent
    for (const key of keys) expect(text, `${lang} · ${key}`).toContain(key)
    cleanup()
  }
})
