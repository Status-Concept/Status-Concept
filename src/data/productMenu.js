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
      { name: 'Corner & Modular Sofas', to: '/products?cat=lounge&type=modular' },
      { name: 'Lounge Armchairs', to: '/products?cat=lounge&type=armchair' },
      { name: 'Poufs & Ottomans', to: '/products?cat=lounge&type=pouf' },
    ],
  },
  {
    key: 'dining',
    label: 'Dining',
    to: '/products?cat=dining',
    items: [
      { name: 'Dining Chairs', to: '/products?cat=dining&type=chair' },
      { name: 'Dining Tables', to: '/products?cat=dining&type=table' },
      { name: 'Bar Stools', to: '/products?cat=dining&type=bar' },
      { name: 'Bar Tables', to: '/products?cat=dining&type=bar-table' },
      { name: 'Dining Sets', to: '/products?cat=dining&type=sets' },
    ],
  },
  {
    key: 'tables',
    label: 'Coffee & Side Tables',
    to: '/products?cat=tables',
    items: [
      { name: 'Coffee Tables', to: '/products?cat=tables&type=coffee-table' },
      { name: 'Side Tables', to: '/products?cat=tables&type=side-table' },
    ],
  },
  {
    key: 'sunlounger',
    label: 'Sun Loungers & Day Beds',
    to: '/products?cat=sunlounger',
    items: [
      { name: 'Sun Loungers', to: '/products?cat=sunlounger&type=sun-lounger' },
      { name: 'Day Beds', to: '/products?cat=sunlounger&type=day-bed' },
    ],
  },
  {
    key: 'shade',
    label: 'Shade Solutions',
    to: '/products?cat=shade',
    items: [
      { name: 'Glatz Parasols', to: '/glatz-parasols' },
    ],
  },
  {
    key: 'kitchen',
    label: 'Outdoor Kitchens',
    to: '/products?cat=kitchen',
    items: [
      { name: 'Modular Kitchens', to: '/products?cat=kitchen' },
    ],
  },
]
