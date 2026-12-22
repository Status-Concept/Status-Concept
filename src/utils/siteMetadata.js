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
  '/login': ['Login', 'Entrar'],
  '/register': ['Register', 'Registar'],
  '/registar': ['Register', 'Registar'],
  '/privacy': ['Privacy Policy', 'Política de privacidade'],
  '/privacidade': ['Privacy Policy', 'Política de privacidade'],
  '/cookies': ['Cookie Policy', 'Política de cookies'],
  '/terms': ['Terms', 'Termos'],
}

// Listing pages share one route; the category in the query names the page.
export const CATEGORY_TITLES = {
  lounge: ['Lounge', 'Lounge'],
  dining: ['Dining', 'Refeições'],
  tables: ['Coffee & Side Tables', 'Mesas de centro e apoio'],
  sunlounger: ['Sun Loungers & Day Beds', 'Espreguiçadeiras e daybeds'],
  shade: ['Shade Solutions', 'Soluções de sombra'],
  kitchen: ['Outdoor Kitchens', 'Cozinhas exteriores'],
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
  return pt ? name + ' · Consulte os detalhes e peça uma proposta à equipa da Quinta do Lago ou de Almancil.' : name + ' · Explore the details and ask the team in Quinta do Lago or Almancil for a quotation.'
}
