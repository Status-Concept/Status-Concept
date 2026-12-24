import { useEffect } from 'react'
import { describe, it, expect, afterEach } from 'vitest'
import { fireEvent, render, waitFor, cleanup } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import TranslationLayer from './TranslationLayer'

// The layer walks document.getElementById('root'), so tests must render into a
// container carrying that id.
function renderInRoot(ui) {
  const root = document.createElement('div')
  root.id = 'root'
  document.body.appendChild(root)
  return render(ui, { container: root })
}

afterEach(() => {
  cleanup()
  document.querySelectorAll('#root').forEach((n) => n.remove())
})

describe('TranslationLayer', () => {
  it('translates an exact dictionary key under /pt', async () => {
    const { getByTestId } = renderInRoot(
      <MemoryRouter initialEntries={['/pt']}>
        <TranslationLayer />
        <span data-testid="t">Products</span>
      </MemoryRouter>,
    )
    await waitFor(() => expect(getByTestId('t').textContent).toBe('Produtos'))
  })

  it('translates before the page is painted, so no English title shows first and moves the page', () => {
    // An effect of a component written before the layer runs after the paint and before the layer's own.
    let painted
    function Paint() {
      useEffect(() => { painted = document.getElementById('root').textContent }, [])
      return null
    }
    renderInRoot(<MemoryRouter initialEntries={['/pt']}><Paint /><span>Products</span><TranslationLayer /></MemoryRouter>)
    expect(painted).toBe('Produtos')
  })

  it('preserves leading/trailing whitespace around the translation', async () => {
    const { getByTestId } = renderInRoot(
      <MemoryRouter initialEntries={['/pt']}>
        <TranslationLayer />
        <span data-testid="t">{'  Products  '}</span>
      </MemoryRouter>,
    )
    await waitFor(() => expect(getByTestId('t').textContent).toBe('  Produtos  '))
  })

  it('skips nodes inside a data-no-translate subtree', async () => {
    const { getByTestId } = renderInRoot(
      <MemoryRouter initialEntries={['/pt']}>
        <TranslationLayer />
        <span data-no-translate data-testid="t">Products</span>
        <span data-testid="beside">Products</span>
      </MemoryRouter>,
    )
    // Once the text beside it has changed, the layer has been through here.
    await waitFor(() => expect(getByTestId('beside').textContent).toBe('Produtos'))
    expect(getByTestId('t').textContent).toBe('Products')
  })

  it('protects catalog data equal to a dict key while translating a sibling', async () => {
    const { getByTestId } = renderInRoot(
      <MemoryRouter initialEntries={['/pt']}>
        <TranslationLayer />
        <span data-no-translate data-testid="data">New</span>
        <span data-testid="chrome">New</span>
      </MemoryRouter>,
    )
    await waitFor(() => expect(getByTestId('chrome').textContent).toBe('Novo'))
    expect(getByTestId('data').textContent).toBe('New')
  })

  it('leaves text untranslated under /en', async () => {
    const { getByTestId } = renderInRoot(
      <MemoryRouter initialEntries={['/pt']}>
        <TranslationLayer />
        <Link to="/en" data-testid="en">EN</Link>
        <span data-testid="t">Products</span>
        <Routes><Route path="/en" element={<span data-testid="late">New</span>} /><Route path="*" element={null} /></Routes>
      </MemoryRouter>,
    )
    await waitFor(() => expect(getByTestId('t').textContent).toBe('Produtos'))
    fireEvent.click(getByTestId('en'))
    // Portuguese has gone back to English, so the layer has been through the text that came with /en.
    await waitFor(() => expect(getByTestId('t').textContent).toBe('Products'))
    expect(getByTestId('late').textContent).toBe('New')
  })

  it('puts the English back when the visitor changes language', async () => {
    const { getByTestId } = renderInRoot(
      <MemoryRouter initialEntries={['/pt']}>
        <TranslationLayer />
        <Link to="/en" data-testid="en">EN</Link>
        <span data-testid="t">Products</span>
      </MemoryRouter>,
    )
    await waitFor(() => expect(getByTestId('t').textContent).toBe('Produtos'))
    fireEvent.click(getByTestId('en'))
    await waitFor(() => expect(getByTestId('t').textContent).toBe('Products'))
  })
})
