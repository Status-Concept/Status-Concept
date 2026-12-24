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
  {
    name: 'kitchens', path: 'products/outdoor-kitchens/',
    async check(page, { expect }) {
      // On a phone the lists are inside the closed filter panel; they work the same.
      const names = `[...document.querySelectorAll('article h2')].map(title => title.textContent)`
      for (const [type, word] of [['fridge', 'fridge|frigor'], ['sink', 'sink|lava-loi'], ['bbq', 'burner|barbecue|bbq|sear|queimador|grelh|kamado']]) {
        await page.evaluate(`(() => {
          const list = [...document.querySelectorAll('select')].find(select => [...select.options].some(option => option.value === '${type}'))
          list.value = '${type}'
          list.dispatchEvent(new Event('change', { bubbles: true }))
        })()`)
        const right = await page.waitFor(`location.search.includes('subcat=${type}') && ${names}.length > 0 && ${names}.every(name => /${word}/i.test(name))`)
        expect(right, `choosing ${type} shows other kitchen modules`)
      }
    },
  },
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
  {
    name: 'search', path: 'products/?q=dining',
    async check(page, { expect }) {
      expect(await page.waitFor(`document.querySelectorAll('article').length > 15`), 'searching "dining" does not show the dining pieces')
      // The search at the top: the products come with the collection or category, not in its place.
      await page.evaluate(`document.querySelector('.header-search-trigger').click()`)
      expect(await page.waitFor(`Boolean(document.querySelector('#site-search-input'))`), 'the search did not open')
      for (const [word, least] of [['dining', 6], ['oxford', 3], ['corda', 4], ['refeições', 6]]) {
        await page.evaluate(`(() => {
          const input = document.querySelector('#site-search-input')
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '${word}')
          input.dispatchEvent(new Event('input', { bubbles: true }))
        })()`)
        expect(await page.waitFor(`document.querySelectorAll('.site-search-product-grid [role=option]').length >= ${least}`), `the search for "${word}" hides its products`)
      }
    },
  },
  { name: 'materials', path: 'fabric-library/' },
  { name: 'my terrace', path: 'favorites/' },
  { name: 'contact', path: 'contact/' },
]
