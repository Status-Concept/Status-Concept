import { expect, it } from 'vitest'
import { publicSearchProducts } from '../data/productCatalog'
import { pageProduct } from '../data/productPages'
import { isIllustration } from '../data/illustratedPhotos'
import { pagePictures } from '../data/pagePictures'
import { terraceScene } from '../data/terraceScenes'
import { chosenFinishes, productGallery } from '../utils/productGallery'
import { fabricCode } from '../utils/terrace'

const gallery = (id, query = '') => {
  const [product, params] = [pageProduct(id), new URLSearchParams(query)]
  return productGallery({ id, product, params, choice: chosenFinishes(id, product, params), activeImg: 0 })
}

it('shows the Oxford daybed without the parasol in the chosen fabric', () => {
  const plain = '/product-images/studio/base-oxford-daybed-v3.webp'
  const images = query => gallery('oxford', query).images
  expect(images('')[1]).toBe(plain)
  expect(images('fabric=' + fabricCode('Lead Chine'))[1]).toBe(plain)
  expect(images('fabric=' + fabricCode('Savane Whisper'))[1]).toBe('/product-images/studio/oxford-daybed-plain-savane-whisper-v7.webp')
})

it('opens the Gibraltar without the parasol, and keeps its photograph after it', () => {
  const [first, second] = gallery('gibraltar').images
  expect([first, isIllustration(first)]).toEqual(['/product-images/studio/base-gibraltar-v3.webp', true])
  expect([second.includes('gibraltar-original-v5'), isIllustration(second)]).toEqual([true, false])
})

it('shows photographs where a drawn picture did not match the piece', () => {
  for (const id of ['glatz-fortero-pro', 'glatz-palazzo-royal', 'glatz-vita-torna']) {
    const parasol = pageProduct(id)
    expect(publicSearchProducts.some(product => product.id === parasol.id), id).toBe(true)
    for (const image of parasol.images) expect(isIllustration(image), image).toBe(false)
  }
  for (const category of ['lounge', 'dining', 'coffee-side-tables', 'shade']) {
    const image = pagePictures['/products/' + category]
    expect([typeof image, isIllustration(image)], category).toEqual(['string', false])
  }
  for (const id of ['panama-sun-lounger', 'luanda-2', 'round-dining-table', 'local-product-26644af809e8']) expect(terraceScene(id), id).toBeUndefined()
})
