import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Legal from './status-concept-legal'
import { COMPANY } from '../data/company'

vi.mock('../components/Layout', () => ({ default: ({ children }) => children }))
const company = { ...COMPANY }
afterEach(() => { cleanup(); Object.assign(COMPANY, company) })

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

it.each([
  ['en', ['controller', 'article 6(1)(b)', 'WhatsApp Ireland', 'GitHub', 'Cloudflare', 'an order only for as long as we need to answer you and to meet our legal obligations, and then delete', 'including WhatsApp conversations', 'outside the European Union', '10 years', 'erasure', 'restrict', 'object']],
  ['pt', ['responsáveis pelo tratamento', 'alínea b)', 'WhatsApp Ireland', 'GitHub', 'Cloudflare', 'encomenda apenas durante o tempo necessário para lhe responder e para cumprir as nossas obrigações legais e depois apagamo-los', 'incluindo as conversas por WhatsApp', 'fora da União Europeia', '10 anos', 'apagamento', 'limitação', 'opor-se']],
])('tells visitors who uses their data, why, for how long and what they can ask (%s)', (lang, facts) => {
  const page = open('privacy', lang)
  for (const fact of facts) expect(page.textContent).toContain(fact)
  expect(page.querySelector('a[href^="https://www.cnpd.pt/"]')).not.toBeNull()
  expect(page.querySelector(`a[href="/${lang}/cookies/"]`)).not.toBeNull()
})

it('shows the company details once they are known, and never a gap before that', () => {
  Object.assign(COMPANY, { legalName: '', taxNumber: '', registeredAddress: '', register: '' })
  expect(open('privacy', 'en').textContent).not.toMatch(/Company details|undefined|null/)
  cleanup()
  Object.assign(COMPANY, { legalName: 'Test Company', taxNumber: '000000000' })
  for (const doc of ['privacy', 'terms']) {
    expect(open(doc, 'pt').textContent).toContain('Dados da empresaTest Company · NIF: 000000000')
    cleanup()
  }
  expect(open('cookies', 'pt').textContent).not.toContain('Test Company')
})

it('links the official complaints book from the terms, in both languages', () => {
  for (const lang of ['en', 'pt']) {
    expect(open('terms', lang).querySelector('a[href="https://www.livroreclamacoes.pt"]')).not.toBeNull()
    cleanup()
  }
})
