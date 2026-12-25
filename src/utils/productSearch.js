import { collectionCovers } from '../data/collectionCovers'
import { brandsOf } from '../data/furnitureBrands'
import { productThumbnail } from './productThumbnail'
import { categoryNames, searchWords } from './searchWords'

// Searches offered to whoever has not typed yet or found nothing: the words of each language.
export const popularSearches = {
  en: ['Modular sofas', 'Parasols', 'Outdoor kitchens', 'Sun loungers'],
  pt: ['Sofás modulares', 'Chapéus de sol', 'Cozinhas de exterior', 'Espreguiçadeiras'],
}

const synonymGroups = [
  ['sofa', 'sofas', 'couch', 'settee'],
  ['chair', 'chairs', 'cadeira', 'cadeiras', 'armchair', 'poltrona', 'poltronas'],
  ['table', 'tables', 'mesa', 'mesas'],
  ['lounger', 'loungers', 'sunlounger', 'sunloungers', 'espreguicadeira', 'espreguicadeiras', 'sunbed', 'sunbeds'],
  ['daybed', 'daybeds', 'day bed', 'cama', 'camas'],
  ['parasol', 'parasols', 'umbrella', 'umbrellas', 'sombrinha', 'sombrinhas', 'chapeu', 'chapeus'],
  // No pergolas or awnings in the catalogue: they lead to the shade there is.
  ['shade', 'sombra', 'sombras', 'pergola', 'pergolas', 'awning', 'awnings', 'toldo', 'toldos'],
  ['solution', 'solutions', 'solucao', 'solucoes'],
  ['furniture', 'mobiliario', 'movel', 'moveis'],
  ['outdoor', 'exterior', 'exteriores'],
  ['dining', 'jantar', 'refeicao', 'refeicoes'],
  ['set', 'sets', 'conjunto', 'conjuntos'],
  ['kitchen', 'kitchens', 'cozinha', 'cozinhas'],
  ['barbecue', 'barbecues', 'bbq', 'bbqs', 'grelhador', 'grelhadores', 'churrasqueira', 'churrasqueiras'],
  ['teak', 'teca'],
  ['aluminium', 'aluminum', 'aluminio'],
  ['stainless', 'inox', 'aco'],
  ['modular', 'modulars', 'modularidade'],
  ['ottoman', 'ottomans', 'pouf', 'poufs', 'puff', 'puffs', 'pufe', 'pufes', 'footstool', 'footstools'],
  ['stool', 'stools', 'banco', 'bancos'],
  ['grey', 'gray', 'cinza', 'cinzento', 'cinzenta'],
  ['white', 'branco', 'branca'],
  ['black', 'preto', 'preta'],
  ['round', 'redondo', 'redonda'],
  ['corner', 'canto', 'cantos'],
  ['rope', 'woven', 'corda', 'cordas', 'entrancado', 'entrancada'],
  ['fabric', 'fabrics', 'tecido', 'tecidos', 'upholstered', 'estofado', 'estofada', 'estofados'],
  ['ceramic', 'ceramica'],
  ['granite', 'granito'],
  ['olefin', 'olefina'],
  ['foam', 'espuma'],
  ['glass', 'vidro'],
  ['fridge', 'fridges', 'refrigerator', 'frigorifico', 'frigorificos'],
]

