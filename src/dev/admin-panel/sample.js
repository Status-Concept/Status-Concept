import { publicSearchProducts } from '../../data/productCatalog'
import { listCover } from '../../data/listCovers'
import { heroImages } from '../../data/homeHero'
import { pageProduct } from '../../data/productPages'
import { shortTexts } from '../../data/productTexts'
import { ptTaglines } from '../../data/productCopyPt'
import { dimensionColumns } from '../../utils/dimensions'
import { terraceScenes } from '../../data/terraceScenes'

// Every person, number and request here is made up. The pieces and photographs are the ones already on the site.

export const categories = [
  ['lounge', 'Salas de exterior'], ['dining', 'Refeições'], ['tables', 'Mesas de centro e de apoio'],
  ['sunlounger', 'Espreguiçadeiras e camas'], ['shade', 'Chapéus de sol'], ['kitchen', 'Cozinhas de exterior'],
]
export const categoryName = key => categories.find(([id]) => id === key)?.[1] || key

// The same made-up number for the same piece every time.
const seed = text => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7)
// Views, saved, asked for, sold: the pieces that tell a story on the statistics page.
const told = {
  'tahiti-2': [612, 74, 21, 3], 'sicily-modular-set': [588, 91, 19, 2], 'antalya-daybed': [541, 63, 3, 0], luanda: [498, 58, 16, 2],
  'oxford-modular-sofa': [476, 49, 2, 0], 'laguna-dining-table': [433, 44, 14, 2], gibraltar: [402, 37, 12, 4], 'cairo-sofa-set': [388, 41, 1, 0],
  'reno-dining-chair': [351, 33, 13, 8], 'glatz-sombrano-s-plus': [344, 29, 11, 1], 'bora-bora-slim': [322, 26, 9, 0], 'dunbar-lounge': [297, 24, 7, 2],
  'glatz-fortano': [281, 22, 8, 0], seville: [266, 31, 1, 0], 'bali-lounge-2': [251, 19, 6, 2], 'tokyo-lounge': [243, 20, 7, 1], corsica: [238, 18, 10, 10], 'laguna-dining-chair': [229, 16, 9, 6], 'conrad-side-table': [204, 12, 6, 5],
}
const measured = id => {
  const n = seed(id)
  const views = 28 + n % 190
  const asked = n % 6
  return told[id] || [views, Math.round(views / 13), asked, 0]
}

export const products = publicSearchProducts.map(product => {
  const [views, saved, asked, sold] = measured(product.id)
  const page = pageProduct(product.id) || {}
  const pictures = [...new Set([listCover(product.id), product.img, ...(product.images || [])].filter(Boolean))]
  return {
    id: product.id, name: product.ptName || product.name, nameEn: product.name, category: product.category,
    collection: product.collectionName || product.collection || 'Outras',
    text: product.copy?.[1] || shortTexts[product.id]?.[1] || ptTaglines[product.id] || '', textEn: product.copy?.[0] || shortTexts[product.id]?.[0] || page.tagline || '', materials: product.materials || [],
    cover: pictures[0], pictures, fabrics: product.photosByFabric || {}, sized: Boolean(dimensionColumns(page).length || page.sizeOptions?.length || page.finishes?.some(finish => finish.dims)), scene: terraceScenes[product.id] || '',
    views, saved, asked, sold,
  }
})
export const productById = Object.fromEntries(products.map(product => [product.id, product]))
export const top = (key, count = 6) => [...products].sort((a, b) => b[key] - a[key]).slice(0, count)

export const slides = heroImages.map((image, index) => ({
  id: 'slide-' + index, src: image.src, srcSet: image.srcSet, title: image.pieces.map(([label]) => label).join(' e '),
  alt: image.altPt, altEn: image.alt, link: image.pieces[0][1], from: '', to: '', x: 50, y: 60, on: true,
}))

export const stages = [
  ['new', 'Novo'], ['contacted', 'Contactado'], ['quoted', 'Orçamento enviado'], ['sold', 'Vendido'], ['lost', 'Perdido'],
]
export const stageName = key => stages.find(([id]) => id === key)?.[1]
export const lostReasons = ['Preço', 'Prazo de entrega', 'Escolheu outra marca', 'Não respondeu', 'Medidas não servem']

