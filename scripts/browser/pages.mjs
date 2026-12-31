// The pages check-browser.mjs opens, in both languages, on a phone and on a computer.
// `check` can add what has to be true on that page: expect(condition, 'what is wrong'). `widths` asks for other screens.
export const pages = [
  {
    name: 'home', path: '',
    async beforeScroll(page) {
      // Check the rendered hit area, including any invisible button pseudo-elements.
      const photoIsPassive = await page.evaluate(`(() => {
        const area = document.querySelector('.home-hero-slides').getBoundingClientRect()
        const target = document.elementFromPoint(area.left + area.width / 2, area.top + area.height / 2)
        return target && !target.closest('button, a') && getComputedStyle(target).cursor !== 'pointer'
      })()`)
      if (!photoIsPassive) throw new Error('The carousel photo acts like a button')
      // Focus between pointerdown and click must not move the link away from the pointer.
      const stable = await page.evaluate(`(() => {
        const cards = document.querySelectorAll('#home-categories .home-category')
        return cards.length >= 2 && [...cards].slice(0, 2).every(card => {
          const before = card.getBoundingClientRect()
          card.focus({ preventScroll: true })
          const after = card.getBoundingClientRect()
          card.blur()
          return before.left === after.left && before.right === after.right
        })
      })()`)
      if (!stable) throw new Error('A catalogue link moves when it receives focus during its entrance')
    },
  },
  {
    name: 'lounge', path: 'products/lounge/',
    // A collection is one card. It opens on the whole set, then shows the piece the visitor chooses.
    async check(page, { expect }) {
      const card = `[...document.querySelectorAll('article')].find(card => card.querySelector('a[href*="collection=sicily"]'))`
      expect((await page.evaluate(`${card}?.querySelector('.rd-product-media img')?.currentSrc`))?.includes('sicily-v3'), 'the Sicily card does not show the whole set')
      await page.evaluate(`${card}?.querySelector('a').click()`)
      const photo = `document.querySelector('.collection-photo img')?.currentSrc`
      expect(await page.waitFor(`${photo}?.includes('sicily-v3')`), 'the Sicily collection does not open on the whole set')
      await page.evaluate(`document.querySelector('.collection-pieces a')?.click()`)
      expect(await page.waitFor(`location.search.includes('piece=') && ${photo} && !${photo}.includes('sicily-v3')`), 'choosing a piece of the Sicily collection does not show it')
      const swatches = `[...document.querySelectorAll('.fabric-picker .fabric-texture img')]`
      expect(await page.waitFor(`${swatches}.length === 3 && ${swatches}.every(img => img.naturalWidth && img.width >= 44 && img.height >= 44)`),
        'the three fabric samples must be loaded and big enough to tap')
      await page.evaluate(`document.querySelector('.fabric-picker button[title="Lead Chiné"]')?.click()`)
      const photos = `[...document.querySelectorAll('.collection-photo > div img, .fabric-strip a img')]`
      expect(await page.waitFor(`${photos}.length === 5 && ${photos}.every(img => img.currentSrc.includes('lead-chine') && img.complete && img.naturalWidth)
        && !document.querySelector('.piece-cover')`), 'the main Sicily photo and all four pieces must change fabric together')
      await page.evaluate(`document.querySelector('.fabric-strip a[href*="sicily-centre-module"]')?.click()`)
      expect(await page.waitFor(`${photo}?.includes('sicily-centre-lead-chine') && document.querySelector('.collection-open')?.href.includes('fabric=3756')`),
        'a new module must keep the fabric in the photo and the detail link')
    },
  },
  {
    name: 'narrow list', path: 'products/dining/?brand=able&sort=name', widths: [320, 360],
    // The bar of a list hides what does not fit, so the page is not wider: each control has to be inside the bar. A filter
    // and the longest name of the order leave it the least room.
    async check(page, { expect, width }) {
      const outside = selector => page.evaluate(`[...document.querySelectorAll('${selector}')].map(item => [item, item.getBoundingClientRect()])
        .filter(([, box]) => box.width && (box.left < 0 || box.right > ${width})).map(([item]) => item.className || item.tagName).join(', ')`)
      expect(await page.evaluate(`document.querySelectorAll('.catalogue-bar select, .catalogue-bar button').length > 1`), 'the bar of the list has no controls')
      const cut = await outside('.catalogue-bar select, .catalogue-bar button')
      expect(!cut, `the bar of the list is cut: ${cut}`)
      expect(await page.evaluate(`(bar => Math.round(bar.querySelector('select').getBoundingClientRect().right - bar.getBoundingClientRect().right))(document.querySelector('.catalogue-bar'))`) <= 0, 'the order of the list ends after its bar')
      // The panel is there once the filters are open.
      await page.evaluate(`document.querySelector('.catalogue-filter-trigger').click()`)
      expect(await page.waitFor(`Boolean(document.querySelector('.catalogue-more summary'))`), 'the open filters bring no "More"')
      await page.evaluate(`document.querySelector('.catalogue-more summary').click()`)
      expect(await page.evaluate(`document.querySelector('.catalogue-more').open`), 'the panel of the bar does not open')
      await page.sleep(400)
      const panel = await outside('.catalogue-more, .catalogue-more *')
      expect(!panel, `the panel of the bar is cut: ${panel}`)
    },
  },
  {
    name: 'collection', path: 'products/dining/?collection=laguna',
    async check(page, { expect }) {
      expect(await page.evaluate(`document.querySelector('h1').textContent`) === 'Laguna', 'the collection does not say its name')
      expect(await page.waitFor(`document.querySelector('.collection-photo img')?.currentSrc.includes('laguna-dining-set')`), 'the collection does not open on its pieces together')
    },
  },
  // Use the available page area at 100% zoom, excluding the browser and OS toolbars.
  ...[[1890, 911, 4], [1366, 660, 4], [390, 844, 2], [320, 568, 2]].map(([width, height, columns]) => ({
    name: 'collection first row',
    path: width === 320 ? 'products/dining/?collection=bora-bora&piece=bora-bora-slim'
      : 'products/lounge/?collection=luanda&piece=luanda&fabric=3756',
    widths: [width], height,
    async check(page, { expect }) {
      const visible = `(async () => {
        await document.fonts.ready
        const items = [...document.querySelectorAll('.fabric-strip a')].slice(0, ${columns})
        const limit = document.querySelector('.cookie-banner')?.getBoundingClientRect().top ?? innerHeight
        const inView = element => {
          const box = element?.getBoundingClientRect()
          return box?.width > 0 && box.height > 0 && box.top >= 0 && box.bottom <= limit &&
            box.left >= 0 && box.right <= innerWidth
        }
        return inView(document.querySelector('.fabric-strip-title')) && items.length === ${columns} &&
          items.every(item => inView(item.querySelector('img')) && inView(item.querySelector('span')))
      })()`
      if (width > 320) expect(await page.evaluate(visible), 'the cookie notice covers the first row of pieces')
      await page.evaluate("document.querySelector('.cookie-actions button')?.click()")
      expect(await page.waitFor(visible), 'the first row of the collection, including its captions, must fit without scrolling')
    },
  })),
  {
    name: 'collection with a piece', path: 'products/lounge/?collection=antigua&piece=antigua-canvas',
    async check(page, { expect }) {
      const inSight = `(() => {
        const item = document.querySelector('.collection-pieces [aria-current="true"]')?.getBoundingClientRect()
        return Boolean(item) && item.left >= 0 && item.right <= innerWidth
      })()`
      expect(await page.waitFor(inSight), 'the chosen piece is not in sight among the others')
      expect(await page.evaluate(`document.querySelector('.collection-photo img')?.currentSrc.includes('antigua-canvas')`), 'the large picture is not the one of the chosen piece')
    },
  },
  {
    name: 'old set', path: 'product/bern/',
    // The sets are on Inspiration now: an old address has to end there, with its set on the screen.
    async check(page, { expect, lang, path }) {
      await page.evaluate(`location.replace(location.origin + '/${lang}/${path}')`)
      expect(await page.waitFor(`location.pathname === '/${lang}/images/' && location.hash === '#bern'`), 'the old address of a set does not end on Inspiration')
      expect(await page.waitFor(`(() => { const box = document.getElementById('bern')?.getBoundingClientRect(); return Boolean(box) && box.top >= -5 && box.top < innerHeight })()`), 'the set is not on the screen')
    },
  },
  {
    name: 'dining', path: 'products/dining/',
    // Choosing an order keeps the visitor in the list. On a phone the page runs without the newest functions.
    async check(page, { expect, lang }) {
      await page.evaluate(`(() => {
        const list = [...document.querySelectorAll('select')].find(select => [...select.options].some(option => option.value === 'name'))
        list.value = 'name'
        list.dispatchEvent(new Event('change', { bubbles: true }))
      })()`)
      expect(await page.waitFor(`location.search.includes('sort=name') && location.pathname`) === `/${lang}/products/dining/`, 'choosing an order leaves the list')
      expect(await page.evaluate(`document.querySelectorAll('article').length > 5`), 'the ordered list is empty')
    },
  },
  {
    name: 'loungers', path: 'products/sun-loungers/',
    async check(page, { expect, width }) {
      if (width < 1000) return
      await page.hover(`document.querySelector('article .rd-product-media')`)
      expect(await page.waitFor(`document.querySelector('article .rd-product-ambient img')?.currentSrc`), 'the first card does not show its setting under the pointer')
    },
  },
  {
    name: 'coffee tables', path: 'products/coffee-side-tables/',
    // A product opened from the middle of a list shows its top at once, not after a glide through the page.
    async check(page, { expect }) {
      await page.evaluate(`window.scrollTo({ top: 2000, behavior: 'instant' })`)
      await page.evaluate(`[...document.querySelectorAll('article a[href*="/product/"]')].at(-1).click()`)
      expect(await page.waitFor(`location.pathname.includes('/product/') && document.querySelector('.rd-product-panel') && 1`), 'the product does not open')
      expect(await page.evaluate('window.scrollY') === 0, 'the product does not open at its top')
    },
  },
  { name: 'shade', path: 'products/shade/' },
  { name: 'all products', path: 'products/' },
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
      await page.evaluate(`document.querySelector('#collection-pieces a').scrollIntoView({ block: 'center', behavior: 'instant' })`)
      expect(await page.evaluate('scrollY > 300'), 'the page did not scroll down to the modules')
      await page.evaluate(`document.querySelector('#collection-pieces a').click()`)
      expect(await page.waitFor(`location.search.includes('part=') && scrollY === 0`), 'a module opens at the bottom of the page')
      if (width < 1000) expect(await page.evaluate('document.documentElement.scrollWidth') <= width, 'the module page is wider than the screen')
    },
  },
  { name: 'glatz product', path: 'product/glatz-castello-pro/' },
  { name: 'glatz', path: 'glatz-parasols/' },
  { name: 'dining product', path: 'product/lisbon-dining-table/' },
  { name: 'lounger product', path: 'product/bali/?finish=double' },
  { name: 'kitchen product', path: 'product/teak-carbon-line-modular-outdoor-kitchen-add-on-double-shelf/' },
  {
    name: 'withdrawn product', path: 'product/jamaica-slim-able/',
    async check(page, { expect, pt }) {
      expect(await page.evaluate(`!document.querySelector('main a[href*="enquiry=1"], .rd-mobile-cta')`), 'a withdrawn product still asks for a proposal')
      expect(await page.waitFor(`document.querySelector('main').textContent.includes('${pt ? 'Já não faz parte' : 'No longer'}')`), 'the page does not say that the product was withdrawn')
    },
  },
  {
    name: 'old address', path: 'product/snooze-emu/',
    async check(page, { expect, lang }) {
      expect(await page.waitFor(`location.pathname === '/${lang}/product/snooze-deck-chair/'`), 'an old address does not open the product at the new one')
    },
  },
  { name: 'about', path: 'about/' },
  { name: 'plan your terrace', path: 'projects/' },
  { name: 'furniture care', path: 'after-care/' },
  { name: 'inspiration', path: 'images/' },
  { name: 'privacy', path: 'privacy/' },
  { name: 'cookies', path: 'cookies/' },
  { name: 'terms', path: 'terms/' },
  {
    name: 'not found', path: 'no-such-page/', missing: true,
    async check(page, { expect }) {
      expect(await page.evaluate(`document.querySelectorAll('main a[href]').length > 0`), 'the not-found page gives no way out')
    },
  },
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
  {
    name: 'planning Sicily', path: 'product/sicily-modular-set/', widths: [320, 375, 390, 430, 1440],
    async check(page, { expect, width }) {
      await page.evaluate(`(() => {
        document.querySelector('.cookie-banner button')?.click()
        document.querySelector('.sicily-plan summary').click()
        const add = document.querySelectorAll('.plan-options button')
        for (const i of [0, 1, 1, 2]) add[i].click()
        document.querySelector('.plan-area').scrollIntoView({ block: 'center', behavior: 'instant' })
      })()`)
      await page.waitFor("document.querySelectorAll('.plan-area button').length === 4")
      expect(await page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'the drawing overflows the screen')
      if (width < 600) {
        const { x, y, height } = await page.evaluate("document.querySelector('.plan-area button').getBoundingClientRect().toJSON()")
        for (const [type, dy] of [['touchStart', 0], ['touchMove', height], ['touchEnd', 0]]) {
          await page.call('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + height / 2, y: y + height / 2 + dy }] })
          await page.sleep(120)
        }
        await page.waitFor("document.querySelector('.sicily-plan [role=status]').textContent.includes('Y 110')")
      }
      await page.evaluate("document.querySelector('.plan-area button').focus()")
      for (const type of ['keyDown', 'keyUp']) {
        await page.call('Input.dispatchKeyEvent', { type, key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 })
      }
      await page.waitFor("document.querySelector('.sicily-plan [role=status]').textContent.includes('Y " + (width < 600 ? 115 : 5) + "')")
    },
  },
  {
    name: 'planning comparison', path: 'favorites/', widths: [320, 375, 390, 430, 1440],
    async check(page, { expect }) {
      // The runner gives each page its own disposable browser context.
      await page.evaluate(`localStorage.setItem('status_concept_favorites', JSON.stringify([
        { id: 'berlin-armchair' }, { id: 'sicily-centre-module' }, { id: 'duna' },
        { id: 'local-product-2c87b088d9e8', size: '284 cm' }
      ]))`)
      await page.goto(await page.evaluate('location.href'))
      await page.waitFor("!!document.querySelector('.compare-board summary')")
      await page.evaluate("document.querySelector('.compare-board summary').click(); document.querySelector('.compare-board input').click()")
      await page.waitFor("!document.querySelectorAll('.compare-board input')[3].disabled")
      await page.evaluate("document.querySelectorAll('.compare-board input')[3].click()")
      await page.waitFor("document.querySelector('.compare-pieces').textContent.includes('284 × 98')")
      expect(await page.evaluate(`document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector('.compare-pieces').scrollWidth <= document.querySelector('.compare-pieces').clientWidth`), 'the third piece is clipped')
      await page.call('Emulation.setEmulatedMedia', { media: 'print' })
      await page.waitFor("matchMedia('print').matches")
      // The button of the comparison prints the comparison. Any other way prints the list, open or not.
      expect(await page.evaluate("document.querySelector('.terrace-layout').offsetHeight > 0 && !document.querySelector('.compare-board').offsetHeight"), 'an open comparison takes the place of the printed list')
      await page.evaluate("window.print = () => {}; document.querySelector('.compare-board .page-print').click()")
      expect(await page.evaluate(`!document.querySelector('.terrace-layout').offsetHeight &&
        [...document.querySelectorAll('.compare-pieces section')].filter(n => n.offsetHeight > 0).length === 3`), 'print the comparison only')
      await page.evaluate("dispatchEvent(new Event('afterprint'))")
      expect(await page.evaluate("document.querySelector('.terrace-layout').offsetHeight > 0"), 'the regular print view disappeared')
    },
  },
  { name: 'my terrace', path: 'favorites/' },
  {
    name: 'edit terrace enquiry', path: 'products/dining/?seats=6', widths: [320, 375, 390, 430, 1440],
    async check(page, { expect }) {
      const click = async selector => {
        const node = 'document.querySelector(' + JSON.stringify(selector) + ')'
        await page.waitFor(node + ' != null')
        await page.evaluate(node + '.click()')
      }
      await click('a[href*="lisbon-dining-table"][href*="size=166"]')
      await page.waitFor("document.querySelector('.table-sizes button[aria-pressed=true]')?.textContent.includes('166')")
      await click('.terrace-save button')
      await click('.terrace-save a[href*="/favorites"]')
      await click('.terrace-tools button:last-child')
      await click('.terrace-change')
      // Click save in the same frame as the new option. It must not save the old size.
      await page.waitFor("!!document.querySelector('.edit-choice button')")
      await page.evaluate("document.querySelector('.table-sizes button:last-child').click(); document.querySelector('.edit-choice button')?.click()")
      await page.waitFor("document.querySelector('.terrace-line')?.textContent.includes('284 cm')")
      await click('aside a[href*="enquiry=1"]')
      await page.waitFor("document.querySelector('.enquiry-selection ul')?.textContent.includes('284 cm')")
      const review = await page.evaluate("document.querySelector('.enquiry-selection ul').textContent")
      expect(review.includes('2 ×') && !review.includes('166 cm'), 'the revised size or quantity was lost')
      expect(await page.evaluate("document.querySelector('#enquiry-message').value === ''"), 'the selection filled the personal message')
      expect(await page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'the review overflows the screen')
      // Stop here: never open an email client, WhatsApp or send an enquiry.
    },
  },
  { name: 'contact', path: 'contact/' },
]
