import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import App from '../App'
import ImageArchive from '../components/ImageArchive'
import { isIllustration } from '../data/illustratedPhotos'
import { inspirationSets } from '../data/inspirationSets'
import { publicSearchProducts } from '../data/productCatalog'
import { productSlug } from '../utils/productSlugs'

// jsdom has no modal dialogs.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterAll(() => {
  delete HTMLDialogElement.prototype.showModal
  delete HTMLDialogElement.prototype.close
})
afterEach(cleanup)

it.each(['en', 'pt'])('names the selected pieces as the catalogue does in %s', async lang => {
  render(<MemoryRouter initialEntries={[`/${lang}/images`]}><App /></MemoryRouter>)
  const region = await screen.findByRole('region', { name: /Selected settings|Ambientes selecionados/ })
  const links = within(region).getAllByRole('link')
  expect(links).toHaveLength(6)
  for (const link of links) {
    const product = publicSearchProducts.find(({ id }) => link.getAttribute('href').endsWith(`/product/${productSlug(id)}/`))
    expect(within(link).getByRole('heading').textContent).toBe((lang === 'pt' && product.ptName) || product.name)
    // An illustration says so; the photographs come first.
    const illustration = link.querySelector('img').getAttribute('src').includes('/terrace/')
    expect(link.textContent.includes(lang === 'pt' ? 'Ilustração IA' : 'AI illustration')).toBe(illustration)
    if (illustration) expect(links.slice(-3)).toContain(link)
    // The parasols are furniture of another maker and have a page of their own.
    expect(product.category).not.toBe('shade')
    expect(link.querySelector('img').srcset).toMatch(/ (400|480)w/)
  }
  const photographs = links.map(link => link.querySelector('img').getAttribute('src'))
  expect(new Set(photographs).size).toBe(links.length)
  // The owner took the Luanda on the black rug off the site (25-12-2026).
  expect(photographs.join()).not.toContain('/catalog/luanda-2/')
  // The Berlin photograph is already the Lounge picture of the home and product pages.
  expect(photographs.join()).not.toContain('/photography/berlin')
})

it.each(['en', 'pt'])('shows each dining set with links to its pieces, at the place its old address leads to (%s)', async lang => {
  render(<MemoryRouter initialEntries={[`/${lang}/images`]}><App /></MemoryRouter>)
  const region = await screen.findByRole('region', { name: lang === 'pt' ? 'Conjuntos de jantar' : 'Dining sets' })
  expect(region.id).toBe('dining')
  const cards = within(region).getAllByRole('listitem')
  expect(cards.map(card => card.id)).toEqual(inspirationSets.map(({ id }) => productSlug(id)))
  cards.forEach((card, index) => {
    const { name, ptName, image, pieces } = inspirationSets[index]
    expect(within(card).getByRole('heading').textContent).toBe(lang === 'pt' ? ptName : name)
    expect(card.querySelector('img').getAttribute('src')).toBe(image)
    expect(card.textContent.includes(lang === 'pt' ? 'Ilustração IA' : 'AI illustration')).toBe(image.includes('/terrace/') || isIllustration(image))
    expect(card.querySelector('img').srcset).toMatch(/ (400|480)w/)
    const links = within(card).getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])
    // A set whose pieces are not all on the site can be asked for whole.
    if (pieces.length < 2) {
      const [text, address] = links.pop()
      // Heard on its own, each of these links says which set it is for.
      const ask = `${lang === 'pt' ? 'Pedir proposta' : 'Request a proposal'}: ${lang === 'pt' ? ptName : name}`
      expect(within(card).getByRole('link', { name: ask }).getAttribute('href')).toBe(address)
      expect(text).toBe(lang === 'pt' ? 'Pedir proposta' : 'Request a proposal')
      expect(address).toMatch(new RegExp(`^/${lang}/contact/?\\?`))
      expect(new URL(address, 'https://statusconcept.site').searchParams.get('product')).toBe(name)
    }
    expect(links)
      .toEqual(pieces.map(piece => [lang === 'pt' ? piece.ptName : piece.name, `/${lang}/product/${productSlug(piece.id)}/${piece.query || ''}`]))
  })
})

