import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useSelectionDraft } from './selectionDraft'

vi.mock('./terrace', () => { throw new Error('Unavailable catalogue') })

afterEach(cleanup)

it('does not prepare a proposal from unverified old names if the catalogue fails to load', async () => {
  const { result, rerender } = renderHook(list =>
    useSelectionDraft(new URLSearchParams('terrace=1'), list, true),
  { initialProps: [{ id: 'legacy', name: 'Unavailable piece' }] })
  expect(result.current.pending).toBe(true)
  await waitFor(() => expect(result.current.failed).toBe(true))
  expect(result.current.text).toBe('')
  expect(result.current.rows).toEqual([])
  rerender([])
  expect(result.current).toEqual({ text: '', rows: [] })
})
