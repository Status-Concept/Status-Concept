import { act, render, screen } from '@testing-library/react'
import { Suspense, startTransition, useState } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'

let asked, answer
beforeEach(() => {
  vi.resetModules()
  asked = 0
  vi.doMock('../data/portuguese.js', () => {
    asked += 1
    return new Promise((resolve, reject) => { answer = { resolve, reject } })
  })
})
const texts = { filterLabelsPt: {}, ptSpecValue: value => value, ptTaglines: {}, translations: { Sofa: 'Sofá' } }

async function open(startsPt) {
  const { portuguese } = await import('./portuguese')
  const { usePortuguese } = await import('../hooks/usePortuguese')
  let change
  function Page() {
    const [pt, setPt] = useState(startsPt)
    change = setPt
    usePortuguese(pt)
    return <p>{(pt && portuguese().translations.Sofa) || 'Sofa'}</p>
  }
  await act(async () => { render(<Suspense fallback={<p>Loading</p>}><Page /></Suspense>) })
  return value => act(async () => startTransition(() => change(value)))
}

it('never asks for the Portuguese texts on an English page', async () => {
  await open(false)
  expect(screen.getByText('Sofa')).toBeTruthy()
  expect(asked).toBe(0)
})

it('shows a Portuguese page only once its texts are there', async () => {
  await open(true)
  expect(screen.getByText('Loading')).toBeTruthy()
  expect(screen.queryByText('Sofa')).toBeNull()
  await act(async () => { answer.resolve(texts); await vi.dynamicImportSettled() })
  expect(await screen.findByText('Sofá')).toBeTruthy()
})

it('keeps the English page while the texts arrive, and asks once', async () => {
  const change = await open(false)
  await change(true)
  expect(screen.getByText('Sofa')).toBeTruthy()
  await act(async () => { answer.resolve(texts); await vi.dynamicImportSettled() })
  expect(await screen.findByText('Sofá')).toBeTruthy()
  await change(false)
  await change(true)
  expect(screen.getByText('Sofá')).toBeTruthy()
  expect(asked).toBe(1)
})

it('reloads once when the file of the texts is gone', async () => {
  const reloadOnce = vi.fn(() => true)
  vi.doMock('./reloadOnce', () => ({ reloadOnce }))
  const change = await open(false)
  await change(true)
  await act(async () => { answer.reject(new Error('gone')); await vi.dynamicImportSettled() })
  await vi.waitFor(() => expect(reloadOnce).toHaveBeenCalledTimes(1))
  expect(screen.getByText('Sofa')).toBeTruthy()
  vi.doUnmock('./reloadOnce')
})

it('asks again after a failure', async () => {
  const { loadPortuguese, portuguese } = await import('./portuguese')
  const first = loadPortuguese()
  await vi.waitFor(() => expect(asked).toBe(1))
  answer.reject(new Error('offline'))
  await expect(first).rejects.toThrow()
  const second = loadPortuguese()
  expect(second).not.toBe(first)
  await vi.waitFor(() => expect(asked).toBe(2))
  answer.resolve(texts)
  await second
  expect(portuguese().translations.Sofa).toBe('Sofá')
})