const request = (number, customer, kind, stage, hours, pieces, more = {}) => ({
  id: 'P-' + number, customer, kind, stage, hours, pieces, showroom: 'Quinta do Lago', owner: '', next: '', source: '', note: '', reason: '', ...more,
})
export const requests = [
  request(1048, 'Ana Exemplo', 'Particular', 'new', 26, [['tahiti-2', 1, 'Lead Chiné'], ['tahiti-coffee-table', 1, '']], { source: 'Instagram', note: 'Terraço de 6 × 4 m, virado a sul. Gostava de ver os tecidos ao vivo.', next: 'Hoje' }),
  request(1047, 'Hotel Exemplo', 'Hotel', 'new', 9, [['gibraltar', 12, 'Sooty'], ['glatz-fortano', 6, '']], { source: 'Recomendação de um arquiteto', note: 'Abertura da piscina em maio.', showroom: 'Almancil' }),
  request(1046, 'Rui Exemplo', 'Particular', 'new', 2, [['laguna-dining-table', 1, ''], ['reno-dining-chair', 6, '']], { source: 'Google' }),
  request(1043, 'Atelier Exemplo', 'Arquiteto', 'contacted', 52, [['sicily-modular-set', 1, 'Savane Whisper']], { owner: 'Vendas 1', next: 'Amanhã', source: 'Já era cliente' }),
  request(1041, 'Marta Exemplo', 'Particular', 'contacted', 71, [['oxford-modular-sofa', 1, 'Lead Chiné'], ['side-table-tray', 2, '']], { owner: 'Vendas 2', next: 'Sexta-feira', source: 'Google' }),
  request(1038, 'Restaurante Exemplo', 'Restaurante', 'quoted', 118, [['lisbon-dining-armchair', 24, 'Nature Grey'], ['glatz-sombrano-s-plus', 4, '']], { owner: 'Vendas 1', next: 'Segunda-feira', source: 'Visita ao showroom', showroom: 'Almancil' }),
  request(1036, 'João Exemplo', 'Particular', 'quoted', 190, [['luanda', 1, 'Lead Chiné']], { owner: 'Vendas 2', next: 'Atrasado', source: 'Instagram' }),
  request(1031, 'Sofia Exemplo', 'Particular', 'sold', 260, [['laguna-dining-table', 1, ''], ['laguna-dining-chair', 6, '']], { owner: 'Vendas 1', source: 'Recomendação' }),
  request(1029, 'Condomínio Exemplo', 'Empresa', 'sold', 310, [['corsica', 10, ''], ['conrad-side-table', 5, '']], { owner: 'Vendas 1', source: 'Google', showroom: 'Almancil' }),
  request(1027, 'Pedro Exemplo', 'Particular', 'lost', 340, [['glatz-fortano', 1, '']], { owner: 'Vendas 2', reason: 'Prazo de entrega', source: 'Google' }),
  request(1024, 'Inês Exemplo', 'Particular', 'lost', 402, [['bora-bora-slim', 1, '']], { owner: 'Vendas 1', reason: 'Preço', source: 'Instagram' }),
].map(item => ({ ...item, pieces: item.pieces.filter(([id]) => productById[id]) }))

export const days = Array.from({ length: 90 }, (_, index) => {
  const date = new Date(2026, 9, 3 + index)
  const weekend = [0, 6].includes(date.getDay()) ? 34 : 0
  return { date, visits: Math.round(96 + index * .7 + weekend + 22 * Math.sin(index / 5) + seed('d' + index) % 26) }
})

export const searches = [
  ['mesa redonda', 84, 6], ['sofá de canto', 71, 14], ['chapéu de sol', 66, 20], ['cozinha', 58, 50], ['espreguiçadeira branca', 41, 5],
  ['baloiço', 23, 0], ['pérgola', 19, 0], ['puf', 17, 7], ['aquecedor', 12, 0], ['banco corrido', 9, 0],
]
export const fabricsLiked = [
  ['Lead Chiné', 212, '/materials/sunbrella/lead-chine-3756.webp'], ['Savane Whisper', 174, '/materials/sunbrella/savane-whisper-j349.webp'],
  ['Sooty', 121, '/materials/sunbrella/sooty-3758.webp'], ['Nature Grey', 96, ''],
]
export const compared = [['luanda', 'tahiti-2', 31], ['sicily-modular-set', 'oxford-modular-sofa', 27], ['laguna-dining-table', 'round-dining-table', 18]]
export const sources = [['Google', 412], ['Direto', 236], ['Instagram', 198], ['Recomendação', 84], ['Pinterest', 37]]

