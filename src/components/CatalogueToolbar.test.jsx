import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import CatalogueToolbar from './CatalogueToolbar'

afterEach(() => { cleanup(); vi.useRealTimers() })

const options = ['Teak', 'Aluminium', 'Rope'].map(label => ({ value: label.toLowerCase(), label }))

function Page({ start = {}, onPage }) {
  const [chosen, setChosen] = useState(start)
  const fields = ['material', 'type'].map(key => ({ key, label: key === 'type' ? 'Product type' : 'Material', value: chosen[key], options }))
  return <CatalogueToolbar fields={fields} count={3} pt={false} sort="featured" view="grid"
    onChange={change => { onPage?.(change); setChosen({ ...chosen, ...change }) }} />
}

it('waits for the arrows to stop before it changes the page', () => {
  vi.useFakeTimers()
  const onPage = vi.fn()
  render(<Page onPage={onPage} />)
  fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
  const material = screen.getByLabelText('Material')
  for (const value of ['teak', 'aluminium']) {
    fireEvent.keyDown(material, { key: 'ArrowDown' })
    fireEvent.change(material, { target: { value } })
  }
  expect(material.value).toBe('aluminium')
  expect(onPage).not.toHaveBeenCalled()
  fireEvent.keyDown(material, { key: 'Enter' })
  expect(onPage.mock.calls).toEqual([[{ material: 'aluminium' }]])
  fireEvent.pointerDown(material)
  fireEvent.change(material, { target: { value: 'rope' } })
  expect(onPage).toHaveBeenLastCalledWith({ material: 'rope' })
})

it('keeps the keyboard in place when a filter is removed', () => {
  render(<Page start={{ material: 'teak', type: 'rope' }} />)
  fireEvent.click(screen.getByRole('button', { name: 'Remove filter: Material: Teak' }))
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove filter: Product type: Rope' }))
  fireEvent.click(document.activeElement)
  expect(document.activeElement.textContent).toContain('3')
})
