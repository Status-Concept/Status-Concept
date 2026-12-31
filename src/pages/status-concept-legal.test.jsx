import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Legal from './status-concept-legal'
import { SITE_FEATURES } from '../config/sitePhase'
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
  const files = readdirSync('src', { recursive: true }).filter(file => /\.jsx?$/.test(file) && !/\.test\.|sitePhase/.test(file))
  const keys = new Set(files.flatMap(file => [...readFileSync(join('src', file), 'utf8')
    .matchAll(/(?:KEY|storageKey) = ['"]([\w-]+)['"]/g)].map(match => match[1])))
  expect(keys.size).toBeGreaterThanOrEqual(6)
  // The page only names the access screen while the site is behind it.
  if (!SITE_FEATURES.developmentGate) keys.delete('statvs-development-access')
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

it.each(['en', 'pt'])('names the centre that settles consumer disputes (%s)', lang => {
  const page = open('terms', lang)
  expect(page.textContent).toContain('Centro de Arbitragem de Conflitos de Consumo do Algarve')
  expect(page.querySelector('a[href="https://www.consumoalgarve.pt"]')).not.toBeNull()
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
  cleanup()
  Object.assign(COMPANY, { registeredAddress: 'Test Street 1', register: 'Test Office 2', shareCapital: 'Test Capital 3' })
  for (const [lang, facts] of [['en', ['Test Company', '000000000', 'Test Street 1', 'Test Office 2', 'Share capital: Test Capital 3']], ['pt', ['Test Company', '000000000', 'Test Street 1', 'Test Office 2', 'Capital social: Test Capital 3']]]) {
    for (const doc of ['privacy', 'terms']) {
      const { textContent } = open(doc, lang)
      for (const fact of facts) expect(textContent.split(fact), `${doc} ${lang} ${fact}`).toHaveLength(2)
      cleanup()
    }
  }
})

it('says that a link opens a new tab, and keeps the postal codes whole', () => {
  for (const lang of ['en', 'pt']) for (const doc of ['privacy', 'cookies', 'terms']) {
    const page = open(doc, lang)
    for (const link of page.querySelectorAll('a[target="_blank"]')) expect(link.textContent, link.href).toMatch(/new tab|noutro separador/)
    const whole = [...page.querySelectorAll('span')].filter(span => span.style.whiteSpace === 'nowrap').map(span => span.textContent)
    expect(whole, `${doc} ${lang}`).toEqual(page.textContent.match(/\d{4}-\d{3}(?!\d)/g) || [])
    cleanup()
  }
})

it('calls the choices on the Materials page by one name', () => {
  for (const lang of ['en', 'pt']) {
    const { textContent } = open('cookies', lang)
    expect(textContent).not.toMatch(/bespoke|medida/)
    expect(textContent.match(/choices on the Materials page|escolhas na página Materiais/g)).toHaveLength(2)
    cleanup()
  }
})

it('links the official complaints book from the terms, in both languages', () => {
  for (const lang of ['en', 'pt']) {
    expect(open('terms', lang).querySelector('a[href="https://www.livroreclamacoes.pt"]')).not.toBeNull()
    cleanup()
  }
})
