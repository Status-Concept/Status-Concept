import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useLayoutEffect } from 'react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import ScrollToTop from './ScrollToTop'

function RouteControls() {
  const navigate = useNavigate()
  return <>
    <button onClick={() => navigate('/en/products?cat=lounge&collection=sicily')}>Open Sicily</button>
    <button onClick={() => navigate('/en/products?cat=lounge&type=corner', { state: { keepPlace: true } })}>Change filter</button>
    <button onClick={() => navigate('/en/contact')}>Open another page</button>
  </>
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.scrollY = 0
})

describe('ScrollToTop', () => {
  it('leaves whoever already moved down the drawn first screen where they are', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    const drawn = document.body.appendChild(document.createElement('div'))
    drawn.id = 'opening'
    drawn.getClientRects = () => [{}]
    const { getByRole } = render(<MemoryRouter initialEntries={['/en/products']}><ScrollToTop /><RouteControls /></MemoryRouter>)
    expect(scrollTo).not.toHaveBeenCalled()
    fireEvent.click(getByRole('button', { name: 'Open another page' }))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    drawn.remove()
  })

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
  it.each([
    ['another search', '/en/products?q=sofa', '/en/products?q=chair', {}, true],
    ['the whole list from a search', '/en/products?q=sofa', '/en/products', {}, true],
    ['the form without the piece it asked for', '/en/contact?enquiry=1&product=Bali', '/en/contact', {}, true],
    ['the link of the page on screen', '/en/products/lounge/', '/en/products/lounge/', { replace: true }, true],
    ['another fabric of the piece', '/en/product/bali', '/en/product/bali?fabric=3756', { replace: true, state: { product: {} } }, false],
    ['the privacy policy in the other language', '/en/privacy/', '/pt/privacidade/', { replace: true }, false],
  ])('knows where to open %s', (_, from, to, options, top) => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    const Go = () => { const go = useNavigate(); return <button onClick={() => go(to, options)}>Go</button> }
    const { getByRole } = render(<MemoryRouter initialEntries={[from]}><ScrollToTop /><Go /></MemoryRouter>)
    scrollTo.mockClear()
    fireEvent.click(getByRole('button', { name: 'Go' }))
    expect(scrollTo.mock.calls).toEqual(top ? [[0, 0]] : [])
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
  it.each(['/en/products', '/en/products/lounge', '/pt/favorites'])('returns to the same place of %s after a product', path => {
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
    if (path === '/en/products') fireEvent.click(getByRole('button', { name: 'Change filter' }))
    fireEvent.click(getByRole('button', { name: 'Open another page' }))
    scrollTo.mockClear()
    fireEvent.click(getByRole('button', { name: 'Back' }))
    expect(scrollTo).toHaveBeenLastCalledWith(0, 2338)
    delete document.body.scrollHeight
  })
})
