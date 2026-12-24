// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { removeProfile } from './chrome.mjs'

it('does not fail the check when Windows still holds a file of the temporary folder', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const busy = Object.assign(new Error('resource busy or locked'), { code: 'EBUSY' })
  expect(() => removeProfile('some-folder', () => { throw busy })).not.toThrow()
  expect(warn.mock.calls[0][0]).toContain('EBUSY')
  warn.mockRestore()
})
