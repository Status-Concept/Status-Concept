// Curated two-level Products nav: each category shows a short list of furniture
// types (its "subtitles"), not the full collection dump. Type links filter the
// catalogue via ?type=<keyword> (matched against product names); the kitchen
// ranges use ?collection=<key>. Hand-authored — keep the type keywords in sync
// with the catalogue so every leaf returns products.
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
      { name: 'Sun Loungers', to: '/products?cat=sunlounger&type=lounger' },
      { name: 'Day Beds', to: '/products?cat=sunlounger&type=bed' },
    ],
  },
  {
    key: 'shade',
    label: 'Shade Solutions',
    to: '/products?cat=shade',
    items: [
      { name: 'Pergolas', to: '/products?cat=shade&subcat=pergolas' },
      { name: 'Glatz Parasols', to: '/glatz-parasols' },
      { name: 'Awnings', to: '/products?cat=shade&subcat=awnings' },
    ],
  },
  {
    key: 'kitchen',
    label: 'Outdoor Kitchens',
    to: '/products?cat=kitchen',
    items: [
      { name: 'Modular Kitchens', to: '/products?cat=kitchen' },
      { name: 'Built-in Kitchens', to: '/products?cat=kitchen&mode=built-in' },
    ],
  },
  {
    key: 'decor',
    label: 'Accessories',
    to: '/products?cat=decor',
    items: [],
  },
  {
    key: 'statues',
    label: 'Statues',
    to: '/products?cat=statues',
    items: [],
  },
]
