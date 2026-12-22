import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react'
import { vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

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
    renderAt('/en/products?cat=kitchen&collection=carbon-line-teak&subcat=accessories&q=cabinet')
    // Wait for the lazy product route on cold CI workers.
    const articles = await screen.findAllByRole('article', {}, { timeout: 4000 })
    expect(articles.length).toBeGreaterThan(0)
    expect(articles.every((article) => article.textContent.includes('Teak Carbon Line'))).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: /Remove filter:.*Carbon Line/i }))
    expect(screen.getByRole('button', { name: 'Remove filter: Attachments & accessories' })).toBeTruthy()
    expect(screen.getAllByRole('article').some((article) => !article.textContent.includes('Teak Carbon Line'))).toBe(true)
  })

  it('loads the image library in batches and resets the batch when filtering', async () => {
    renderAt('/en/images')
    expect(within(await screen.findByRole('region', { name: 'Selected settings' })).getByRole('link', { name: 'Berlin Modular Sofa' }).getAttribute('href')).toBe('/en/product/berlin-modular-sofa')
    expect(screen.queryByRole('region', { name: 'Image gallery' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'View full archive' }))
    const gallery = await screen.findByRole('region', { name: 'Image gallery' })
    expect(within(gallery).getAllByRole('article')).toHaveLength(36)
    fireEvent.click(screen.getByRole('button', { name: 'Load more images' }))
    expect(within(gallery).getAllByRole('article')).toHaveLength(72)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Sicily' } })
    expect(within(gallery).getAllByRole('article').length).toBeLessThanOrEqual(36)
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
    expect(screen.getByLabelText('Phone').type).toBe('tel')
    expect(screen.getByLabelText('Interest').tagName).toBe('SELECT')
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
    expect(within(location).getByText('Avenida 5 de Outubro 298, 8135-103 Almancil')).toBeTruthy()
    expect(within(location).getByRole('link', { name: 'Get directions' }).getAttribute('href')).toContain('Avenida')
    expect(within(location).getByRole('link', { name: '+351 289 092 890' }).getAttribute('href')).toBe('tel:+351289092890')
    expect(screen.getByRole('img', { name: 'Showroom Almancil' })).toBeTruthy()
    expect(screen.getByRole('img', { name: 'Showroom Almancil' }).getAttribute('src')).toContain('showroom-almancil-original-clean')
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

  it('keeps disabled accounts out of the public registration flow', async () => {
    renderAt('/en/register')
    expect(await screen.findByText('This feature is planned for a future phase.')).toBeTruthy()
    expect(screen.queryByText('Create your client account')).toBeNull()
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
    expect(screen.getAllByRole('article')).toHaveLength(50)
    for (const [name, count] of [['Black Stainless Steel', 13], ['Carbon Line Teak', 25], ['Teak', 12]]) {
      fireEvent.click(within(ranges).getByText(name))
      expect(screen.getAllByRole('article')).toHaveLength(count)
    }
    fireEvent.click(screen.getByRole('link', {name: /All ranges/}))
    expect(screen.getAllByRole('article')).toHaveLength(50)
  })

  it('omits carpets but keeps decor and statues with their own category photos', async () => {
    const { container } = renderAt('/en/products')
    expect(await screen.findByRole('heading', { name: 'Products', level: 1 })).toBeTruthy()

    const carousel = within(container).getByRole('navigation', { name: 'Product categories' })
    expect(carousel).toBeTruthy()
    const categoryImages = []
    expect(within(carousel).queryByRole('link', { name: 'Carpets' })).toBeNull()
    for (const name of ['Decor', 'Statues']) {
      const category = within(carousel).getByRole('link', { name: name === 'Decor' ? 'Accessories' : name })
      const image = category.querySelector('img')
      expect(image).toBeTruthy()
      expect(image.getAttribute('src')).toContain(`category-${name.toLowerCase()}-studio`)
      categoryImages.push(image.getAttribute('src'))
    }
    expect(new Set(categoryImages).size).toBe(2)
    expect(within(carousel).getByRole('link', { name: 'Lounge' }).getAttribute('href')).toBe('/en/products?cat=lounge')
  })

  it('keeps the statues URL available with its own category image', async () => {
    const { container } = renderAt('/en/products?cat=statues')
    expect(await screen.findByRole('heading', { name: 'Statues', level: 1 })).toBeTruthy()
    expect(container.querySelector('.prod-banner img')?.getAttribute('src')).toContain('category-statues-studio')
  })
})
