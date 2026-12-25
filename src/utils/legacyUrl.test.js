import { describe, expect, it } from 'vitest'
import { legacyUrlTarget } from './legacyUrl'

describe('legacy hash links', () => {
  it('preserves filters, selected offers and enquiry details', () => {
    for (const route of ['/en/products?cat=lounge&collection=berlin', '/en/sales?offer=bella', '/pt/contact?product=Berlin%20Sofa']) {
      expect(legacyUrlTarget(`https://statusconcept.site/#${route}`)).toBe(route)
    }
  })
  it('preserves tracking and anchors, prioritizing route query values', () => {
    expect(legacyUrlTarget('https://statusconcept.site/?utm_source=email&offer=old#/en/sales?offer=new#catalogue'))
      .toBe('/en/sales?offer=new&utm_source=email#catalogue')
  })
  it('leaves clean URLs and normal anchors alone and rejects external targets', () => {
    for (const suffix of ['/en/sales', '/en/sales#catalogue', '/#//example.com/path', '/#/\\example.com/path', '/#https://example.com', '/#/%2e//example.com', '/#/.//en/sales']) {
      expect(legacyUrlTarget(`https://statusconcept.site${suffix}`)).toBeNull()
    }
  })

  it('opens an address typed with capitals under its own address', () => {
    expect(legacyUrlTarget('https://statusconcept.site/PT/contact?q=Sofa#Mapa')).toBe('/pt/contact?q=Sofa#Mapa')
    expect(legacyUrlTarget('https://statusconcept.site/en/products/Lounge/')).toBe('/en/products/lounge/')
    expect(legacyUrlTarget('https://statusconcept.site/pt/product/%C3%A1/')).toBeNull()
  })
})
