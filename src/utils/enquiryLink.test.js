import { expect, it } from 'vitest'
import { MAX_LINK, enquiryMailto, enquiryWhatsapp, pasteNotice } from './enquiryLink'
import { origin } from './siteMetadata'

const mail = body => enquiryMailto({ to: 'info@example.com', subject: 'Pedido', body, notice: pasteNotice(true) })
const room = MAX_LINK - mail('').href.length

it.each([mail, body => enquiryWhatsapp({ body, notice: pasteNotice(true) })])(
  'never silently drops notes attached to product links', link => {
    const url = origin + '/pt/product/lisbon-dining-table/'
    const message = 'x'.repeat(1650) + '\n' + url + ' 245 cm' + ('\n' + url).repeat(8)
    const result = link(message)
    expect(result.complete).toBe(false)
    expect(decodeURIComponent(result.href)).toContain(pasteNotice(true))
  })

it('keeps the whole text of a short enquiry', () => {
  expect(mail('Olá, um sofá.')).toEqual({ href: 'mailto:info@example.com?subject=Pedido&body=' + encodeURIComponent('Olá, um sofá.'), complete: true })
})

it('counts up to the exact limit', () => {
  expect(mail('a'.repeat(room))).toMatchObject({ complete: true })
  expect(mail('a'.repeat(room)).href).toHaveLength(MAX_LINK)
  expect(mail('a'.repeat(room + 1)).complete).toBe(false)
})

it.each([['email', mail], ['WhatsApp', body => enquiryWhatsapp({ body, notice: pasteNotice(true) })]])(
  'sends a notice instead of a cut text by %s', (_name, link) => {
    // Accents and line breaks take several characters each in a link.
    const { href, complete } = link(Array(20).fill('2 × Módulo de cozinha em teca com bancada cerâmica · Referência única').join('\n'))
    expect(complete).toBe(false)
    expect(href.length).toBeLessThan(MAX_LINK)
    expect(decodeURIComponent(href)).toContain('Cole aqui o pedido que copiou do site.')
  })
