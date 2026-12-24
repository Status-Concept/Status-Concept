import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useLayoutEffect } from 'react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import ScrollToTop from './ScrollToTop'

function RouteControls() {
  const navigate = useNavigate()
  return <>
    <button onClick={() => navigate('/en/products?cat=lounge&collection=sicily')}>Open Sicily</button>
    <button onClick={() => navigate('/en/products?cat=lounge&type=corner')}>Change filter</button>
    <button onClick={() => navigate('/en/contact')}>Open another page</button>
  </>
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.scrollY = 0
})

describe('ScrollToTop', () => {
  it('scrolls to the top when opening a collection on the same route', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)

    const { getByRole } = render(
      <MemoryRouter initialEntries={['/en/products?cat=lounge']}>
        <ScrollToTop />
        <RouteControls />
      </MemoryRouter>,
    )

    scrollTo.mockClear()
    fireEvent.click(getByRole('button', { name: 'Open Sicily' }))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)

    scrollTo.mockClear()
    fireEvent.click(getByRole('button', { name: 'Change filter' }))
    expect(scrollTo).not.toHaveBeenCalled()

    fireEvent.click(getByRole('button', { name: 'Open another page' }))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })
  it('stays at the same place of the page when only the language changes', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    const Language = () => { const go = useNavigate(); return <button onClick={() => go('/pt/contact', { replace: true })}>PT</button> }
    const { getByRole } = render(<MemoryRouter initialEntries={['/en/contact']}><ScrollToTop /><Language /></MemoryRouter>)
    scrollTo.mockClear()
    fireEvent.click(getByRole('button', { name: 'PT' }))
    expect(scrollTo).not.toHaveBeenCalled()
  })
  it.each(['/en/products', '/en/products/lounge'])('returns to the same place of %s after a product', path => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback) { this.callback = callback }
      observe() { this.callback() }
      disconnect() {}
    })
    // The next page is shorter: the browser moves up as soon as it is laid out.
    const Shorter = () => {
      useLayoutEffect(() => { window.scrollY = 300; window.dispatchEvent(new Event('scroll')) }, [])
      return <button onClick={useBack()}>Back</button>
    }
    const useBack = () => { const navigate = useNavigate(); return () => navigate(-1) }
    const { getByRole } = render(
      <MemoryRouter initialEntries={[path]}>
        <ScrollToTop />
        <Routes>
          <Route path={path} element={<RouteControls />} />
          <Route path="/en/contact" element={<Shorter />} />
        </Routes>
      </MemoryRouter>,
    )
    Object.defineProperty(document.body, 'scrollHeight', { value: 9000, configurable: true })
    act(() => { window.scrollY = 2338; window.dispatchEvent(new Event('scroll')) })
    fireEvent.click(getByRole('button', { name: 'Open another page' }))
    scrollTo.mockClear()
    fireEvent.click(getByRole('button', { name: 'Back' }))
    expect(scrollTo).toHaveBeenLastCalledWith(0, 2338)
    delete document.body.scrollHeight
  })
})
