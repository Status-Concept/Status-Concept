import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { publicSearchProducts } from '../data/productCatalog'
import { sicilyPartNames } from '../data/sicilyModules'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const titles = () => screen.getAllByRole('article').map(card => within(card).getByRole('heading').textContent).sort()
// The pieces listed on the page of a collection.
const pieces = async name => within(await screen.findByRole('list', { name: `${name} pieces` })).getAllByRole('link').map(link => link.textContent).sort()
// Every piece of a collection, from the catalogue.
const collectionOf = name => publicSearchProducts.filter(({ collectionName }) => collectionName === name).map(product => product.name).sort()

function renderProductsAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('responsive collection presentation', () => {
  it('keeps quick view within the filtered results and returns to the same selection', async () => {
    const modal = HTMLDialogElement.prototype
    const saved = Object.getOwnPropertyDescriptors(modal)
    modal.showModal = function () { this.open = true }
    modal.close = function () { this.open = false }
    try {
      renderProductsAt('/en/products?cat=lounge&type=sofa')
      const buttons = await screen.findAllByRole('button', { name: /^Quick view: / })
      const cards = screen.getAllByRole('article')
      const title = card => within(card).getByRole('heading').textContent
      expect(buttons).toHaveLength(cards.length)
      fireEvent.click(buttons[0])
      const dialog = await screen.findByRole('dialog')
      expect(within(dialog).getByText(title(cards[0]))).toBeTruthy()
      fireEvent.keyDown(dialog, { key: 'ArrowRight' })
      expect(within(dialog).getByText(title(cards[1]))).toBeTruthy()
      fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(screen.getAllByRole('article')).toHaveLength(cards.length)
      expect(screen.getByRole('button', { name: 'Clear filters' })).toBeTruthy()
      fireEvent.click(screen.getAllByRole('button', { name: /^Quick view: / })[0])
      expect(await screen.findByRole('dialog')).toBeTruthy()
      fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    } finally {
      for (const key of ['showModal', 'close']) {
        if (saved[key]) Object.defineProperty(modal, key, saved[key])
        else delete modal[key]
      }
    }
  }, 15000)

  it('filters the expanded Sicily pieces, not the parent modular set', async () => {
    renderProductsAt('/en/products?cat=lounge&collection=sicily&type=pouf')
    expect(await screen.findByRole('heading', { name: 'Sicily Ottoman', exact: true })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Sicily Centre Module', exact: true })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters', exact: true }))
    expect(await pieces('Sicily')).toEqual(expect.arrayContaining(Object.values(sicilyPartNames).map(([name]) => name)))
  })
  it('keeps Duna visible in Lounge and delists Macau', async () => {
    renderProductsAt('/en/products?cat=lounge')
    const product = await screen.findByRole('heading', { name: 'Duna Lounge Set', exact: true })
    expect(screen.queryByRole('heading', { name: 'Macau Lounge', exact: true })).toBeNull()
    fireEvent.click(within(product).getByRole('link'))
    expect(await screen.findByRole('heading', { name: 'Duna Lounge Set', level: 1, exact: true })).toBeTruthy()
  })

  it('opens all the pieces of a collection from its card', async () => {
    renderProductsAt('/en/products?cat=lounge')
    fireEvent.click(await screen.findByRole('link', { name: 'Sicily', exact: true }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Sicily' })).toBeTruthy()
    expect(await pieces('Sicily')).toEqual(['Sicily Modular Sofa with Ottoman', ...Object.values(sicilyPartNames).map(([name]) => name)].sort())
  })

  it('shows applied filters separately and clears only the chosen filter', async () => {
    renderProductsAt('/en/products?cat=lounge&type=armchair&subcat=aluminium')
    const active = await screen.findByRole('group', { name: 'Applied filters' })
    expect(screen.queryByRole('combobox', { name: 'Product type' })).toBeNull()
    fireEvent.click(within(active).getByRole('button', { name: /^Remove filter: .*Armchairs$/ }))
    expect(within(active).queryByRole('button', { name: /^Remove filter: .*Armchairs$/ })).toBeNull()
    expect(within(active).getByRole('button', { name: /^Remove filter: .*Aluminium$/ })).toBeTruthy()
    fireEvent.click(within(active).getByRole('button', { name: 'Clear filters', exact: true }))
    expect(screen.queryByRole('group', { name: 'Applied filters' })).toBeNull()
  })

  it('keeps the toolbar right after the dining tabs, which share one line', async () => {
    renderProductsAt('/en/products?cat=dining')
    const tabs = await screen.findByRole('navigation', { name: 'Piece type' })
    expect(tabs.nextElementSibling.className).toBe('catalogue-controls')
  })

  it('opens inline filters, applies a selection immediately and returns focus on Escape', async () => {
    renderProductsAt('/en/products?cat=lounge');
    const trigger = await screen.findByRole('button', { name: 'Filters', exact: true });
    expect(screen.queryByRole('combobox', { name: 'Product type' })).toBeNull();
    fireEvent.click(trigger);
    const type = screen.getByRole('combobox', { name: 'Product type' });
    expect(type.closest('.catalogue-bar')).toBe(trigger.closest('.catalogue-bar'));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.change(type, { target: { value: 'armchair' } });
    expect(screen.getByRole('button', { name: /^Remove filter: .*Armchairs$/ })).toBeTruthy();
    type.focus();
    fireEvent.keyDown(type, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(screen.queryByRole('combobox', { name: 'Product type' })).toBeNull();
  })

  it('filters a collection on the category grid without navigating to its editorial page', async () => {
    renderProductsAt('/en/products?cat=lounge&family=berlin')
    expect(await screen.findByRole('button', { name: /^Remove filter: .*Berlin$/ })).toBeTruthy()
    // The filter of a category keeps to that category. The page of the collection has the other pieces too.
    expect(titles().length).toBeGreaterThan(3)
    expect(collectionOf('Berlin')).toEqual(expect.arrayContaining(titles()))
    expect(screen.getByRole('heading', { name: 'Lounge', level: 1 })).toBeTruthy()
  })

  it.each(['macau-lounge', 'barcelona'])('answers old %s collection links with the collections there are', async (collection) => {
    renderProductsAt(`/en/products?cat=lounge&collection=${collection}`)
    expect(await screen.findByText(/no longer available/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Berlin' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: /macau|barcelona/i })).toBeNull()
  })
  it('returns the product rather than an intermediary collection card for singleton searches', async () => {
    renderProductsAt('/en/products?q=Duna')
    expect(await screen.findByRole('heading', { name: 'Duna Lounge Set', exact: true })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Matching collection' })).toBeNull()
  })
  it.each(['berlin', 'berlin-modular'])('opens %s with its white Lead Chiné picture, without a film', async (collection) => {
    renderProductsAt(`/en/products?cat=lounge&collection=${collection}`)
    expect(await pieces('Berlin')).toEqual(collectionOf('Berlin'))
    expect(document.querySelector('.collection-photo video')).toBeNull()
    expect(document.querySelector('.collection-photo img').getAttribute('src')).toBe('/product-images/collection-covers/berlin-v2.webp')
  })

  it.each([
    '/en/products?cat=dining&collection=florida',
    '/en/products?cat=lounge&collection=florida',
    '/en/products?cat=dining&collection=florida-dining',
    '/en/product/local-product-76d9292a9635',
  ])('opens the one Florida piece, with the film of the collection, from %s', async (path) => {
    renderProductsAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: 'Florida Dining Table' })).toBeTruthy()
    expect(document.querySelector('.catalogue-product-film source').getAttribute('src')).toBe('/videos/florida-collection-hero.mp4')
  })

  it.each([
    ['florida-dining', 2],
  ])('keeps reference finishes, not hover settings, in the gallery for %s', async (id, count) => {
    renderProductsAt(`/en/product/${id}`)
    const gallery = await screen.findByRole('region', { name: 'Product gallery' })
    expect(within(gallery).getAllByRole('button', { name: /^Open photo / })).toHaveLength(count)
    expect(within(gallery).queryAllByRole('button', { name: /^View photo / })).toHaveLength(count > 1 ? count : 0)
    expect(gallery.querySelector('img[src$="-minimal.webp"]')).toBeNull()
  })

  it('uses the white Bali cover on the card of the collection', async () => {
    renderProductsAt('/en/products?cat=lounge&browse=collections')
    const card = (await screen.findByRole('link', { name: 'Bali', exact: true })).closest('article')
    expect(card.querySelector('img').getAttribute('src')).toBe('/product-images/collection-covers/bali.webp')
  })
  it('keeps individual product cards on white without old lifestyle swaps or shrinking transforms', async () => {
    renderProductsAt('/en/products?q=Miami%20Sofa&cat=lounge')
    const cards = await screen.findAllByRole('article')
    expect(screen.queryByRole('button', { name: 'View in setting' })).toBeNull()
    for (const card of cards) {
      expect(card.classList.contains('product-white-card')).toBe(true)
      expect(card.querySelector('.rd-product-image-hero')).toBeNull()
      expect(card.querySelector('.rd-product-media img').getAttribute('src')).toContain('/studio/miami-lead-chine-v5.webp')
      expect(card.querySelector('.rd-product-media img').style.transform).toBe('')
    }
  })

  it.each([
    ['bali-lounge-2', 'Bali Lounge Armchair & Footstool', ['/catalog/bali-lounge-2/', '/terrace/']],
    ['bali', 'Bali Sun Lounger', ['/catalogue-white/', '/catalog/bali/', '/terrace/']],
  ])('opens the curated product page for %s', async (id, name, others) => {
    renderProductsAt(`/en/product/${id}`)
    expect(await screen.findByRole('heading', { level: 1, name })).toBeTruthy()
    const gallery = screen.getByRole('region', { name: 'Product gallery' })
    expect(within(gallery).getByRole('button', { name: /^Open full-size photo/ })).toBeTruthy()
    expect(within(gallery).getAllByRole('button', { name: /^Open photo / })).toHaveLength(1 + others.length)
    expect(gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain('/bali-reference-v2/')
    fireEvent.click(within(gallery).getByRole('button', { name: /^View photo 2\b/ }))
    expect(gallery.querySelector('.rd-desktop-main-image img').getAttribute('src')).toContain(others[0])
    expect(gallery.querySelector('img[src$="-minimal.webp"]')).toBeNull()
  })

  it('shows the product in its setting only after the pointer reaches a white card', async () => {
    renderProductsAt('/en/products?cat=lounge&type=armchair')
    const title = await screen.findByRole('heading', { name: 'Berlin Armchair · White Frame' })
    const card = title.closest('article')
    expect(card.querySelector('.rd-product-media img').getAttribute('src')).not.toContain('/terrace/')
    expect(card.querySelector('.rd-product-ambient img')).toBeNull()
    fireEvent.pointerEnter(card)
    const ambient = card.querySelector('.rd-product-ambient img')
    expect(ambient.getAttribute('src')).toBe('/product-images/terrace/berlin-armchair-v2.webp')
    expect(ambient.getAttribute('alt')).toBe('')
    expect(card.querySelector('.rd-product-ambient').getAttribute('aria-hidden')).toBe('true')
  })

  it.each([
    ['the kitchen category', '/en/products?cat=kitchen'],
    ['a search', '/en/products?q=6%20burner'],
  ])('keeps kitchen cards on their white photo under the pointer in %s', async (place, url) => {
    renderProductsAt(url)
    const title = await screen.findByRole('heading', { name: /Teak Carbon Line Six-Burner Black Stainless Steel BBQ Cabinet with Ceramic Top$/ })
    expect(title).toBeTruthy()
    for (const card of screen.getAllByRole('article')) {
      fireEvent.pointerEnter(card)
      fireEvent.focusIn(card)
      expect(card.querySelector('.rd-product-ambient')).toBeNull()
      expect(card.querySelector('img[src*="/terrace/"]')).toBeNull()
    }
  })

  it('answers an address with a made-up category', async () => {
    renderProductsAt('/en/products?cat=constructor&q=sofa')
    expect(await screen.findByRole('heading', { level: 1 })).toBeTruthy()
  })

  it('shows the whole Sicily set on its card and first on its page, and one module under the pointer', async () => {
    renderProductsAt('/en/products?cat=lounge&subcat=upholstered')
    const title = await screen.findByRole('heading', { name: 'Sicily Modular Set' })
    const card = title.closest('article')
    expect(card.querySelector('.rd-product-media img').getAttribute('src')).toBe('/product-images/collection-covers/sicily-v3.webp')
    fireEvent.pointerEnter(card)
    expect(card.querySelector('.rd-product-ambient img').getAttribute('src')).toBe('/product-images/studio/base-sicily.webp')
    cleanup()
    renderProductsAt('/en/product/sicily-modular-set')
    const thumbs = within(await screen.findByRole('region', { name: 'Product gallery' })).getAllByRole('button', { name: /^View photo / })
    expect(thumbs).toHaveLength(5)
    expect(thumbs[0].getAttribute('aria-pressed')).toBe('true')
    expect(thumbs[0].querySelector('img').getAttribute('src')).toBe('/product-images/collection-covers/sicily-v3.webp')
    expect(thumbs[4].querySelector('img').getAttribute('src')).toBe('/product-images/terrace/sicily-modular-set-v4.webp')
  })

  it('keeps the Sicily set cover separate from its fabric previews and opens each chosen module at the top', async () => {
    renderProductsAt('/en/product/sicily-modular-set?fabric=002')
    const gallery = await screen.findByRole('region', { name: 'Product gallery' })
    const thumbs = within(gallery).getAllByRole('button', { name: /^View photo / })
    expect(thumbs[1].getAttribute('aria-pressed')).toBe('true')
    expect(thumbs[1].querySelector('img').getAttribute('src')).toContain('/studio/sicily-lungo-002')
    fireEvent.click(thumbs[0])
    expect(screen.queryByRole('group', { name: 'Fabric colour' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Choose a piece to see its fabrics' }).hash).toBe('#collection-pieces')
    expect(thumbs[0].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(thumbs[1])
    fireEvent.click(screen.getByRole('button', { name: 'Lead Chiné' }))
    expect(thumbs[1].getAttribute('aria-pressed')).toBe('true')
    expect(thumbs[1].querySelector('img').getAttribute('src')).toContain('/studio/sicily-lead-chine')
    const related = screen.getByRole('link', { name: /Sicily Ottoman/ })
    window.scrollTo.mockClear()
    fireEvent.click(related)
    expect(await screen.findByRole('heading', { level: 1, name: 'Sicily Ottoman' })).toBeTruthy()
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('keeps Bali product cards on white until the pointer reaches them', async () => {
    renderProductsAt('/en/products?cat=sunlounger')
    await screen.findByRole('heading', { name: 'Bali Sun Lounger' })
    for (const card of screen.getAllByRole('article')) {
      expect(card.classList.contains('product-white-card')).toBe(true)
      expect(card.querySelector('.rd-product-image-hero')).toBeNull()
      expect(within(card).queryByRole('button', { name: 'View in setting' })).toBeNull()
    }
  })

  it('keeps retired Bali links useful by opening the corrected collection', async () => {
    renderProductsAt('/en/product/local-product-curated-bali-modular-sofa-taupe')
    expect(await pieces('Bali')).toEqual(collectionOf('Bali'))
  })

  it('counts the whole Bali family when searching the collection', async () => {
    renderProductsAt('/en/products?q=Bali')
    expect(await screen.findByRole('button', { name: /^All\s*3$/ })).toBeTruthy()
    expect(within(screen.getByRole('region', { name: 'Matching collection' })).getByText('3 products · Open collection')).toBeTruthy()
  })

  it('normalizes the ottoman image scale against the other Sicily pieces', async () => {
    renderProductsAt('/en/products?cat=lounge&type=pouf')
    const heading = await screen.findByRole('heading', { name: 'Sicily Ottoman' })
    const card = heading.closest('article')

    expect(card.classList.contains('image-scale-adjusted')).toBe(false)
    expect(card.querySelector('img').getAttribute('src')).toContain('/cards-white-v1/sicily-ottoman.webp')
  })
})
