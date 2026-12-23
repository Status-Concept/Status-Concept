// The pages check-browser.mjs opens, in both languages, on a phone and on a computer.
// `check` can add what has to be true on that page: expect(condition, 'what is wrong').
export const pages = [
  { name: 'home', path: '' },
  {
    name: 'lounge', path: 'products/lounge/',
    async check(page, { expect, width }) {
      const card = `[...document.querySelectorAll('article')].find(card => card.querySelector('a[href*="/product/sicily-modular-set"]'))`
      expect((await page.evaluate(`${card}?.querySelector('.rd-product-media img')?.currentSrc`))?.includes('sicily-v3'), 'the Sicily card does not show the whole set')
      if (width < 1000) return
      await page.evaluate(`${card}.scrollIntoView({ block: 'center', behavior: 'instant' })`)
      await page.hover(`${card}.querySelector('.rd-product-media')`)
      expect(await page.waitFor(`${card}.querySelector('.rd-product-ambient img')?.currentSrc.includes('base-sicily')`), 'the Sicily card does not show one module under the pointer')
    },
  },
  { name: 'dining', path: 'products/dining/' },
  { name: 'kitchens', path: 'products/outdoor-kitchens/' },
  {
    name: 'sicily', path: 'product/sicily-modular-set/',
    async check(page, { expect, width }) {
      expect(await page.evaluate(`document.querySelector('.rd-thumb.active')?.currentSrc.includes('sicily-v3')`), 'the page does not open on the whole set')
      await page.evaluate(`document.querySelector('.related-link').scrollIntoView({ block: 'center', behavior: 'instant' })`)
      expect(await page.evaluate('scrollY > 300'), 'the page did not scroll down to the modules')
      await page.evaluate(`document.querySelector('.related-link').click()`)
      expect(await page.waitFor(`location.search.includes('part=') && scrollY === 0`), 'a module opens at the bottom of the page')
      if (width < 1000) expect(await page.evaluate('document.documentElement.scrollWidth') <= width, 'the module page is wider than the screen')
    },
  },
  { name: 'glatz product', path: 'product/glatz-castello-pro/' },
  { name: 'search', path: 'products/?q=dining' },
  { name: 'materials', path: 'fabric-library/' },
  { name: 'my terrace', path: 'favorites/' },
  { name: 'contact', path: 'contact/' },
]
