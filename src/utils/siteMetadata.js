import { CATEGORY_SLUGS } from './categoryPaths.js'

export const PAGE_TITLES = {
  '/favorites': ['My Terrace', 'O meu terraço'],
  '/products': ['Products', 'Produtos'],
  '/images': ['Inspiration', 'Inspiração'],
  '/fabric-library': ['Fabric & finish library', 'Biblioteca de tecidos e acabamentos'],
  '/glatz-parasols': ['Glatz Parasols', 'Chapéus de sol Glatz'],
  '/projects': ['Plan your terrace', 'Planeie o seu terraço'],
  '/after-care': ['Furniture care', 'Cuidados com o mobiliário'],
  '/about': ['About & Showrooms', 'Sobre nós e showrooms'],
  '/contact': ['Contact & Showroom Visits', 'Contacto e visitas ao showroom'],
  '/privacy': ['Privacy Policy', 'Política de privacidade'],
  '/privacidade': ['Privacy Policy', 'Política de privacidade'],
  '/cookies': ['Cookie Policy', 'Política de cookies'],
  '/terms': ['Terms', 'Termos'],
}

// Short names, for the listing of one collection or search within a category.
export const CATEGORY_TITLES = {
  lounge: ['Lounge', 'Lounge'],
  dining: ['Dining', 'Refeições'],
  tables: ['Coffee & Side Tables', 'Mesas de centro e de apoio'],
  sunlounger: ['Sun Loungers & Daybeds', 'Espreguiçadeiras e camas de exterior'],
  shade: ['Shade Solutions', 'Soluções de sombra'],
  kitchen: ['Outdoor Kitchens', 'Cozinhas de exterior'],
}

// Title and description of each category page.
const CATEGORY_PAGES = {
  lounge: [['Outdoor Lounge Furniture', 'Mobiliário lounge de exterior'],
    ['Outdoor sofas, modular sets and lounge armchairs for Algarve terraces. Compare fabrics and finishes in Quinta do Lago or Almancil.',
      'Sofás de exterior, conjuntos modulares e poltronas para terraços no Algarve. Compare tecidos e acabamentos na Quinta do Lago ou em Almancil.']],
  dining: [['Outdoor Dining Furniture', 'Mobiliário de jantar para exterior'],
    ['Outdoor dining tables, chairs, bar chairs and sets for terraces in the Algarve. See them in our Quinta do Lago and Almancil showrooms.',
      'Mesas, cadeiras, cadeiras altas e conjuntos de jantar para terraços no Algarve. Veja-os nos showrooms da Quinta do Lago e de Almancil.']],
  tables: [['Outdoor Coffee & Side Tables', 'Mesas de centro e de apoio para exterior'],
    ['Outdoor coffee and side tables to complete a lounge set. Ask our team in Quinta do Lago or Almancil for a proposal.',
      'Mesas de centro e de apoio para completar um conjunto lounge de exterior. Peça uma proposta à equipa da Quinta do Lago ou de Almancil.']],
  sunlounger: [['Sun Loungers & Daybeds', 'Espreguiçadeiras e camas de exterior'],
    ['Sun loungers and daybeds for pools and terraces in the Algarve. See them in our Quinta do Lago and Almancil showrooms.',
      'Espreguiçadeiras e camas de exterior para piscinas e terraços no Algarve. Veja-as nos showrooms da Quinta do Lago e de Almancil.']],
  shade: [['Parasols & Shade Solutions', 'Chapéus de sol e soluções de sombra'],
    ['Glatz parasols and shade for terraces, gardens and pools in the Algarve. Our showroom team helps you choose the size and the base.',
      'Chapéus de sol Glatz e sombra para terraços, jardins e piscinas no Algarve. A equipa do showroom ajuda a escolher o tamanho e a base.']],
  kitchen: [['Outdoor Kitchens', 'Cozinhas de exterior'],
    ['Modular outdoor kitchens with barbecues, sinks, fridges and storage. Plan yours with our team in Quinta do Lago or Almancil.',
      'Cozinhas modulares de exterior com churrasqueiras, lava-loiças, frigoríficos e arrumação. Planeie a sua com a equipa da Quinta do Lago ou de Almancil.']],
}
export const PAGE_DESCRIPTIONS = {}
for (const [key, [titles, descriptions]] of Object.entries(CATEGORY_PAGES)) {
  PAGE_TITLES['/products/' + CATEGORY_SLUGS[key]] = titles
  PAGE_DESCRIPTIONS['/products/' + CATEGORY_SLUGS[key]] = descriptions
}

export const DESCRIPTIONS = {
  en: "Outdoor furniture, shade and outdoor kitchens for Algarve homes, with showrooms in Quinta do Lago and Almancil.",
  pt: 'Mobiliário, sombra e cozinhas de exterior para casas no Algarve, com showrooms na Quinta do Lago e em Almancil.',
}

export const origin = 'https://statusconcept.site'

// GitHub Pages serves each route from its folder and redirects the address without
// a trailing slash, so canonical, hreflang and sitemap addresses end in a slash.
export function alternatePaths(path) {
  const relative = path === '/' ? '' : path === '/privacidade' ? '/privacy' : path.replace(/\/$/, '')
  return { en: origin + '/en' + relative + '/', pt: origin + '/pt' + (relative === '/privacy' ? '/privacidade' : relative) + '/' }
}

const DESCRIPTION_LIMIT = 155

// The catalogue text of a product in one language, or '' when only the other one exists.
export function productText(product, pt, ptTaglines) {
  return (product.copy?.[pt ? 1 : 0] || (pt ? ptTaglines[product.id] : product.tagline || product.desc) || '').replace(/\s+/g, ' ').trim()
}

function shorten(text) {
  if (text.length <= DESCRIPTION_LIMIT) return text
  return text.slice(0, text.lastIndexOf(' ', DESCRIPTION_LIMIT - 1)).replace(/[\s·,;:.–-]+$/, '') + '…'
}

export function productDescription(name, pt, text = '') {
  if (text) return shorten(name + ' · ' + text)
  return pt ? name + ' · Consulte os detalhes e peça uma proposta à equipa da Quinta do Lago ou de Almancil.' : name + ' · Explore the details and ask the team in Quinta do Lago or Almancil for a proposal.'
}
