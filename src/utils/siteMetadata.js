import { SITE_FEATURES } from '../config/sitePhase.js'
import { OPENING } from '../data/showrooms.js'
import { familySlug } from '../data/collectionNames.js'
import { CATEGORY_SLUGS } from './categoryPaths.js'
import { searchText } from './searchText.js'

export const PAGE_TITLES = {
  '/': ['Status Concept · Outdoor furniture in the Algarve', 'Status Concept · Mobiliário de exterior no Algarve'],
  '/favorites': ['My Terrace', 'O meu terraço'],
  '/products': ['Products', 'Produtos'],
  '/images': ['Inspiration', 'Inspiração'],
  '/fabric-library': ['Fabric & finish library', 'Biblioteca de tecidos e acabamentos'],
  '/glatz-parasols': ['Glatz parasols', 'Chapéus de sol Glatz'],
  '/projects': ['Plan your terrace', 'Planear o terraço'],
  '/after-care': ['Furniture care', 'Cuidados com o mobiliário'],
  '/about': ['Algarve showrooms', 'Showrooms no Algarve'],
  '/contact': ['Contact & showroom visits', 'Contacto e visitas ao showroom'],
  '/privacy': ['Privacy policy', 'Política de privacidade'],
  '/privacidade': ['Privacy policy', 'Política de privacidade'],
  '/cookies': ['Cookie policy', 'Política de cookies'],
  '/terms': ['Terms', 'Termos'],
}

// Short names, for the listing of one collection or search within a category.
export const CATEGORY_TITLES = {
  lounge: ['Lounge', 'Lounge'],
  dining: ['Dining', 'Refeições'],
  tables: ['Coffee & side tables', 'Mesas de centro e de apoio'],
  sunlounger: ['Sun loungers & daybeds', 'Espreguiçadeiras e camas de exterior'],
  shade: ['Shade solutions', 'Soluções de sombra'],
  kitchen: ['Outdoor kitchens', 'Cozinhas de exterior'],
}

