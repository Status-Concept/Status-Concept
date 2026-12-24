import { expect, it, vi } from 'vitest'
import { reloadOnce } from './reloadOnce'

const memory = () => {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

it('reloads once and waits a minute before trying again', () => {
  const storage = memory()
  const reload = vi.fn()
  expect(reloadOnce({ storage, now: 1_000_000, reload })).toBe(true)
  expect(reloadOnce({ storage, now: 1_059_000, reload })).toBe(false)
  expect(reload).toHaveBeenCalledTimes(1)
  expect(reloadOnce({ storage, now: 1_061_000, reload })).toBe(true)
})

it('never reloads when the storage is blocked', () => {
  const reload = vi.fn()
  const storage = { getItem: () => null, setItem: () => { throw new Error('blocked') } }
  expect(reloadOnce({ storage, reload })).toBe(false)
  expect(reload).not.toHaveBeenCalled()
})

it('leaves the page alone without a connection', () => {
  const reload = vi.fn()
  expect(reloadOnce({ storage: memory(), online: false, reload })).toBe(false)
  expect(reload).not.toHaveBeenCalled()
})
