// Curated two-level Products nav: each category shows a short list of furniture
// types (its "subtitles"), not the full collection dump. Type links filter the
// catalogue via ?type=<value of the taxonomy>. Hand-authored — keep the types in
// sync with the catalogue so every leaf returns products. Accessories, Statues
// and Built-in Kitchens are left out until the catalogue has some: for the
// first two a test fails when it does.
export const PRODUCT_MENU = [
  {
    key: 'lounge',
    label: 'Lounge',
    to: '/products?cat=lounge',
    items: [
      { name: 'Sofas', to: '/products?cat=lounge&type=sofa' },
      { name: 'Corner & modular sofas', to: '/products?cat=lounge&type=modular' },
      { name: 'Lounge armchairs', to: '/products?cat=lounge&type=armchair' },
      { name: 'Poufs & footstools', to: '/products?cat=lounge&type=pouf' },
    ],
  },
  {
    key: 'dining',
    label: 'Dining',
    to: '/products?cat=dining',
    items: [
      { name: 'Dining chairs', to: '/products?cat=dining&type=chair' },
      { name: 'Dining tables', to: '/products?cat=dining&type=table' },
      { name: 'Bar chairs', to: '/products?cat=dining&type=bar' },
      { name: 'Bar tables', to: '/products?cat=dining&type=bar-table' },
      { name: 'Dining sets', to: '/products?cat=dining&type=sets' },
    ],
  },
  {
    key: 'tables',
    label: 'Coffee & side tables',
    to: '/products?cat=tables',
    items: [
      { name: 'Coffee tables', to: '/products?cat=tables&type=coffee-table' },
      { name: 'Side tables', to: '/products?cat=tables&type=side-table' },
    ],
  },
  {
    key: 'sunlounger',
    label: 'Sun loungers & daybeds',
    to: '/products?cat=sunlounger',
    items: [
      { name: 'Sun loungers', to: '/products?cat=sunlounger&type=sun-lounger' },
      { name: 'Daybeds', to: '/products?cat=sunlounger&type=day-bed' },
    ],
  },
  {
    key: 'shade',
    label: 'Shade solutions',
    to: '/products?cat=shade',
    items: [
      { name: 'Glatz parasols', to: '/glatz-parasols' },
    ],
  },
  {
    key: 'kitchen',
    label: 'Outdoor kitchens',
    to: '/products?cat=kitchen',
    items: [
      { name: 'Modular kitchens', to: '/products?cat=kitchen' },
    ],
  },
]
