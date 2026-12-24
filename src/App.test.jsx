import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react'
import { vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { kitchenProducts } from './data/kitchenProducts'
import { kitchenRangeName } from './utils/productLabels'
import { SITE_FEATURES } from './config/sitePhase'

// App renders <Routes> and brings its own providers, but expects an ambient
// Router (main.jsx supplies BrowserRouter). Tests supply MemoryRouter instead.
// Pages are React.lazy, so assertions use findBy* to await the chunk.
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

afterEach(() => {
  cleanup()
  document.querySelectorAll('#root').forEach((n) => n.remove())
})

describe('routing', () => {
  it('keeps the kitchen range and Browse by choice together when searching', async () => {
    renderAt('/en/products?cat=kitchen&collection=carbon-line-teak&subcat=storage&q=cabinet')
    // Wait for the lazy product route on cold CI workers.
    const articles = await screen.findAllByRole('article', {}, { timeout: 4000 })
    expect(articles.length).toBeGreaterThan(0)
    expect(articles.every((article) => article.textContent.includes('Teak Carbon Line'))).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: /Remove filter:.*Carbon Line/i }))
    expect(screen.getByRole('button', { name: /^Remove filter: .*Storage & worktops$/ })).toBeTruthy()
    expect(screen.getAllByRole('article').some((article) => !article.textContent.includes('Teak Carbon Line'))).toBe(true)
  })

  it('shows the selected settings on Inspiration and keeps the unfinished archive off', async () => {
    renderAt('/en/images')
    expect(within(await screen.findByRole('region', { name: 'Selected settings' })).getByRole('link', { name: 'Tahiti Corner Sofa' }).getAttribute('href')).toBe('/en/product/tahiti-corner-sofa/')
    expect(screen.queryByRole('button', { name: /archive/i })).toBeNull()
  })

  it('mounts the homepage at the root', async () => {
    renderAt('/')
    expect(await screen.findAllByText(/TVS/i)).not.toHaveLength(0)
  })

  it('mounts the contact page under /en', async () => {
    renderAt('/en/contact')
    expect(await screen.findByText('Tell us what you need')).toBeTruthy()
    expect(screen.getByLabelText('Name').tagName).toBe('INPUT')
    expect(screen.getByLabelText('Email').type).toBe('email')
    expect(screen.getByLabelText(/^Phone/).type).toBe('tel')
    expect(screen.getByLabelText(/^Interest/).tagName).toBe('SELECT')
    expect(screen.getByLabelText('Message').tagName).toBe('TEXTAREA')
  })

  it('mounts the contact page under /pt', async () => {
    renderAt('/pt/contact')
    // The heading translates to PT via TranslationLayer; assert the page mounted
    // by its stable structure rather than copy.
    expect(await screen.findAllByText(/Almancil/i)).not.toHaveLength(0)
    expect(screen.getByRole('group', { name: 'Escolha um showroom' })).toBeTruthy()
  })

  it('opens the proposal form directly with the selected product', async () => {
    renderAt('/pt/contact?enquiry=1&product=Sicily+%E2%80%94+Lungo+002')
    expect(await screen.findByRole('heading', { level: 1, name: 'Pedir proposta' })).toBeTruthy()
    expect(document.querySelector('.contact-intro')).toBeNull()
    expect(screen.getByText('Sicily — Lungo 002')).toBeTruthy()
    expect(screen.getByRole('textbox', { name: /Message|Mensagem/ }).value).toContain('Gostaria de pedir uma proposta para: Sicily — Lungo 002')
  })

  it('switches showroom details and photography without losing an enquiry', async () => {
    renderAt('/en/contact?product=Sicily%20Modular%20Set')
    expect(await screen.findByRole('heading', { name: 'Tell us what you need' })).toBeTruthy()
    expect(screen.getByText('Sicily Modular Set')).toBeTruthy()
    expect(screen.getByLabelText('Message').value).toContain('Sicily Modular Set')
    const picker = screen.getByRole('group', { name: 'Choose a showroom' })
    fireEvent.click(within(picker).getByRole('button', { name: 'Almancil' }))
    expect(within(picker).getByRole('button', { name: 'Almancil' }).getAttribute('aria-pressed')).toBe('true')
    const location = document.getElementById('contact-location')
    expect(location.querySelector('address').textContent).toBe('Avenida 5 de Outubro 298, 8135-103 Almancil')
    expect(within(location).getByRole('link', { name: /^Get directions/ }).getAttribute('href')).toContain('Avenida')
    expect(within(location).getByRole('link', { name: '+351 289 092 890' }).getAttribute('href')).toBe('tel:+351289092890')
    expect(document.querySelector('.contact-visit-photo img').getAttribute('src')).toContain('showroom-almancil-original-clean')
    expect(screen.getByText('AI-retouched photograph')).toBeTruthy()
    expect(screen.getByLabelText('Message').value).toContain('Sicily Modular Set')
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Test Visitor' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'visitor@example.com' } })
    expect(screen.getByRole('button', { name: /Prepare email enquiry|Send enquiry/ }).disabled).toBe(false)
  })

  it('opens the terrace planning and care guides', async () => {
    renderAt('/en/projects')
    expect(await screen.findByRole('heading', { name: 'Plan your terrace' })).toBeTruthy()
    cleanup()
    renderAt('/en/after-care')
    expect(await screen.findByRole('heading', { name: 'Furniture care' })).toBeTruthy()
  })

  it.skipIf(SITE_FEATURES.accounts)('keeps disabled accounts out of the public registration flow', async () => {
    for (const path of ['/en/login', '/en/register', '/pt/registar']) {
      renderAt(path)
      expect(await screen.findByText(/This page does not exist|Esta página não existe/)).toBeTruthy()
      expect(screen.queryByText('Create your client account')).toBeNull()
      cleanup()
    }
  })

  it('focuses content without changing the route when using the skip link', async () => {
    const { container } = renderAt('/en/contact')
    await screen.findByText('Tell us what you need')
    const content = container.querySelector('#main')
    content.scrollIntoView = vi.fn()
    const skip = screen.getByText('Skip to content')
    expect(fireEvent.click(skip)).toBe(false)
    expect(document.activeElement).toBe(content)
    expect(content.scrollIntoView).toHaveBeenCalled()
  })

  it('does not expose unknown public product ids', async () => {
    renderAt('/en/product/private-draft-that-must-not-exist')
    expect(await screen.findByText('This page does not exist.')).toBeTruthy()
  })

  it('shows all modular kitchens before choosing a range', async () => {
    renderAt('/en/products?cat=kitchen')
    const ranges = await screen.findByRole('navigation', { name: 'Kitchen ranges' })
    expect(within(ranges).getAllByRole('link')).toHaveLength(3)
    for (const photo of ranges.querySelectorAll('img')) expect(photo.srcset).toContain('480w')
    expect(screen.getAllByRole('article')).toHaveLength(kitchenProducts.length)
    for (const name of ['Black Stainless Steel', 'Teak Carbon Line', 'Teak']) {
      fireEvent.click(within(ranges).getByText(name))
      expect(screen.getAllByRole('article')).toHaveLength(kitchenProducts.filter(product => kitchenRangeName(product.collectionName) === name).length)
    }
    fireEvent.click(screen.getByRole('link', {name: /All ranges/}))
    expect(screen.getAllByRole('article')).toHaveLength(kitchenProducts.length)
  })

  it('only offers categories that have products', async () => {
    const { container } = renderAt('/en/products')
    expect(await screen.findByRole('heading', { name: 'Products', level: 1 })).toBeTruthy()
    const links = within(within(container).getByRole('navigation', { name: 'Product categories' })).getAllByRole('link')
    expect(links.map(link => link.getAttribute('href'))).toEqual(['lounge', 'dining', 'coffee-side-tables', 'sun-loungers', 'shade', 'outdoor-kitchens'].map(slug => `/en/products/${slug}/`))
  })

  it.each([
    ['/pt/products?cat=kitchen&collection=teak', 12],
    ['/pt/products/outdoor-kitchens/?collection=teak', 12],
  ])('opens a category from its old and its new address: %s', async (path, count) => {
    renderAt(path)
    expect(await screen.findAllByRole('article', {}, { timeout: 4000 })).toHaveLength(count)
    const all = screen.getAllByRole('link').find(link => link.className === 'kitchen-all')
    expect(all.getAttribute('href')).toBe('/pt/products/outdoor-kitchens/')
  })

  it('keeps the statues URL available with its own category image', async () => {
    const { container } = renderAt('/en/products?cat=statues')
    expect(await screen.findByRole('heading', { name: 'Statues', level: 1 })).toBeTruthy()
    expect(container.querySelector('.prod-banner img')?.getAttribute('src')).toContain('category-statues-studio')
  })
})