it.each([
  ['/en/products/dining/?type=sets', 'dining'], ['/pt/products?cat=dining&type=dining-set', 'dining'],
  ['/en/product/zanzibar-dining-set-teak-table/', 'dining'], ['/pt/product/bern/', 'bern'],
  ['/en/product/bella-dining-table-armchairs/?finish=dark-dark', 'bella-dining-table-armchairs'],
])('goes from %s to its place on the page', async (address, place) => {
  const seen = []
  Element.prototype.scrollIntoView = function () { seen.push(this.id) }
  render(<MemoryRouter initialEntries={[address]}><App /></MemoryRouter>)
  await screen.findByRole('region', { name: /Dining sets|Conjuntos de jantar/ }, { timeout: 15000 })
  await waitFor(() => expect(seen).toContain(place))
  delete Element.prototype.scrollIntoView
}, 20000)

it('goes to the dining sets again with the same link, and stays where it is with the other language', async () => {
  const seen = []
  Element.prototype.scrollIntoView = function () { seen.push(this.id) }
  const router = createMemoryRouter([{ path: '*', element: <App /> }], { initialEntries: ['/en/images/#dining'] })
  render(<RouterProvider router={router} />)
  await screen.findByRole('region', { name: 'Dining sets' }, { timeout: 15000 })
  await waitFor(() => expect(seen).toEqual(['dining']))
  await act(() => router.navigate('/en/images/#dining', { replace: true }))
  await waitFor(() => expect(seen).toEqual(['dining', 'dining']))
  await act(() => router.navigate('/pt/images/#dining', { replace: true }))
  await screen.findByRole('region', { name: 'Conjuntos de jantar' })
  expect(seen).toHaveLength(2)
  delete Element.prototype.scrollIntoView
}, 20000)

it.each([
  ['en', 'dra5000', 'Teak Kitchen with Six-Burner Barbecue and Single Fridge', 'Open'],
  ['pt', 'dra5000', 'Cozinha em teca com churrasqueira de seis queimadores e frigorífico simples', 'Abrir'],
  ['pt', 'frigorifico simples', 'Cozinha em teca com churrasqueira de seis queimadores e frigorífico simples', 'Abrir'],
])('titles a photograph by what it shows in %s when searching for %s', async (lang, query, title, open) => {
  render(<ImageArchive pt={lang === 'pt'} />)
  fireEvent.change(await screen.findByRole('searchbox'), { target: { value: query } })
  const titles = () => [...document.querySelectorAll('.images-grid h2')].map(heading => heading.textContent)
  await waitFor(() => expect(titles()).toContain(title))
  expect(titles().filter(text => !text || /^(?:dsc|dra\d)/i.test(text))).toEqual([])
  fireEvent.click(screen.getAllByRole('button', { name: `${open} ${title}` })[0])
  expect((await screen.findByRole('dialog', { name: title })).querySelector(`img[alt="${title}"]`)).toBeTruthy()
})

it('shows every photograph again when the chosen letter does not exist in the other language', async () => {
  const { rerender } = render(<ImageArchive pt={false} />)
  fireEvent.click(await screen.findByRole('button', { name: 'W' }))
  await waitFor(() => expect(document.querySelector('.images-grid h2').textContent).toMatch(/^W/))
  rerender(<ImageArchive pt />)
  await screen.findByRole('group', { name: 'Filtrar por letra' })
  await waitFor(() => expect(document.querySelectorAll('.images-grid h2').length).toBeGreaterThan(10))
})

it('loads the archive in batches and resets the batch when filtering', () => {
  render(<ImageArchive pt={false} />)
  const gallery = screen.getByRole('region', { name: 'Image gallery' })
  expect(within(gallery).getAllByRole('article')).toHaveLength(36)
  fireEvent.click(screen.getByRole('button', { name: 'Load more images' }))
  expect(within(gallery).getAllByRole('article')).toHaveLength(72)
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Sicily' } })
  expect(within(gallery).getAllByRole('article').length).toBeLessThanOrEqual(36)
})
