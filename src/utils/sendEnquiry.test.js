import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ENQUIRY_ADDRESS, sendEnquiry } from './sendEnquiry'

const fetch = vi.fn()
beforeEach(() => { fetch.mockReset(); vi.stubGlobal('fetch', fetch) })
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

const answer = (status, body) => ({ ok: status < 400, status, json: async () => JSON.parse(body) })

it('sends the enquiry to the Worker', async () => {
  fetch.mockResolvedValue(answer(200, '{"ok":true}'))
  await sendEnquiry({ name: 'Test Visitor' })
  const [address, options] = fetch.mock.calls[0]
  expect(address).toBe(ENQUIRY_ADDRESS)
  expect(options.method).toBe('POST')
  expect(JSON.parse(options.body)).toEqual({ name: 'Test Visitor' })
})

it.each([
  ['the Worker refuses it', 502, '{"ok":false}'],
  ['the host answers with a page', 405, '<html></html>'],
  ['a page answers in its place', 200, '<html></html>'],
])('never calls it sent when %s', async (_, status, body) => {
  fetch.mockResolvedValue(answer(status, body))
  await expect(sendEnquiry({})).rejects.toThrow()
})

it('gives up when nothing answers', async () => {
  vi.useFakeTimers()
  fetch.mockImplementation((_, { signal }) => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(new Error('aborted')))))
  const sending = expect(sendEnquiry({})).rejects.toThrow('aborted')
  await vi.advanceTimersByTimeAsync(20000)
  await sending
})

it('keeps personal details off an unencrypted connection', async () => {
  vi.stubGlobal('isSecureContext', false)
  await expect(sendEnquiry({})).rejects.toThrow('not secure')
  expect(fetch).not.toHaveBeenCalled()
})