// Title and description of each category page.
const CATEGORY_PAGES = {
  lounge: [['Outdoor sofas & lounge furniture', 'Sofás e mobiliário lounge de exterior'],
    ['Outdoor sofas, modular sets and lounge armchairs for Algarve terraces. Compare fabrics and finishes in Quinta do Lago or Almancil.',
      'Sofás de exterior, conjuntos modulares e poltronas para terraços no Algarve. Compare tecidos e acabamentos na Quinta do Lago ou em Almancil.']],
  dining: [['Outdoor dining furniture', 'Mobiliário de jantar para exterior'],
    ['Outdoor dining tables, chairs, bar chairs and sets for terraces in the Algarve. See them in our Quinta do Lago and Almancil showrooms.',
      'Mesas, cadeiras, cadeiras altas e conjuntos de jantar para terraços no Algarve. Veja-os nos showrooms da Quinta do Lago e de Almancil.']],
  tables: [['Outdoor coffee & side tables', 'Mesas de centro e de apoio para exterior'],
    ['Outdoor coffee and side tables to complete a lounge set. Ask our team in Quinta do Lago or Almancil for a proposal.',
      'Mesas de centro e de apoio para completar um conjunto lounge de exterior. Peça uma proposta à equipa da Quinta do Lago ou de Almancil.']],
  sunlounger: [['Sun loungers & daybeds', 'Espreguiçadeiras e camas de exterior'],
    ['Sun loungers and daybeds for pools and terraces in the Algarve. See them in our Quinta do Lago and Almancil showrooms.',
      'Espreguiçadeiras e camas de exterior para piscinas e terraços no Algarve. Veja-as nos showrooms da Quinta do Lago e de Almancil.']],
  shade: [['Parasols & shade solutions', 'Chapéus de sol e soluções de sombra'],
    ['Glatz parasols and shade for terraces, gardens and pools in the Algarve. Our showroom team helps you choose the size and the base.',
      'Chapéus de sol Glatz e sombra para terraços, jardins e piscinas no Algarve. A equipa do showroom ajuda a escolher o tamanho e a base.']],
  kitchen: [['Outdoor kitchens', 'Cozinhas de exterior'],
    ['Modular outdoor kitchens with barbecues, sinks, fridges and storage. Plan yours with our team in Quinta do Lago or Almancil.',
      'Cozinhas modulares de exterior com churrasqueiras, lava-loiças, frigoríficos e arrumação. Planeie a sua com a equipa da Quinta do Lago ou de Almancil.']],
}
export const PAGE_DESCRIPTIONS = {
  '/favorites': ['Your saved pieces, sizes and finishes, ready to send to the showroom.', 'As suas peças, medidas e acabamentos guardados, prontos para enviar ao showroom.'],
  '/products': ['Garden and terrace furniture for the Algarve: outdoor sofas, dining tables, sun loungers, parasols and kitchens. Browse by category.',
    'Mobiliário de jardim e terraço para o Algarve: sofás de exterior, mesas de jantar, espreguiçadeiras, chapéus de sol e cozinhas.'],
  '/images': ['Photographs and a short film of our outdoor furniture, each with a link to its pieces.',
    'Fotografias e um pequeno filme do nosso mobiliário de exterior, com ligação para as peças de cada uma.'],
  '/fabric-library': ['Compare the fabrics, ropes, aluminium colours and table tops available for our outdoor furniture.',
    'Compare os tecidos, cordas, cores de alumínio e tampos disponíveis para o nosso mobiliário de exterior.'],
  '/glatz-parasols': ['Glatz parasols in the Algarve, Portugal: side-mast, centre-pole and giant models. See sizes and fabrics with our showroom team.',
    'Chapéus de sol Glatz no Algarve: mastro lateral, mastro central e modelos gigantes. Veja tamanhos e tecidos com a equipa do showroom.'],
  '/projects': ['Plan your terrace in three steps: measure the space, arrange the seating and follow the sun. Then visit our Algarve showrooms.',
    'Planeie o terraço em três passos: meça o espaço, organize os lugares e observe o sol. Depois visite os nossos showrooms no Algarve.'],
  '/after-care': ['How to look after outdoor furniture: identify the finish, ask for the care instructions and plan for winter.',
    'Como cuidar do mobiliário de exterior: identifique o acabamento, peça as instruções de cuidado e prepare o inverno.'],
  '/about': ['Addresses, opening hours and directions for the STATVS showrooms in Quinta do Lago and Almancil.',
    'Moradas, horários e como chegar aos showrooms STATVS na Quinta do Lago e em Almancil.'],
  '/contact': ['Visit or call the STATVS showrooms in Quinta do Lago and Almancil. ' + OPENING.sentence[0],
    'Visite os showrooms STATVS na Quinta do Lago e em Almancil, ou ligue. ' + OPENING.sentence[1]],
  '/privacy': ['What data STATVS receives when you contact us, why we use it, how long we keep it and what you can ask us.',
    'Que dados a STATVS recebe quando nos contacta, porque os usamos, durante quanto tempo os guardamos e o que nos pode pedir.'],
  '/cookies': ['What this site keeps in your browser, for how long, and how to delete it.', 'O que este site guarda no seu navegador, durante quanto tempo e como o apagar.'],
  '/terms': ['The terms for using the STATVS website: informational catalogue, enquiries and complaints.', 'Os termos de utilização do site da STATVS: catálogo informativo, pedidos e reclamações.'],
}
PAGE_DESCRIPTIONS['/privacidade'] = PAGE_DESCRIPTIONS['/privacy']
for (const [key, [titles, descriptions]] of Object.entries(CATEGORY_PAGES)) {
  PAGE_TITLES['/products/' + CATEGORY_SLUGS[key]] = titles
  PAGE_DESCRIPTIONS['/products/' + CATEGORY_SLUGS[key]] = descriptions
}

// Their pages exist only while accounts are on, and stay out of search engines.
export const ACCOUNT_TITLES = SITE_FEATURES.accounts ? {
  '/login': ['Sign in', 'Entrar'],
  '/register': ['Create an account', 'Criar conta'],
  '/registar': ['Create an account', 'Criar conta'],
  '/reset-password': ['Reset your password', 'Repor a palavra-passe'],
  '/cliente': ['Client area', 'Área de cliente'],
  '/cliente/perfil': ['Profile', 'Perfil'],
  '/cliente/favoritos': ['Favourites', 'Favoritos'],
} : {}
Object.assign(PAGE_TITLES, ACCOUNT_TITLES)

export const DESCRIPTIONS = {
  en: "Garden and outdoor furniture, shade and kitchens for homes in the Algarve, Portugal. Showrooms in Quinta do Lago and Almancil.",
  pt: 'Mobiliário de jardim e de exterior, sombra e cozinhas para casas no Algarve. Showrooms na Quinta do Lago e em Almancil.',
}

export const origin = 'https://statusconcept.site'

// GitHub Pages serves each route from its folder and redirects the address without
// a trailing slash, so canonical, hreflang and sitemap addresses end in a slash.
export function alternatePaths(path) {
  const relative = path === '/' ? '' : path === '/privacidade' ? '/privacy' : path.replace(/\/$/, '')
  return { en: origin + '/en' + relative + '/', pt: origin + '/pt' + (relative === '/privacy' ? '/privacidade' : relative) + '/' }
}

