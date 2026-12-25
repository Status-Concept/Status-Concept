import { afterEach, describe, it, expect } from 'vitest'
import { getLangFromPath, rememberedAddress, rememberLanguage, stripLangFromPath, withLang } from './language'

afterEach(() => localStorage.clear())

describe('getLangFromPath', () => {
  it('reads an explicit pt prefix', () => {
    expect(getLangFromPath('/pt/products/')).toBe('pt')
  })
  it('defaults to en for an unprefixed path', () => {
    expect(getLangFromPath('/products')).toBe('en')
  })
  it('defaults to en for the root', () => {
    expect(getLangFromPath('/')).toBe('en')
  })
  it('reads an explicit en prefix', () => {
    expect(getLangFromPath('/en/contact/')).toBe('en')
  })
})

describe('stripLangFromPath', () => {
  it('removes a pt prefix', () => {
    expect(stripLangFromPath('/pt/products/')).toBe('/products')
  })
  it('reduces a bare lang prefix to root', () => {
    expect(stripLangFromPath('/en/')).toBe('/')
  })
  it('leaves an unprefixed path untouched', () => {
    expect(stripLangFromPath('/products')).toBe('/products')
  })
})

describe('withLang', () => {
  it('prefixes a path and preserves the query string', () => {
    expect(withLang('/contact?enquiry=1', 'pt')).toBe('/pt/contact/?enquiry=1')
  })
  it('gives each category its own address and keeps the other filters', () => {
    expect(withLang('/products?cat=shade', 'pt')).toBe('/pt/products/shade/')
    expect(withLang('/en/products/?cat=sunlounger&type=bed', 'en')).toBe('/en/products/sun-loungers/?type=bed')
    expect(withLang('/en/products/lounge/?type=sofa', 'pt')).toBe('/pt/products/lounge/?type=sofa')
  })
  it('keeps the category of a search, and unknown ones, in the query', () => {
    expect(withLang('/products?q=sofa&cat=lounge', 'en')).toBe('/en/products/?q=sofa&cat=lounge')
    expect(withLang('/products?cat=statues', 'en')).toBe('/en/products/?cat=statues')
  })
  it('maps the root to a bare lang prefix', () => {
    expect(withLang('/', 'en')).toBe('/en/')
  })
  it('re-prefixes an already-prefixed path', () => {
    expect(withLang('/en/products/', 'pt')).toBe('/pt/products/')
  })
  it('falls back to en for an unknown lang', () => {
    expect(withLang('/products', 'de')).toBe('/en/products/')
  })
  it('uses each language\'s own privacy policy address', () => {
    expect(withLang('/privacidade', 'en')).toBe('/en/privacy/')
    expect(withLang('/privacy', 'pt')).toBe('/pt/privacidade/')
    expect(withLang('/pt/privacidade/', 'en')).toBe('/en/privacy/')
  })
})

it('ends every address in a slash, before the query and the hash', () => {
  expect(withLang('/about', 'pt')).toBe('/pt/about/')
  expect(withLang('/', 'en')).toBe('/en/')
  expect(withLang('/en/faq/', 'pt')).toBe('/pt/faq/')
  expect(withLang('/products?cat=lounge&type=sofa', 'en')).toBe('/en/products/lounge/?type=sofa')
  expect(withLang('/contact?showroom=almancil#visit', 'en')).toBe('/en/contact/?showroom=almancil#visit')
  expect(withLang('/about#team', 'en')).toBe('/en/about/#team')
})

it('opens an address without a language in the one that was chosen, and leaves every other as it is', () => {
  const at = address => rememberedAddress(new URL(address, 'https://statusconcept.site'))
  expect(at('/contact')).toBeNull()
  rememberLanguage('pt')
  expect(at('/')).toBe('/pt/')
  expect(at('/products?cat=lounge&sort=name#top')).toBe('/pt/products/lounge/?sort=name#top')
  expect(at('/contact')).toBe('/pt/contact/')
  expect(at('/contact/')).toBe('/pt/contact/')
  for (const named of ['/en/', '/en/contact/', '/pt/contact/']) expect(at(named)).toBeNull()
  rememberLanguage('en')
  expect(at('/contact')).toBeNull()
})
