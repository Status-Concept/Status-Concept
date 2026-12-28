// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { removeProfile, startTwice } from './chrome.mjs'

it('does not fail the check when Windows still holds a file of the temporary folder', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const busy = Object.assign(new Error('resource busy or locked'), { code: 'EBUSY' })
  expect(() => removeProfile('some-folder', () => { throw busy })).not.toThrow()
  expect(warn.mock.calls[0][0]).toContain('EBUSY')
  warn.mockRestore()
})

it('opens Chrome once more when it never started, and passes on any other problem', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const slow = Object.assign(new Error('Chrome did not start in 20 seconds.'), { neverOpened: true })
  const start = vi.fn().mockRejectedValueOnce(slow).mockResolvedValueOnce('browser')
  expect(await startTwice(start)).toBe('browser')
  expect(start).toHaveBeenCalledTimes(2)
  await expect(startTwice(vi.fn().mockRejectedValue(slow))).rejects.toThrow('20 seconds')
  const other = vi.fn().mockRejectedValue(new Error('No Chrome here.'))
  await expect(startTwice(other)).rejects.toThrow('No Chrome here.')
  expect(other).toHaveBeenCalledTimes(1)
  warn.mockRestore()
})
