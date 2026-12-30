import { expect, it } from 'vitest'
import { askedPage, askedProduct, enquiryPath, openingLine, searchedPath } from './enquiryPath'
import { enquiryMailto } from './enquiryLink'
import { siteAddress } from './siteAddress'

const paramsOf = path => new URLSearchParams(path.split('?')[1])

it('takes the name in both languages, the interest and the page to the form', () => {
  const params = paramsOf(enquiryPath({ name: ['Berlin Sofa', 'Sofá Berlin'], category: 'lounge', page: '/product/berlin?fabric=3756&view=1' }))
  expect([askedProduct(params, false), askedProduct(params, true)]).toEqual(['Berlin Sofa', 'Sofá Berlin'])
  expect([params.get('interest'), askedPage(params)]).toEqual(['Outdoor Furniture', '/product/berlin?fabric=3756&view=1'])
  expect(siteAddress(askedPage(params), true)).toBe('https://statusconcept.site/pt/product/berlin/?fabric=3756&view=1')
  // A link from before has one name only.
  expect(askedProduct(new URLSearchParams('product=Bali'), true)).toBe('Bali')
  expect(paramsOf(enquiryPath({ name: ['SUNWING Casa'], category: 'shade' })).toString()).toBe('enquiry=1&product=SUNWING+Casa&interest=Shade+Solutions')
})

it.each(['https://example.com', '//example.com', '/product/../admin', '/product/berlin?x=<b>', '/products/', 'javascript:alert(1)', '/product/berlin\nhttps://example.com'])(
  'writes no address into the message from page=%s', page => {
    expect(askedPage(new URLSearchParams({ page }))).toBe('')
  })

it('starts the message with the search or the question about care', () => {
  const params = paramsOf(searchedPath('  banheira\n de   pedra ' + 'x'.repeat(300)))
  expect(openingLine(params, true)).toMatch(/^Procurava: banheira de pedra x+\.$/)
  expect(openingLine(params, false).length).toBeLessThan(125)
  expect(openingLine(new URLSearchParams('about=care'), true)).toContain('cuidar do meu mobiliário')
  expect(openingLine(new URLSearchParams('about=care'), false)).toContain('caring for my furniture')
  expect(openingLine(new URLSearchParams(''), true)).toBe('')
})

it('leaves the addresses out of a link before it asks to paste the text', () => {
  const piece = '1 × Berlin Modular Sofa · Fabric Lead Chiné 3756'
  const mail = count => {
    const body = Array(count).fill(piece + '\n' + siteAddress('/product/berlin-modular-sofa?fabric=3756', false)).join('\n')
    return enquiryMailto({ to: 'a@b.pt', subject: 'x', body, compact: Array(count).fill(piece).join('\n'), notice: 'paste' })
  }
  expect(mail(3)).toMatchObject({ complete: true, href: expect.stringContaining('statusconcept.site') })
  expect(mail(12)).toMatchObject({ complete: true, href: expect.not.stringContaining('statusconcept.site') })
  expect(mail(12).href.match(/Berlin/g)).toHaveLength(12)
  expect(mail(60).complete).toBe(false)
})