export function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Expressions of several words that name one kind of product.
const phrases = [
  ['guarda sol', 'parasol'], ['guarda sois', 'parasol'],
  ['chapeu de sol', 'parasol'], ['chapeus de sol', 'parasol'],
  ['cama de dia', 'daybed'], ['camas de dia', 'daybed'], ['day bed', 'daybed'], ['day beds', 'daybed'],
  ['chaise longue', 'chaise'], ['chaise lounge', 'chaise'], ['repousa pes', 'ottoman'],
  // The catalogue calls every bar seat a chair.
  ['banco de bar', 'bar chair'], ['bancos de bar', 'bar chair'], ['bar stool', 'bar chair'], ['bar stools', 'bar chair'],
  ['cadeira alta', 'bar chair'], ['cadeiras altas', 'bar chair'], ['mesa alta', 'bar table'], ['mesas altas', 'bar table'],
  ['coffee table', 'coffeetable'], ['coffee tables', 'coffeetable'], ['mesa de centro', 'coffeetable'], ['mesas de centro', 'coffeetable'],
  ['side table', 'sidetable'], ['side tables', 'sidetable'], ['mesa de apoio', 'sidetable'], ['mesas de apoio', 'sidetable'],
  ['dining set', 'diningset'], ['dining sets', 'diningset'], ['conjunto de jantar', 'diningset'], ['conjuntos de jantar', 'diningset'],
  ['conjunto de refeicao', 'diningset'], ['conjuntos de refeicao', 'diningset'],
  ['conjunto de refeicoes', 'diningset'], ['conjuntos de refeicoes', 'diningset'],
]
// Small words that say nothing about the product.
const fillers = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'com', 'para', 'e', 'a', 'o', 'the', 'and', 'with', 'for', 'of', 'in', 'brand', 'marca'])

const joinPhrases = (query) => phrases.reduce((text, [phrase, word]) => text.replaceAll(` ${phrase} `, ` ${word} `), ` ${query} `).trim()

const synonymIndex = new Map()

synonymGroups.forEach((group) => {
  const normalizedGroup = [...new Set(group.map(normalizeSearchText).filter(Boolean))]
  normalizedGroup.forEach((term) => synonymIndex.set(term, normalizedGroup))
})

function flattenValues(value, output = []) {
  if (value == null || value === '') return output
  if (Array.isArray(value)) {
    value.forEach((item) => flattenValues(item, output))
    return output
  }
  if (typeof value === 'object') {
    Object.values(value).forEach((item) => flattenValues(item, output))
    return output
  }
  output.push(String(value))
  return output
}

const documents = new WeakMap()

// The words of a product do not change, so they are read once and not at each letter typed.
function productDocument(product) {
  if (!documents.has(product)) documents.set(product, readDocument(product))
  return documents.get(product)
}

function readDocument(product) {
  const primary = normalizeSearchText([product.name, product.id].filter(Boolean).join(' '))
  const secondary = normalizeSearchText([
    product.collectionName,
    product.collection,
    product.ptName,
    product.photographedFabric,
    ...Object.keys(product.photosByFabric || {}),
    ...Object.keys(product.photosByFrame || {}),
    ...(product.finishes || []).map(f => f.key),
    product.categoryLabel,
    product.category,
    product.supplier,
    ...brandsOf(product),
    product.sourceCategory,
    product.tag,
  ].filter(Boolean).join(' '))
  const details = normalizeSearchText(flattenValues([
    product.desc,
    product.description,
    product.tagline,
    product.materials,
    product.specs,
    product.dims,
    product.sizeOptions,
    searchWords(product),
  ]).join(' '))

  return {
    primary, secondary, details,
    // A space before each word, so that "round" does not find "around".
    all: ` ${joinPhrases(`${primary} ${secondary} ${details}`)}`,
    names: categoryNames(product).map(normalizeSearchText),
  }
}

// The word as typed and its singular, in English and Portuguese.
const forms = (token) => (token.length < 4 ? [token] : [...new Set([
  token, token.replace(/s$/, ''), token.replace(/es$/, ''), token.replace(/oes$/, 'ao'), token.replace(/([ae])is$/, '$1l'),
])])

const tokenOptions = (token) => [...new Set(forms(token).flatMap((form) => synonymIndex.get(form) || [form]))]

