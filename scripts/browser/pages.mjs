// The pages check-browser.mjs opens, in both languages, on a phone and on a computer.
// `check` can add what has to be true on that page: expect(condition, 'what is wrong').
export const pages = [
  { name: 'home', path: '' },
  { name: 'lounge', path: 'products/lounge/' },
  { name: 'dining', path: 'products/dining/' },
  { name: 'kitchens', path: 'products/outdoor-kitchens/' },
  { name: 'sicily', path: 'product/sicily-modular-set/' },
  { name: 'glatz product', path: 'product/glatz-castello-pro/' },
  { name: 'search', path: 'products/?q=dining' },
  { name: 'materials', path: 'fabric-library/' },
  { name: 'my terrace', path: 'favorites/' },
  { name: 'contact', path: 'contact/' },
]
