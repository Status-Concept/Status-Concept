import { existsSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { collectionScenes } from '../data/collectionCovers'
import { publicSearchProducts } from '../data/productCatalog'
import { getProductFacets } from '../data/productTaxonomy'
import { terraceScene } from '../data/terraceScenes'
import { ambientPhoto } from '../utils/productList'
import { productThumbnail } from '../utils/productThumbnail'

afterEach(cleanup)

const open = async path => {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  return screen.findAllByRole('article', {}, { timeout: 30000 })
}
const names = cards => cards.map(card => within(card).getByRole('heading').textContent)
const tabs = () => within(document.querySelector('.type-tabs')).getAllByRole('link')
const current = () => tabs().filter(tab => tab.getAttribute('aria-current')).map(tab => tab.textContent)
const product = id => publicSearchProducts.find(item => item.id === id)
const ofType = type => publicSearchProducts.filter(item => {
  const facets = getProductFacets(item)
  return facets.category === 'sunlounger' && facets.productType.includes(type)
}).map(({ name }) => name).sort()

describe('the tabs of the sun loungers', () => {
  it('has one for the sun loungers and one for the daybeds, and keeps each together in the whole list', async () => {
    const all = names(await open('/en/products/sun-loungers/'))
    expect(tabs().map(tab => tab.textContent)).toEqual(['All pieces', 'Sun loungers', 'Daybeds'])
    expect(current()).toEqual(['All pieces'])
    const [loungers, daybeds] = [ofType('sun-lounger'), ofType('day-bed')]
    expect(daybeds.length).toBeGreaterThan(1)
    expect(all.slice(0, loungers.length).sort()).toEqual(loungers)
    expect(all.slice(loungers.length).sort()).toEqual(daybeds)
    fireEvent.click(tabs().at(-1))
    expect(names(await screen.findAllByRole('article')).sort()).toEqual(daybeds)
    expect(current()).toEqual(['Daybeds'])
  }, 40000)

  it('opens on the daybeds from the links that call them beds, in Portuguese too', async () => {
    const shown = await open('/pt/products/sun-loungers/?type=bed')
    expect(shown).toHaveLength(ofType('day-bed').length)
    expect(tabs().map(tab => tab.textContent)).toEqual(['Todas', 'Espreguiçadeiras', 'Camas de exterior'])
    expect(current()).toEqual(['Camas de exterior'])
  }, 40000)
})

it('lists the Snooze with the lounge pieces', () => {
  expect(getProductFacets(product('snooze-emu'))).toMatchObject({ category: 'lounge', productType: ['armchair'] })
})

describe('the picture under the pointer', () => {
  it('is on the card of every collection, and shows a piece of that collection', async () => {
    await open('/en/products/lounge/')
    const cards = [...document.querySelectorAll('.rd-card-link[href*="collection="]')].map(link => link.closest('article'))
    expect(cards.length).toBeGreaterThan(5)
    for (const card of cards) {
      const name = within(card).getByRole('heading').textContent
      expect(card.querySelector('.rd-product-ambient'), name).toBeTruthy()
      fireEvent.pointerEnter(card)
      expect(card.querySelector('.rd-product-ambient img').getAttribute('src'), name).toMatch(/^\/product-images\/terrace\//)
    }
    for (const [key, scene] of collectionScenes) {
      expect(scene, key).toMatch(/^\/product-images\/terrace\//)
      expect(existsSync('public' + scene), key).toBe(true)
    }
  }, 40000)

  it('shows a table or a chair with its own setting, or with the set it was photographed in', () => {
    const renoBar = terraceScene('local-product-c014dbcbcb5b')
    expect(ambientPhoto(product('local-product-3bc4a92b4f03'))).toBe(renoBar)
    expect(ambientPhoto(product('bella-dining-table'))).toBe(terraceScene('local-product-951bb7c63b93'))
    const laguna = terraceScene('local-product-7bd1a805d19d')
    expect(ambientPhoto(product('laguna-dining-table'))).toBe(laguna)
    // Two cards of the same list never show the same photograph.
    for (const id of ['bella-dining-armchair', 'reno-bar-chair', 'reno-dining-chair']) expect(ambientPhoto(product(id)), id).toBe('/product-images/terrace/' + id + '.webp')
    expect(ambientPhoto(product('tahiti-coffee-table'))).toBe(terraceScene('tahiti-2'))
  })

  it('shows both bar tables with their chairs, on white and in the setting', () => {
    expect(productThumbnail(product('bora-bora-slim'))).toBe('/product-images/list-covers/bora-bora-slim-v3.webp')
    expect(productThumbnail(product('local-product-3bc4a92b4f03'))).toBe('/product-images/list-covers/local-product-3bc4a92b4f03-v2.webp')
    expect(ambientPhoto(product('bora-bora-slim'))).toBe(terraceScene('bora-bora-slim'))
    // Not in that setting, where the chair has wooden legs and a plain fabric.
    expect(ambientPhoto(product('bora-bora-bar-chair'))).toBe(terraceScene('bora-bora-bar-chair'))
  })
})
