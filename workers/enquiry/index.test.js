// @vitest-environment node
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import worker from './index.js'
import { CONTACT } from '../../src/data/showrooms.js'
import { ENQUIRY_ADDRESS } from '../../src/utils/sendEnquiry.js'

const send = vi.fn()
const limit = vi.fn()
const total = vi.fn()
const check = vi.fn()
const person = { success: true, hostname: 'statusconcept.site', action: 'enquiry' }
const checkAnswers = answer => check.mockResolvedValue({ json: async () => answer })
beforeEach(() => {
  send.mockReset().mockResolvedValue({ messageId: '<1@mail.statusconcept.site>' })
  limit.mockReset().mockResolvedValue({ success: true })
  total.mockReset().mockResolvedValue({ success: true })
  check.mockReset()
  checkAnswers(person)
  vi.stubGlobal('fetch', check)
})
afterEach(() => vi.unstubAllGlobals())

const enquiry = {
  name: 'Test Visitor', email: 'visitor@example.com', phone: '+351 900 000 000', interest: 'Outdoor Kitchens',
  message: 'Two modules.\nWith a ceramic top.', product: '', lang: 'en', leave_empty: '',
  robot_check: 'answer-of-the-check',
}
const env = { EMAIL: { send }, LIMITER: { limit }, TOTAL: { limit: total }, ROBOT_CHECK_SECRET: 'test-secret' }
const post = (body, headers = {}, method = 'POST', settings = env) => worker.fetch(new Request('https://statusconcept.site' + ENQUIRY_ADDRESS, {
  method,
  headers: { Origin: 'https://statusconcept.site', 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'application/json', ...headers },
  body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
}), settings)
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
  expect(subject).toBe('Pedido através do site — Test Visitor · Cozinhas de exterior')
  expect(text).toContain('Telefone: +351 900 000 000')
  expect(text).toContain('Responda a este email')
})

it('names the product when the message leaves it out', async () => {
  await post({ ...enquiry, product: 'Teak module\nBcc: someone@example.com' })
  expect(send.mock.calls[0][0].text).toContain('Interest: Outdoor Kitchens\nAbout: Teak module Bcc: someone@example.com\n\nTwo modules.')
})

it('says who is asking, and which showroom and day they prefer, when they filled that in', async () => {
  await post({ ...enquiry, visitor: 'design', showroom: 'almancil', day: '2027-01-12', place: ' Vale do Lobo\nterrace ' })
  expect(send.mock.calls[0][0].text).toContain('I am: An architect or interior designer\nShowroom: Almancil\nPreferred day: Tuesday, 12 January 2027\nTerrace location: Vale do Lobo terrace\n\n')
  await post({ ...enquiry, visitor: 'constructor', showroom: 'Lisbon\nBcc: x', day: '2027-99-99', place: { toString: 'x' } })
  expect(send.mock.calls[1][0].text).toMatch(/^Name: .*\nEmail: .*\nPhone: .*\nInterest: Outdoor Kitchens\n\nTwo modules/)
})

it('keeps a long list of saved pieces whole', async () => {
  const message = Array.from({ length: 150 }, (_, index) => `1 × Peça ${index} · Tecido Lead Chiné · Estrutura a confirmar: Antracite`).join('\n')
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

it('asks whether a person filled in the form', async () => {
  expect(await outcome(await post(enquiry))).toEqual([200, true])
  const [address, request] = check.mock.calls[0]
  expect(address).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
  expect(JSON.parse(request.body)).toEqual({ secret: 'test-secret', response: 'answer-of-the-check', remoteip: '192.0.2.1' })
})

it.each([
  ['no answer from the check', { ...enquiry, robot_check: '' }, person],
  ['an answer that is not text', { ...enquiry, robot_check: { a: 1 } }, person],
  ['an answer that the check refuses', enquiry, { success: false }],
  ['an answer given on another site', enquiry, { ...person, hostname: 'example.com' }],
  ['an answer given for something else', enquiry, { ...person, action: 'login' }],
])('sends nothing with %s', async (_, body, verdict) => {
  checkAnswers(verdict)
  expect(await outcome(await post(body))).toEqual([403, false])
  expect(send).not.toHaveBeenCalled()
})

it('sends nothing while the check is not set up or does not answer', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(await outcome(await post(enquiry, {}, 'POST', { ...env, ROBOT_CHECK_SECRET: undefined }))).toEqual([503, false])
  check.mockRejectedValue(new Error('No answer'))
  expect(await outcome(await post(enquiry))).toEqual([503, false])
  expect(send).not.toHaveBeenCalled()
  expect(JSON.stringify(log.mock.calls)).not.toContain('test-secret')
  log.mockRestore()
})

it('sends nothing more once too many have arrived in all', async () => {
  total.mockResolvedValue({ success: false })
  expect(await outcome(await post(enquiry))).toEqual([429, false])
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
  expect(config.ratelimits.map(({ name }) => name)).toEqual(['LIMITER', 'TOTAL'])
  expect(config.workers_dev).toBe(false)
})

it('gives up on a check that hangs, well before the page stops waiting', async () => {
  const timeout = vi.spyOn(AbortSignal, 'timeout')
  await post(enquiry)
  expect(check.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal)
  const patience = Number(readFileSync('src/utils/sendEnquiry.js', 'utf8').match(/PATIENCE = (\d+)/)[1])
  expect(timeout.mock.calls[0][0]).toBeLessThanOrEqual(patience / 2)
  timeout.mockRestore()
})
