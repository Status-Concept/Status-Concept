import { expect, it } from 'vitest'
import { glatzDetails } from './glatzDetails'
import { isInternalCode } from '../utils/productLabels'
import { kitchenDetails } from './kitchenDetails'
import { ptTaglines } from './productCopyPt'

it('ends the headline of each parasol and leaves the registrations out', () => {
  for (const [id, { tagline, desc }] of Object.entries(glatzDetails)) {
    expect(tagline, id).toMatch(new RegExp('^' + desc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\. [A-Z]'))
    expect(tagline, id).toMatch(/\.$/)
    expect(tagline, id).not.toMatch(/Int\. |reg\.|100% solar/)
  }
  expect(glatzDetails['glatz-sombrano-s-plus'].tagline).toContain('filters more than 98% of UV rays')
})

it('counts the fabric qualities only when the sheet lists as many classes', () => {
  for (const [id, product] of Object.entries(glatzDetails)) {
    for (const value of [...product.specs.map(spec => spec.value), ...product.materials]) {
      if (/^\d+ .*fabric qualit/i.test(value)) expect(parseInt(value, 10), id).toBe(product.colors.length)
    }
  }
  expect(glatzDetails['glatz-palazzo-noblesse'].specs.some(spec => spec.label === 'Fabric')).toBe(false)
})

it('knows the size numbers of the parasols from the codes of the supplier', () => {
  for (const product of Object.values(glatzDetails)) for (const { sku } of product.sizeOptions || []) expect(isInternalCode(sku), sku).toBe(true)
  for (const product of Object.values(kitchenDetails)) for (const { sku } of product.sizeOptions || []) expect(isInternalCode(sku), sku).toBe(false)
})

it('describes the parasols calmly, in both languages', () => {
  const advert = /masterpiece|queen of|rolls-royce|night owl|as if by magic|supreme|dolce vita|child's play|new normal/i
  for (const [id, { desc, tagline }] of Object.entries(glatzDetails)) expect(`${desc} ${tagline}`, id).not.toMatch(advert)
  for (const [id, text] of Object.entries(ptTaglines)) if (id.startsWith('glatz-')) expect(text, id).not.toMatch(/rolls-royce/i)
})
