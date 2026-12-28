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
      { name: 'Sofas', ptName: 'Sofás', to: '/products?cat=lounge&type=sofa', model: 'Berlin', image: '/product-images/studio/berlin-three-front-permateak-frame-nature-grey-v1.webp' },
      { name: 'Corner & modular sofas', ptName: 'Sofás modulares', to: '/products?cat=lounge&type=modular', model: 'Sicily', image: '/product-images/collection-covers/sicily-v3.webp' },
      { name: 'Lounge armchairs', ptName: 'Cadeirões', to: '/products?cat=lounge&type=armchair', model: 'Berlin', image: '/product-images/studio/berlin-armchair-permateak-frame-nature-grey-v1.webp' },
      { name: 'Poufs & footstools', ptName: 'Pufes', to: '/products?cat=lounge&type=pouf', model: 'Sicily', image: '/product-images/cards-white-v1/sicily-ottoman.webp' },
    ],
  },
  {
    key: 'dining',
    label: 'Dining',
    to: '/products?cat=dining',
    items: [
      { name: 'Dining chairs', ptName: 'Cadeiras de jantar', to: '/products?cat=dining&type=chair', model: 'Lisbon', image: '/product-images/list-covers/lisbon-dining-armchair-v2.webp' },
      { name: 'Dining tables', ptName: 'Mesas de jantar', to: '/products?cat=dining&type=table', model: 'Bella', image: '/photography/dining/bella-table-v2.webp' },
      { name: 'Bar chairs', ptName: 'Cadeiras de bar', to: '/products?cat=dining&type=bar', model: 'Reno', image: '/product-images/catalogue-photos/reno-bar-chair-lead-chine-v2.webp' },
      { name: 'Bar tables', ptName: 'Mesas de bar', to: '/products?cat=dining&type=bar-table', model: 'Reno', image: '/product-images/list-covers/local-product-3bc4a92b4f03-v2.webp' },
      { name: 'Inspiration', ptName: 'Inspiração', to: '/images#dining', image: '/product-images/catalogue-white/D07.webp' },
    ],
  },
  {
    key: 'tables',
    label: 'Coffee & side tables',
    to: '/products?cat=tables',
    items: [
      { name: 'Coffee tables', ptName: 'Mesas de centro', to: '/products?cat=tables&type=coffee-table', model: 'Tahiti', image: '/product-images/collection-originals/tahiti-coffee-table-1.webp' },
      { name: 'Side tables', ptName: 'Mesas de apoio', to: '/products?cat=tables&type=side-table', model: 'Berlin', image: '/product-images/list-covers/berlin-side-table-v2.webp' },
    ],
  },
  {
    key: 'sunlounger',
    label: 'Sun loungers & daybeds',
    to: '/products?cat=sunlounger',
    items: [
      { name: 'Sun loungers', ptName: 'Espreguiçadeiras', to: '/products?cat=sunlounger&type=sun-lounger', model: 'Tahiti', image: '/product-images/list-covers/tahiti.webp' },
      { name: 'Daybeds', ptName: 'Camas de exterior', to: '/products?cat=sunlounger&type=day-bed', model: 'Antalya', image: '/product-images/list-covers/antalya-daybed-v2.webp' },
    ],
  },
  {
    key: 'shade',
    label: 'Shade solutions',
    to: '/products?cat=shade',
    items: [
      { name: 'Glatz parasols', ptName: 'Chapéus de sol Glatz', to: '/glatz-parasols', model: 'Glatz Teakwood', image: '/product-images/catalogue-white/glatz-teakwood-v1.webp' },
    ],
  },
  {
    key: 'kitchen',
    label: 'Outdoor kitchens',
    to: '/products?cat=kitchen',
    items: [
      { name: 'Modular kitchens', ptName: 'Cozinhas modulares', to: '/products?cat=kitchen', model: 'Teak', image: '/product-images/studio/photo-teak-modular-outdoor-kitchen-barbecue-unit-with-6-burner-barbecue-1-v2.webp' },
    ],
  },
]