export const sales = [
  ['28 dez', 'laguna-dining-table', 1, 'Quinta do Lago', 'Vendas 1', 'P-1031'], ['28 dez', 'laguna-dining-chair', 6, 'Quinta do Lago', 'Vendas 1', 'P-1031'],
  ['27 dez', 'corsica', 10, 'Almancil', 'Vendas 1', 'P-1029'], ['27 dez', 'conrad-side-table', 5, 'Almancil', 'Vendas 1', 'P-1029'],
  ['26 dez', 'tahiti-2', 1, 'Quinta do Lago', 'Vendas 2', ''], ['28 nov', 'luanda', 1, 'Quinta do Lago', 'Vendas 2', 'P-1012'],
  ['21 nov', 'reno-dining-chair', 8, 'Almancil', 'Vendas 1', ''],
].map(([date, piece, count, showroom, seller, from], index) => ({ id: 'V-' + (210 - index), date, piece, count, showroom, seller, from }))
export const salesByMonth = [['Jul', 31], ['Ago', 27], ['Set', 19], ['Out', 14], ['Nov', 9], ['Dez', 23]]

export const customers = [
  { id: 'c1', name: 'Ana Exemplo', kind: 'Particular', email: 'ana@example.com', since: 'dezembro de 2026', showroom: 'Quinta do Lago', saved: ['tahiti-2', 'tahiti-coffee-table', 'crete-lounger'], bought: [], news: true, note: 'Prefere que liguem depois das 18 h.' },
  { id: 'c2', name: 'Hotel Exemplo', kind: 'Hotel', email: 'compras@example.com', since: 'novembro de 2026', showroom: 'Almancil', saved: ['gibraltar', 'glatz-fortano', 'corsica'], bought: ['corsica'], news: false, note: 'Pedir sempre a referência da encomenda.' },
  { id: 'c3', name: 'Atelier Exemplo', kind: 'Arquiteto', email: 'atelier@example.com', since: 'setembro de 2026', showroom: 'Quinta do Lago', saved: ['sicily-modular-set', 'oxford-modular-sofa', 'laguna-dining-table', 'manila'], bought: ['luanda'], news: true, note: '' },
  { id: 'c4', name: 'Sofia Exemplo', kind: 'Particular', email: 'sofia@example.com', since: 'agosto de 2026', showroom: 'Quinta do Lago', saved: ['laguna-dining-table'], bought: ['laguna-dining-table', 'laguna-dining-chair'], news: true, note: '' },
  { id: 'c5', name: 'Restaurante Exemplo', kind: 'Restaurante', email: 'sala@example.com', since: 'julho de 2026', showroom: 'Almancil', saved: ['lisbon-dining-armchair', 'glatz-sombrano-s-plus'], bought: [], news: false, note: '' },
]

export const deliveries = [
  { id: 'E-88', customer: 'Sofia Exemplo', from: 'P-1031', date: '7 jan', place: 'Quinta do Lago', team: 'Entregas 1', state: 'planned', pieces: ['laguna-dining-table', 'laguna-dining-chair'] },
  { id: 'E-87', customer: 'Condomínio Exemplo', from: 'P-1029', date: 'Hoje', place: 'Vilamoura', team: 'Entregas 1', state: 'going', pieces: ['corsica', 'conrad-side-table'] },
  { id: 'E-84', customer: 'Tiago Exemplo', from: 'P-1012', date: '15 dez', place: 'Loulé', team: 'Entregas 2', state: 'done', pieces: ['luanda'] },
  { id: 'E-81', customer: 'Clara Exemplo', from: 'P-1004', date: '11 dez', place: 'Faro', team: 'Entregas 1', state: 'issue', pieces: ['reno-dining-chair'] },
]
export const deliveryStates = { planned: ['Marcada', ''], going: ['A caminho', 'warm'], done: ['Entregue', 'good'], issue: ['Com problema', 'bad'] }

export const history = [
  ['Hoje, 11:20', 'Administração', 'Trocou a capa da peça Gibraltar', 'Fotografias'], ['Hoje, 10:02', 'Vendas 1', 'Marcou o pedido P-1043 como contactado', 'Pedidos'],
  ['Ontem, 17:45', 'Administração', 'Mudou a ordem do carrossel', 'Página inicial'], ['Ontem, 16:10', 'Administração', 'Convidou Entregas 2', 'Equipa'],
  ['29 dez, 12:31', 'Vendas 2', 'Registou a venda V-206', 'Vendas'],
].map(([when, who, what, where], index) => ({ id: 'h' + index, when, who, what, where }))
