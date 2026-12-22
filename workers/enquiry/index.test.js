// @vitest-environment node
import { readFileSync } from 'node:fs'
import { beforeEach, expect, it, vi } from 'vitest'
import worker from './index.js'
import { CONTACT } from '../../src/data/showrooms.js'
import { ENQUIRY_ADDRESS } from '../../src/utils/sendEnquiry.js'

const send = vi.fn()
const limit = vi.fn()
beforeEach(() => {
  send.mockReset().mockResolvedValue({ messageId: '<1@mail.statusconcept.site>' })
  limit.mockReset().mockResolvedValue({ success: true })
})

const enquiry = {
  name: 'Test Visitor', email: 'visitor@example.com', phone: '+351 900 000 000', interest: 'Outdoor Kitchens',
  message: 'Two modules.\nWith a ceramic top.', product: '', lang: 'en', leave_empty: '',
}
const post = (body, headers = {}, method = 'POST') => worker.fetch(new Request('https://statusconcept.site' + ENQUIRY_ADDRESS, {
  method,
  headers: { Origin: 'https://statusconcept.site', 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'application/json', ...headers },
  body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
}), { EMAIL: { send }, LIMITER: { limit } })
const outcome = async response => [response.status, (await response.json()).ok]

it('emails the enquiry to the showroom, ready to be answered', async () => {
  expect(await outcome(await post(enquiry))).toEqual([200, true])
  expect(send).toHaveBeenCalledTimes(1)
  expect(send.mock.calls[0][0]).toEqual({
    to: CONTACT.email,
    from: { email: 'website@mail.statusconcept.site', name: 'STATVS website' },
    replyTo: 'visitor@example.com',
    subject: 'Website enquiry — Test Visitor · Outdoor Kitchens',
    text: 'Name: Test Visitor\nEmail: visitor@example.com\nPhone: +351 900 000 000\nInterest: Outdoor Kitchens\n\n'
      + 'Two modules.\nWith a ceramic top.\n\n———\nSent with the form on statusconcept.site. Reply to this email to write to the visitor.',
  })
})

it('writes in Portuguese for a Portuguese page', async () => {
  await post({ ...enquiry, lang: 'pt' })
  const { subject, text } = send.mock.calls[0][0]
  expect(subject).toBe('Pedido através do site — Test Visitor · Cozinhas exteriores')
  expect(text).toContain('Telefone: +351 900 000 000')
  expect(text).toContain('Responda a este email')
})

it('names the product when the message leaves it out', async () => {
  await post({ ...enquiry, product: 'Teak module\nBcc: someone@example.com' })
  expect(send.mock.calls[0][0].text).toContain('Interest: Outdoor Kitchens\nAbout: Teak module Bcc: someone@example.com\n\nTwo modules.')
})

it('keeps a long list of saved pieces whole', async () => {
  const message = Array.from({ length: 150 }, (_, index) => `1 × Peça ${index} · Tecido Lead Chiné · Estrutura a confirmar · Antracite`).join('\n')
  expect(await outcome(await post({ ...enquiry, message }))).toEqual([200, true])
  expect(send.mock.calls[0][0].text).toContain(message)
})

it('cannot be made to add lines to the subject or the details', async () => {
  await post({ ...enquiry, name: 'Test\r\nBcc: someone@example.com', phone: '1\n2', message: 'One\r\nTwo\u0000' })
  const { subject, text } = send.mock.calls[0][0]
  expect(subject).toBe('Website enquiry — Test Bcc: someone@example.com · Outdoor Kitchens')
  expect(text).toContain('Phone: 1 2\n')
  expect(text).toContain('\n\nOne\nTwo\n\n———')
})

it.each([
  ['another kind of request', 405, () => post('', {}, 'GET')],
  ['another site', 403, () => post(enquiry, { Origin: 'https://example.com' })],
  ['an unencrypted page', 403, () => post(enquiry, { Origin: 'http://statusconcept.site' })],
  ['something that is not an enquiry', 400, () => post('name=Test')],
  ['an empty enquiry', 400, () => post('null')],
  ['no name', 400, () => post({ ...enquiry, name: ' \n ' })],
  ['no message', 400, () => post({ ...enquiry, message: { text: 'No' } })],
  ['an address that cannot be answered', 400, () => post({ ...enquiry, email: 'visitor@example' })],
  ['two addresses', 400, () => post({ ...enquiry, email: 'a@example.com, b@example.com' })],
  ['a program that fills in every field', 400, () => post({ ...enquiry, leave_empty: 'x' })],
  ['more than it can carry', 413, () => post({ ...enquiry, message: 'x'.repeat(30001) })],
])('refuses %s', async (_, status, request) => {
  expect(await outcome(await request())).toEqual([status, false])
  expect(send).not.toHaveBeenCalled()
})

it('slows down one connection that sends too many', async () => {
  limit.mockResolvedValue({ success: false })
  expect(await outcome(await post(enquiry))).toEqual([429, false])
  expect(limit).toHaveBeenCalledWith({ key: '192.0.2.1' })
  expect(send).not.toHaveBeenCalled()
})

it('says so when the email is not accepted, and logs no personal details', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  send.mockRejectedValue(Object.assign(new Error('visitor@example.com is not valid'), { code: 'E_DELIVERY_FAILED' }))
  expect(await outcome(await post(enquiry))).toEqual([502, false])
  expect(log.mock.calls).toEqual([['Enquiry not sent:', 'E_DELIVERY_FAILED']])
  log.mockRestore()
})

it('is deployed for the address that the form uses and can only write to the showroom', () => {
  const config = JSON.parse(readFileSync('workers/enquiry/wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, ''))
  expect(config.routes).toEqual([{ pattern: 'statusconcept.site' + ENQUIRY_ADDRESS, zone_name: 'statusconcept.site' }])
  expect(config.send_email).toEqual([{ name: 'EMAIL', destination_address: CONTACT.email }])
  expect(config.ratelimits.map(({ name }) => name)).toEqual(['LIMITER'])
  expect(config.workers_dev).toBe(false)
})