function scoreProduct(product, normalizedQuery, queryTokens) {
  const document = productDocument(product)
  const tokenMatches = queryTokens.map((token) => {
    const options = tokenOptions(token)
    return options.some((option) => document.all.includes(` ${option}`))
  })

  if (!tokenMatches.every(Boolean) && !document.names.includes(normalizedQuery)) return 0

  let score = 1
  if (document.primary === normalizedQuery) score += 600
  else if (document.primary.startsWith(normalizedQuery)) score += 320
  else if (document.primary.includes(normalizedQuery)) score += 220

  if (document.secondary.includes(normalizedQuery)) score += 120
  if (document.details.includes(normalizedQuery)) score += 40

  queryTokens.forEach((token) => {
    const options = tokenOptions(token)
    if (options.some((option) => document.primary.split(' ').some((word) => word.startsWith(option)))) score += 70
    else if (options.some((option) => document.primary.includes(option))) score += 50
    if (options.some((option) => document.secondary.includes(option))) score += 30
    if (options.some((option) => document.details.includes(option))) score += 10
  })

  if (product.tag) score += 3
  return score
}

function exactSearch(products, query, limit) {
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) return []

  const words = joinPhrases(normalizedQuery).split(' ').filter(Boolean)
  const meaningful = words.filter((word) => !fillers.has(word))
  const queryTokens = meaningful.length ? meaningful : words
  const seen = new Set()

  return products
    .map((product, index) => ({
      product,
      index,
      score: scoreProduct(product, normalizedQuery, queryTokens),
    }))
    .filter(({ product, score }) => {
      const key = product.id || product.name
      if (!score || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => b.score - a.score || a.index - b.index || a.product.name.localeCompare(b.product.name))
    .slice(0, limit)
    .map(({ product }) => product)
}

// One letter added, missing or changed.
function withinOneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1
  const restA = a.slice(i)
  const restB = b.slice(i)
  return restA.slice(1) === restB || restA === restB.slice(1) || restA.slice(1) === restB.slice(1)
}

// Names are where visitors misspell, so only words from names and brands can correct a query.
function correctQuery(products, query) {
  const names = products.flatMap((product) => [product.name, product.ptName, product.collectionName, ...brandsOf(product)].flatMap((value) => normalizeSearchText(value).split(' ')))
  const vocabulary = [...new Set(names)].filter((word) => word.length >= 5)
  const words = normalizeSearchText(query).split(' ').map((word) => (word.length < 5 || exactSearch(products, word, 1).length
    ? word
    : vocabulary.find((candidate) => withinOneEdit(word, candidate))))
  return words.every(Boolean) ? words.join(' ') : ''
}

export function searchProducts(products, query, { limit = Number.POSITIVE_INFINITY } = {}) {
  const exact = exactSearch(products, query, limit)
  return exact.length ? exact : exactSearch(products, correctQuery(products, query), limit)
}

export function findProductCollectionMatch(products, query) {
  const normalizedQuery = normalizeSearchText(query).replace(/\s+collection$/, '').trim()
  if (!normalizedQuery) return null

  const groups = new Map()
  products.forEach((product) => {
    const name = product.collectionName || product.collection
    const normalizedName = normalizeSearchText(name)
    if (!name || normalizedName !== normalizedQuery) return

    const key = ['bali', 'berlin'].includes(normalizedName) ? normalizedName : `${product.category || ''}:${normalizedName}`
    const group = groups.get(key) || { key: normalizedName.replace(/\s+/g, '-'), name, category: product.category, products: [] }
    if (!group.products.some((item) => item.id === product.id)) group.products.push(product)
    groups.set(key, group)
  })

  // One piece is a product, not a collection.
  const match = [...groups.values()].find((group) => group.key === 'sicily' || group.products.length > 1)
  if (!match) return null

  const slug = match.key
  // The collection page shows the Sicily set as its three modules.
  const splitCount = slug === 'sicily' ? match.products.length + 2 : match.products.length
  return {
    ...match,
    count: splitCount,
    // The whole collection, not its first piece.
    image: collectionCovers.get(slug) || productThumbnail(match.products[0]),
    path: `/products?cat=${encodeURIComponent(match.category || 'lounge')}&collection=${encodeURIComponent(slug)}`,
  }
}