/** The listing of one collection: ?collection=sicily under a category. */
export const collectionTitle = (name, category, pt) => name + ' · ' + CATEGORY_TITLES[category][pt ? 1 : 0]
export const collectionDescription = (name, category, pt) => category === 'kitchen'
  ? (pt ? `Módulos ${name} para cozinhas de exterior: compare medidas e acabamentos com a equipa da Quinta do Lago ou de Almancil.`
    : `${name} modules for outdoor kitchens: compare sizes and finishes with our team in Quinta do Lago or Almancil.`)
  : (pt ? `Coleção ${name} de mobiliário de exterior: veja as peças, os tecidos e os acabamentos nos showrooms da Quinta do Lago e de Almancil.`
    : `The ${name} outdoor furniture collection: see the pieces, fabrics and finishes in our Quinta do Lago and Almancil showrooms.`)

/** The collections with a page of their own, and their names. siteMetadata.test.js compares them with the catalogue. */
const sameName = (...names) => Object.fromEntries(names.map(name => [name.toLowerCase().replaceAll(' ', '-'), [name, name]]))
export const COLLECTIONS = {
  lounge: sameName('Antigua', 'Bali', 'Bella', 'Berlin', 'Celia', 'Luanda', 'Miami', 'Oxford', 'Santorini', 'Sicily', 'Tahiti', 'Tokyo'),
  dining: sameName('Bella', 'Bora Bora', 'Celia', 'Laguna', 'Lisbon', 'Miami', 'Reno'),
  tables: sameName('Berlin', 'Bora Bora', 'Conrad', 'Santorini', 'Tahiti', 'Tokyo'),
  sunlounger: sameName('Bali', 'Berlin', 'Conrad', 'Crete', 'Oxford', 'Tahiti'),
  shade: {
    'aluminium-centre-pole-parasols': ['Aluminium centre-pole parasols', 'Mastro central em alumínio'],
    'giant-parasols': ['Giant parasols', 'Chapéus gigantes'],
    'side-mast-parasols': ['Side-mast parasols', 'Mastro lateral'],
    'windproof-parasols': ['Windproof parasols', 'Chapéus antivento'],
    'wooden-centre-pole-parasols': ['Wood and wood-look parasols', 'Madeira e efeito madeira'],
    'vita-collection': ['VITA® Line', 'Linha VITA®'],
  },
  kitchen: {
    'black-stainless-steel': ['Black Stainless Steel', 'Aço inoxidável preto'],
    'carbon-line-teak': ['Teak Carbon Line', 'Teak Carbon Line'],
    teak: ['Teak', 'Teca'],
  },
}

/** The title of a list and, for a collection, its description: the same decisions as the page (status-concept-products.jsx). */
export function listMetadata(category, params, pt) {
  const language = pt ? 1 : 0
  const query = searchText(params.get('q'))
  if (query) return { title: (pt ? 'Pesquisa: ' : 'Search: ') + query }
  if (!category) return { title: PAGE_TITLES['/products'][language] }
  if (category === 'kitchen' && params.get('mode')?.trim().toLowerCase() === 'built-in') return { title: pt ? 'Cozinhas de encastrar' : 'Built-in kitchens' }
  const collection = familySlug(params.get('collection')?.trim() || '')
  if (Object.hasOwn(COLLECTIONS[category], collection)) {
    const name = COLLECTIONS[category][collection][language]
    return { title: collectionTitle(name, category, pt), description: collectionDescription(name, category, pt) }
  }
  return { title: PAGE_TITLES['/products/' + CATEGORY_SLUGS[category]][language] }
}

const DESCRIPTION_LIMIT = 155

function shorten(text) {
  if (text.length <= DESCRIPTION_LIMIT) return text
  return text.slice(0, text.lastIndexOf(' ', DESCRIPTION_LIMIT - 1)).replace(/[\s·,;:.–-]+$/, '') + '…'
}

/** As many whole sentences as fit. The name is in the title, above it. */
export function productDescription(name, pt, text = '') {
  if (text) {
    const sentences = text.match(/.+?(?:[.!?]+(?=\s|$)|$)\s*/g) || [text]
    let whole = ''
    for (const sentence of sentences) {
      if ((whole + sentence).trim().length > DESCRIPTION_LIMIT) break
      whole += sentence
    }
    whole = whole.trim()
    if (!whole) return shorten(text)
    // A headline by itself is too little for a search result: it also says where to see the piece.
    return whole.length >= 70 || whole === text.trim() ? whole : whole + (pt ? ' Veja medidas e acabamentos, ou visite-nos na Quinta do Lago ou em Almancil.' : ' See its sizes and finishes, or visit us in Quinta do Lago or Almancil.')
  }
  return pt ? name + ' · Consulte os detalhes e peça uma proposta à equipa da Quinta do Lago ou de Almancil.' : name + ' · Explore the details and ask the team in Quinta do Lago or Almancil for a proposal.'
}
