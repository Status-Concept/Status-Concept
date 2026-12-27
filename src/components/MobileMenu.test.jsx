import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MobileMenu from './MobileMenu'

afterEach(() => cleanup())

describe('MobileMenu', () => {
  it('lets a tap reveal product types without following the category link', () => {
    const close = vi.fn()
    render(<MemoryRouter><MobileMenu open onClose={close} /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'Product categories' }))
    const toggle = screen.getByRole('button', { name: 'Lounge' })
    expect(screen.getByRole('link', { name: 'Lounge' }).getAttribute('href')).toBe('/en/products/lounge/')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'Sofas' }).querySelector('img')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Dining' }))
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('link', { name: 'Sofas' })).toBeNull()
    expect(close).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: 'Dining tables' }))
    expect(close).toHaveBeenCalledOnce()
  })

  it('keeps a closed menu out of the accessibility tree', () => {
    render(
      <MemoryRouter>
        <MobileMenu open={false} onClose={() => {}} />
      </MemoryRouter>,
    )
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  })

  it('opens as a dialog and closes with Escape', () => {
    const onClose = vi.fn()
    render(
      <MemoryRouter>
        <MobileMenu open onClose={onClose} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('dialog', { name: 'Navigation menu' })).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
