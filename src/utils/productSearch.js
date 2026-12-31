import { collectionCovers } from '../data/collectionCovers'
import { diningCapacity, withDiningSize } from '../data/diningCapacity'
import { measuredSizes } from '../data/showroomMeasures'
import { tableModels } from '../data/tableFinishes'
import { brandsOf } from '../data/furnitureBrands'
import { inspirationSets } from '../data/inspirationSets'
import { seatsText } from './seatsText'
import { PRODUCT_CATEGORIES, getProductFacets } from '../data/productTaxonomy'
import { shortTexts } from '../data/productTexts'
import { slug } from './productLinks'
import { collectionPieces, expandProductCollection, isSet, refineProductResults } from './productList'
import { productThumbnail } from './productThumbnail'
import { productCollectionLabel } from './productLabels'
import { hasPortuguese, portuguese } from './portuguese'
import { asksTheShop } from './searchPages'
import { normalizeSearchText } from './searchText'
import { categoryNames, searchWords } from './searchWords'

export { normalizeSearchText }

// Searches offered to whoever has not typed yet or found nothing: the words of each language.
export const popularSearches = {
  en: ['Modular sofas', 'Parasols', 'Outdoor kitchens', 'Sun loungers'],
  pt: ['Sofás modulares', 'Chapéus de sol', 'Cozinhas de exterior', 'Espreguiçadeiras'],
}

// Words that mean the same, in both languages. A search gives the same list for any word of a group.
const synonymGroups = [
  ['sofa', 'sofas', 'couch', 'settee'],
  ['chair', 'chairs', 'cadeira', 'cadeiras', 'armchair', 'poltrona', 'poltronas', 'cadeirao', 'cadeiroes'],
  ['table', 'tables', 'mesa', 'mesas'],
  ['lounger', 'loungers', 'sunlounger', 'sunloungers', 'espreguicadeira', 'espreguicadeiras', 'sunbed', 'sunbeds'],
  ['daybed', 'daybeds', 'day bed', 'cama', 'camas'],
  ['double', 'duplo', 'dupla', 'duplos', 'duplas'],
  ['parasol', 'parasols', 'umbrella', 'umbrellas', 'sombrinha', 'sombrinhas', 'chapeu', 'chapeus'],
  // No pergolas or awnings in the catalogue: they lead to the shade there is.
  ['shade', 'sombra', 'sombras', 'pergola', 'pergolas', 'awning', 'awnings', 'toldo', 'toldos'],
  ['solution', 'solutions', 'solucao', 'solucoes'],
  ['furniture', 'mobiliario', 'movel', 'moveis'],
  ['outdoor', 'outdoors', 'exterior', 'exteriores', 'garden', 'gardens', 'jardim', 'jardins', 'terrace', 'terraces', 'terraco', 'terracos', 'patio', 'patios'],
  ['pool', 'pools', 'poolside', 'piscina', 'piscinas'],
  ['dining', 'jantar', 'refeicao', 'refeicoes'],
  ['set', 'sets', 'conjunto', 'conjuntos'],
  ['kitchen', 'kitchens', 'cozinha', 'cozinhas'],
  ['barbecue', 'barbecues', 'bbq', 'bbqs', 'grill', 'grills', 'grelhador', 'grelhadores', 'grelha', 'grelhas', 'churrasqueira', 'churrasqueiras', 'churrasco', 'churrascos'],
  ['burner', 'burners', 'queimador', 'queimadores'],
  ['storage', 'arrumacao', 'arrumacoes'],
  ['worktop', 'worktops', 'countertop', 'countertops', 'bancada', 'bancadas'],
  ['cabinet', 'cabinets', 'armario', 'armarios'],
  ['drawer', 'drawers', 'gaveta', 'gavetas'],
  ['door', 'doors', 'porta', 'portas'],
  ['island', 'islands', 'ilha', 'ilhas'],
  ['wine', 'wines', 'vinho', 'vinhos', 'garrafeira', 'garrafeiras'],
  ['waste', 'bin', 'bins', 'lixo', 'caixote', 'caixotes'],
  ['coffee', 'cafe'],
  ['accessory', 'accessories', 'acessorio', 'acessorios', 'complemento', 'complementos'],
  ['module', 'modules', 'unit', 'units', 'modulo', 'modulos'],
  ['wood', 'woods', 'wooden', 'timber', 'madeira', 'madeiras'],
  ['teak', 'teca'],
  ['aluminium', 'aluminum', 'aluminio'],
  ['stainless', 'inox', 'inoxidavel'],
  ['steel', 'aco'],
  ['modular', 'modulars', 'modularidade'],
  ['ottoman', 'ottomans', 'pouf', 'poufs', 'puff', 'puffs', 'pufe', 'pufes', 'footstool', 'footstools'],
  ['stool', 'stools', 'bench', 'benches', 'banco', 'bancos'],
  ['grey', 'gray', 'cinza', 'cinzento', 'cinzenta'],
  ['white', 'branco', 'branca'],
  ['black', 'preto', 'preta'],
  ['beige', 'bege'],
  ['brown', 'castanho', 'castanha'],
  ['blue', 'azul'],
  ['anthracite', 'antracite'],
  ['round', 'redondo', 'redonda'],
  ['corner', 'canto', 'cantos'],
  ['rope', 'woven', 'corda', 'cordas', 'entrancado', 'entrancada'],
  ['fabric', 'fabrics', 'tecido', 'tecidos'], ['upholstered', 'upholstery', 'estofado', 'estofada', 'estofados', 'estofadas'],
  ['cushion', 'cushions', 'almofada', 'almofadas'],
  ['cover', 'covers', 'capa', 'capas'],
  ['ceramic', 'ceramica'],
  ['granite', 'granito'],
  ['olefin', 'olefina'],
  ['foam', 'espuma'],
  ['glass', 'vidro'],
  ['fridge', 'fridges', 'refrigerator', 'frigorifico', 'frigorificos'],
  ['giant', 'giants', 'gigante', 'gigantes'],
  ['heater', 'heaters', 'aquecedor', 'aquecedores'],
  // The words of the texts and the specifications: many of them are written in one language only.
  ['glass', 'vidro', 'vidros'], ['stone', 'pedra', 'pedras'], ['sink', 'sinks'], ['shelf', 'shelves', 'prateleira', 'prateleiras'],
  ['crank', 'cranks', 'manivela', 'manivelas'], ['canopy', 'canopies', 'cobertura', 'coberturas'], ['mast', 'masts', 'mastro', 'mastros'],
  ['rib', 'ribs', 'vareta', 'varetas'], ['tilt', 'inclinacao', 'inclinavel'], ['swivel', 'rotating', 'rotativo', 'rotativa', 'giratorio', 'giratoria'],
  ['wall', 'walls', 'parede', 'paredes'], ['wind', 'vento', 'ventos'], ['lighting', 'light', 'lights', 'iluminacao', 'luz', 'luzes'],
  ['backrest', 'backrests', 'encosto', 'encostos'], ['armrest', 'armrests', 'arm', 'arms', 'braco', 'bracos'], ['leg', 'legs', 'perna', 'pernas'],
  ['frame', 'frames', 'estrutura', 'estruturas'], ['slatted', 'slats', 'ripado', 'ripada', 'ripas'], ['tray', 'trays', 'tabuleiro', 'tabuleiros', 'bandeja', 'bandejas'],
  ['reclining', 'recline', 'recliner', 'recliners', 'reclinavel', 'reclinaveis'], ['quilted', 'acolchoado', 'acolchoada'], ['curved', 'curvo', 'curva', 'curvos', 'curvas'],
  ['square', 'quadrado', 'quadrada', 'quadrados', 'quadradas'], ['rectangular', 'retangular', 'retangulares'],
  ['small', 'pequeno', 'pequena', 'pequenos', 'pequenas'], ['large', 'big', 'grande', 'grandes'], ['dark', 'escuro', 'escura', 'escuros', 'escuras'],
  ['pale', 'claro', 'clara', 'claros', 'claras'], ['balcony', 'balconies', 'varanda', 'varandas'], ['quick', 'rapido', 'rapida'], ['dry', 'drying', 'secagem', 'secar'],
  ['resistant', 'resistente', 'resistentes'], ['motorised', 'motorized', 'motor', 'motorizado', 'motorizada'], ['electric', 'eletrico', 'eletrica'], ['anodised', 'anodized', 'anodizado', 'anodizada'],
  ['plastic', 'plastico'], ['ash', 'freixo'], ['fibre', 'fiber', 'fibra', 'fibras'], ['windproof', 'antivento'],
  ['fire', 'fogo', 'lareira', 'lareiras'], ['low', 'baixo', 'baixa', 'baixos', 'baixas'], ['charcoal', 'carvao'], ['powder-coated', 'powder coated', 'lacado', 'lacada', 'lacados'],
]

// Expressions of several words that name one kind of product.
const phrases = [
  // The shape of a corner sofa, and the seats people call by other names.
  ['em forma de l', 'corner'], ['forma de l', 'corner'], ['em l', 'corner'], ['l shaped', 'corner'], ['l shape', 'corner'],
  ['loveseat', 'sofa'], ['love seat', 'sofa'], ['sofa duplo', 'sofa'], ['conversation set', 'lounge set'], ['conversation sets', 'lounge set'],
  ['end table', 'sidetable'], ['end tables', 'sidetable'], ['mesa lateral', 'sidetable'], ['mesas laterais', 'sidetable'], ['mesa auxiliar', 'sidetable'],
  ['mesas auxiliares', 'sidetable'], ['mesinha', 'sidetable'], ['mesinhas', 'sidetable'],
  ['counter stool', 'bar chair'], ['counter stools', 'bar chair'], ['cadeira de balcao', 'bar chair'], ['cadeiras de balcao', 'bar chair'], ['banqueta', 'bar chair'], ['banquetas', 'bar chair'],
  ['wine fridge', 'wine'], ['wine cooler', 'wine'], ['resistente ao vento', 'resistant wind'], ['resistentes ao vento', 'resistant wind'],
  ['guarda sol', 'parasol'], ['guarda sois', 'parasol'],
  ['chapeu de sol', 'parasol'], ['chapeus de sol', 'parasol'],
  ['cama de dia', 'daybed'], ['camas de dia', 'daybed'], ['day bed', 'daybed'], ['day beds', 'daybed'],
  ['chaise longue', 'chaise'], ['chaise lounge', 'chaise'], ['repousa pes', 'ottoman'],
  ['chaise long', 'chaise'], ['sun bed', 'sunbed'], ['sun beds', 'sunbed'], ['cama de sol', 'sunbed'], ['camas de sol', 'sunbed'],
  ['sun lounger', 'lounger'], ['sun loungers', 'lounger'],
  ['lava loica', 'sink'], ['lava loicas', 'sink'], ['lava louca', 'sink'], ['lava loucas', 'sink'],
  // Both words stay, so that a search for the back alone still finds it.
  ['high backed', 'highback back'], ['high back', 'highback back'], ['encosto alto', 'highback encosto'],
  ['add on', 'accessory'], ['add ons', 'accessory'],
  ['cantilevers', 'side mast'], ['cantilever', 'side mast'],
  ['fire pits', 'firepit'], ['fire pit', 'firepit'], ['fire tables', 'firepit table'], ['fire table', 'firepit table'],
  ['mesas de fogo', 'firepit table'], ['mesa de fogo', 'firepit table'],
  ['mastro lateral', 'side mast'], ['mastro central', 'centre pole'], ['center pole', 'centre pole'],
  // The catalogue calls every bar seat a chair.
  ['banco de bar', 'bar chair'], ['bancos de bar', 'bar chair'], ['bar stool', 'bar chair'], ['bar stools', 'bar chair'],
  ['cadeira alta', 'bar chair'], ['cadeiras altas', 'bar chair'], ['banco alto', 'bar chair'], ['bancos altos', 'bar chair'], ['mesa alta', 'bar table'], ['mesas altas', 'bar table'],
  ['coffee table', 'coffeetable'], ['coffee tables', 'coffeetable'], ['mesa de centro', 'coffeetable'], ['mesas de centro', 'coffeetable'],
  ['side table', 'sidetable'], ['side tables', 'sidetable'], ['mesa de apoio', 'sidetable'], ['mesas de apoio', 'sidetable'],
  // The sets themselves are on Inspiration (asksForDiningSets). Among the products, their tables and chairs.
  ['dining set', 'dining'], ['dining sets', 'dining'], ['conjunto de jantar', 'dining'], ['conjuntos de jantar', 'dining'],
  ['conjunto jantar', 'dining'], ['conjunto refeicao', 'dining'], ['conjunto refeicoes', 'dining'],
  ['conjunto de refeicao', 'dining'], ['conjuntos de refeicao', 'dining'], ['conjunto de refeicoes', 'dining'], ['conjuntos de refeicoes', 'dining'],
  // The collections that carry the name of a place, as a Portuguese visitor writes it.
  ['sicilia', 'sicily'], ['berlim', 'berlin'], ['lisboa', 'lisbon'], ['atenas', 'athens'], ['corsega', 'corsica'], ['creta', 'crete'],
  ['sevilha', 'seville'], ['toquio', 'tokyo'], ['berna', 'bern'], ['versalhes', 'versailles'], ['taiti', 'tahiti'], ['dacar', 'dakkar'], ['dakar', 'dakkar'],
]
// "3 seater", "three-seat" and "três lugares" are one thing. Only a piece whose own text says it is found by it.
const NUMBERS = { two: 2, dois: 2, duas: 2, three: 3, tres: 3, four: 4, quatro: 4, five: 5, cinco: 5, six: 6, seis: 6, seven: 7, sete: 7, eight: 8, oito: 8, ten: 10, dez: 10 }
// Never (?<=…) in the site: on iPhones before iOS 16.4 the whole file would fail to load.
const SEATS = new RegExp(`\\b(\\d{1,2}|${Object.keys(NUMBERS).join('|')}) (?:seats?|seaters?|lugar|lugares|people|pessoas)(?= )`, 'g')
// "Table for 8": only at the end of what was typed, since a text can say "for 2" of anything.
const FOR_SEATS = new RegExp(` (?:for|para) (\\d{1,2}|${Object.keys(NUMBERS).join('|')})$`)
// The same, as it was typed: "6 seater table", "mesa de três lugares", "table for 6".
const NUMBER = `(?:\\d{1,2}|três|${Object.keys(NUMBERS).join('|')})`
const TYPED_SEATS = new RegExp(`(?:\\b(?:for|para|de|with|com) )?\\b${NUMBER}[ -](?:seats?|seaters?|lugar|lugares|people|pessoas)\\b| (?:for|para) ${NUMBER}$`, 'gi')

/** The same search without the number of people, when that finds something. Few texts say how many a piece seats. */
export function searchWithoutSeats(products, query) {
  const rest = query.trim().replace(TYPED_SEATS, ' ').replace(/ +/g, ' ').trim()
  return rest && rest !== query.trim() && searchProducts(products, rest, { limit: 1 }).length ? rest[0].toUpperCase() + rest.slice(1) : ''
}
// "3x3", "3,5 m" and "3 metros" are 300x300 cm, 350 cm and 300 cm. Only what can be the side of a piece of furniture.
const METRES = '(?:m|mts?|metros?|metres?|meters?)'
const SIDE = '([1-9](?:[.,]\\d{1,2})?|0[.,]\\d{1,2})'
const inCentimetres = side => Math.round(Number(side.replace(',', '.')) * 100)
const METRE_PAIR = new RegExp(`(^|\\s)${SIDE} ?${METRES}? ?[x×] ?${SIDE}(?: ?${METRES})?(?=\\s|$)`, 'gi')
const METRE = new RegExp(`(^|\\s)${SIDE} ?${METRES}(?=\\s|$)`, 'gi')
export const withCentimetres = query => query
  .replace(METRE_PAIR, (_, before, a, b) => `${before}${inCentimetres(a)}x${inCentimetres(b)} cm`)
  .replace(METRE, (_, before, side) => `${before}${inCentimetres(side)} cm`)

// Small words that say nothing about the product.
const fillers = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'com', 'para', 'e', 'a', 'o', 'the', 'and', 'with', 'for', 'of', 'in', 'ao', 'brand', 'marca'])

// "3 drawer", "three-drawer" and "três gavetas" too, for the parts the kitchens are named by.
const PARTS = { burner: 'burner', queimador: 'burner', drawer: 'drawer', gaveta: 'drawer', door: 'door', porta: 'door' }
const COUNTED = new RegExp(`\\b(\\d|double|triple|${Object.keys(NUMBERS).join('|')}) (${Object.keys(PARTS).join('|')})(?=e?s? )`, 'g')
const joinCounts = (text) => ` ${text} `.replace(COUNTED, (_, count, part) => `${{ double: 2, triple: 3 }[count] || NUMBERS[count] || count}${PARTS[part]} ${part}`).trim()

// A size reads the same however it is written: "350 cm" is "350cm", and "300 x 350 cm" is "300x350cm".
const joinSizes = (text) => text.replace(/(\d)(?: ?cm)? ?x ?(?=\d)/g, '$1x').replace(/ (\d[\dpx]*) cm(?= )/g, ' $1cm')

// In the text of a product each side is also a size, and so is each number of "166, 226 or 284 cm".
const withSides = (text) => text
  .replace(/(?: \d{2,3})+ (?:or|and|to|ou|e|a) \d{2,3}cm(?= )/g, (list) => list.replace(/\d(?= )/g, '$&cm'))
  .replace(/ (\d[\dp]*(?:x[\dp]+)+)cm(?= )/g, (size, sides) => `${size}${sides.split('x').map((side) => ` ${side}cm`).join('')}`)

// Light that shines, not a light colour: "light grey" is no lamp, and neither is the "lightness" of a parasol.
const COLOURS = 'grey|gray|beige|blue|brown|green|wood|cream|sand|taupe|pink|colour|color|frame|fabric'
const paleColours = (text) => text.replace(new RegExp(` light(?= (?:${COLOURS}) )`, 'g'), ' pale').replace(/ lighter /g, ' paler ').replace(/ lightness /g, ' ')

const joinPhrases = (query) => joinSizes(phrases.reduce((text, [phrase, word]) => text.replaceAll(` ${phrase} `, ` ${word} `), paleColours(` ${query} `)))
  .replace(SEATS, (_, number) => `${NUMBERS[number] || number}seats`).trim().replace(FOR_SEATS, (_, number) => ` ${NUMBERS[number] || number}seats`)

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

// The maker's texts about a parasol also say these, which are the names of other things to search for.
const advertWords = /\bpopular\b|\bbenchmark\b|\ball-round(?:er)?\b|\bedge of the table\b|\blaid tables\b/gi

function readDocument(product) {
  // Not its id: nobody reads it, and it keeps the names the product had before.
  const primary = normalizeSearchText(product.name)
  const secondary = normalizeSearchText([
    product.collectionName,
    product.collection,
    product.category === 'shade' && productCollectionLabel(product, true),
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
  ].filter(Boolean).join(' '))
  const details = normalizeSearchText(flattenValues([
    product.copy,
    ...[product.desc, product.tagline].map(text => product.category === 'shade' ? text?.replace(advertWords, ' ') : text),
    product.captions,
    product.materials,
    product.specs,
    product.dims,
    diningCapacity[product.id]?.map(({ seats, length, width }) => [seats + ' seats', length && length + 'x' + width + ' cm']),
    product.sizeOptions,
    // The sizes that only its page and its table of finishes have.
    product.category === 'kitchen' ? [] : measuredSizes(product).map(({ l, w, d, h }) => [l, w, d, h]),
    tableModels.get(product.id)?.sizes?.map(({ label }) => label),
    // Only a round canopy has a diameter.
    product.category === 'shade' && JSON.stringify([product.dims, product.sizeOptions]).includes('Dia.') && 'round',
    // As the showroom wrote it in docs/product-facts.csv.
    seatsText(product.seats),
  ]).join(' '))
  const words = normalizeSearchText(searchWords(product))
  const page = ` ${joinPhrases(normalizeSearchText(flattenValues([product.copy, shortTexts[product.id]]).join(' ')))} `

  return {
    // The text its page shows, for a search that names, facts and materials leave without an answer.
    page,
    primary, secondary, details: `${details} ${words}`,
    // A space before each word, so that "round" does not find "around".
    // A high back is a kind of chair, and most of them say it in that sentence only.
    said: withSides(` ${joinCounts(joinPhrases(`${primary} ${secondary} ${words}`))} ${page.includes(' highback ') ? 'highback back encosto ' : ''}`),
    texts: withSides(` ${joinPhrases(details)} `),
    names: categoryNames(product).map(normalizeSearchText),
  }
}

// The start of a word is enough in names. In the long texts a short word has to be whole: "capa" is not in "capacity".
// A short word with others after it was typed whole: the "bar" of "bar exterior" is no barbecue.
const says = (document, option, whole) => document.said.includes(whole && option.length < 4 ? ` ${option} ` : ` ${option}`)
  || document.texts.includes(option.length > 4 || (/\d/.test(option) && !(whole && option.length < 3)) ? ` ${option}` : ` ${option} `)

// The word as typed and its singular, in English and Portuguese.
const forms = (token) => (token.length < 4 ? [token] : [...new Set([
  token, token.replace(/s$/, ''), token.replace(/es$/, ''), token.replace(/oes$/, 'ao'), token.replace(/([ae])is$/, '$1l'),
])])

// "350 x 300" is the parasol of 300 x 350 too.
const turned = (token) => token.replace(/^(\d+)x(\d+)(cm)?$/, '$2x$1$3')

// "Cuba" is a table, and in Portuguese also the bowl of a sink. Whoever writes "sink" does not want the table.
const alsoMeans = new Map([['cuba', ['sink']], ['cubas', ['sink']]])

const tokenOptions = (token) => [...new Set([...forms(token), turned(token)].flatMap((form) => [...(synonymIndex.get(form) || [form]), ...(alsoMeans.get(form) || [])]))]

function scoreProduct(product, normalizedQuery, queryTokens, whole) {
  const document = productDocument(product)
  const tokenMatches = queryTokens.map((token, index) => tokenOptions(token).some((option) => says(document, option, (option === token || /^\d/.test(option)) && queryTokens.length > 1 && (whole || index < queryTokens.length - 1))))

  if (!tokenMatches.every(Boolean) && !document.names.includes(normalizedQuery)) return 0

  let score = 1
  // Whole words come before the start of one: "bar" is a bar table before it is the Bari.
  const name = ` ${document.primary} `
  if (document.primary === normalizedQuery) score += 600
  else if (name.startsWith(` ${normalizedQuery} `)) score += 320
  else if (name.includes(` ${normalizedQuery} `)) score += 220
  else if (document.primary.startsWith(normalizedQuery)) score += 120
  else if (document.primary.includes(normalizedQuery)) score += 60

  if (document.secondary.includes(normalizedQuery)) score += 120
  if (document.details.includes(normalizedQuery)) score += 40

  queryTokens.forEach((token) => {
    const options = tokenOptions(token)
    if (options.some((option) => name.includes(` ${option} `))) score += 100
    else if (options.some((option) => name.includes(` ${option}`))) score += 60
    else if (options.some((option) => document.primary.includes(option))) score += 50
    if (options.some((option) => document.secondary.includes(option))) score += 30
    if (options.some((option) => document.details.includes(option))) score += 10
  })

  // "Cadeira preta" asks for a chair, and then for the sets with one.
  const kind = KIND_OF_TYPE[getProductFacets(product).productType[0]]
  if (kind && !isSet(product) && queryTokens.some((token) => synonymIndex.get(token)?.includes(kind))) score += 90
  if (product.tag) score += 3
  return score
}

const KIND_OF_TYPE = { sofa: 'sofa', modular: 'sofa', chair: 'chair', armchair: 'chair', table: 'table', 'bar-table': 'table', 'coffee-table': 'table', 'side-table': 'table', 'sun-lounger': 'lounger', 'day-bed': 'daybed' }
// These words are said of the furniture first. A module of a kitchen answers after it, unless its own words are there too.
const namesAny = (tokens, words) => tokens.some((token) => words.some((word) => tokenOptions(token).includes(word)))
const HOUSE_WORDS = ['set', 'table', 'outdoor', 'furniture', 'bar', 'stool']
const KITCHEN_WORDS = ['kitchen', 'barbecue', 'burner', 'storage', 'worktop', 'cabinet', 'drawer', 'door', 'island', 'wine', 'waste', 'module', 'fridge', 'sink', 'steel', 'stainless', 'accessory', 'kamado']

// The "bar" of "outdoor bar" is a word by itself before it is the start of "barbecue".
const exactSearch = (products, query, limit) => {
  const whole = wordSearch(products, query, limit, true)
  return whole.length ? whole : wordSearch(products, query, limit, false)
}

function wordSearch(products, query, limit, whole) {
  const normalizedQuery = normalizeSearchText(query).replace(/(\d)cm\b/g, '$1 cm')
  if (!normalizedQuery) return []

  const words = joinCounts(joinPhrases(normalizedQuery)).split(' ').filter(Boolean)
  const meaningful = words.filter((word) => !fillers.has(word))
  const queryTokens = meaningful.length ? meaningful : words
  const seen = new Set()
  const furnitureFirst = namesAny(queryTokens, HOUSE_WORDS) && !namesAny(queryTokens, KITCHEN_WORDS)

  return products
    .map((product, index) => ({
      product,
      index,
      last: furnitureFirst && product.category === 'kitchen' ? 1 : 0,
      score: scoreProduct(product, normalizedQuery, queryTokens, whole),
    }))
    .filter(({ product, score }) => {
      const key = product.id || product.name
      if (!score || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => a.last - b.last || b.score - a.score || a.index - b.index || a.product.name.localeCompare(b.product.name))
    .slice(0, limit)
    .map(({ product }) => product)
}

// What a Portuguese page says of the same facts. Its words arrive with the first page in Portuguese.
const portuguesePages = new WeakMap()
function portuguesePage(product) {
  if (!hasPortuguese()) return ''
  if (!portuguesePages.has(product)) {
    const { ptSpecValue } = portuguese()
    const said = flattenValues([product.materials, product.specs]).map(ptSpecValue)
    portuguesePages.set(product, `${joinPhrases(normalizeSearchText(said.join(' ')))} `)
  }
  return portuguesePages.get(product)
}

// "Rede" and "botões" are only in the sentence on the page. It answers last, so it never adds to a list that
// a name, a fact or a material already gives. Only whole words count: "cover" is not "covered".
function textSearch(products, query, limit) {
  const words = joinPhrases(normalizeSearchText(query)).split(' ').filter((word) => word && !fillers.has(word))
  if (!words.length) return []
  const options = words.map(tokenOptions)
  return products.filter((product) => {
    const document = productDocument(product)
    const page = document.page + portuguesePage(product)
    return options.every((oneOf) => oneOf.some((option) => says(document, option) || page.includes(` ${option} `)))
  }).slice(0, limit)
}

// While a word is still being typed, the words it can become: "guarda-s" already finds the parasols.
const complete = [...new Set([...phrases.map(([phrase]) => phrase), ...synonymGroups.flat().map(normalizeSearchText)])]
function unfinishedSearch(products, query, limit) {
  const words = normalizeSearchText(query).split(' ')
  for (let start = 0; start < words.length; start += 1) {
    const typed = words.slice(start).join(' ')
    const before = words.slice(0, start).join(' ')
    const same = tokenOptions(typed)
    const endings = typed.length < 2 ? [] : complete.filter((term) => term.startsWith(typed) && !same.includes(term))
    const found = [...new Set(endings.flatMap((term) => exactSearch(products, `${before} ${term}`, limit)))]
    if (found.length) return found.slice(0, limit)
  }
  return []
}

// One letter added, missing or changed, or two in each other's place.
function withinOneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1
  const restA = a.slice(i)
  const restB = b.slice(i)
  return restA.slice(1) === restB || restA === restB.slice(1) || restA.slice(1) === restB.slice(1)
    || (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
}

// What visitors misspell: the names, and then the words of furniture. A price is not a colour ("preto").
const WELL_WRITTEN = new Set(['preco', 'precos', 'price', 'prices', 'pizza', 'forno', 'oven'])
const commonWords = [...new Set(synonymGroups.flat().map(normalizeSearchText))].filter((word) => word.length >= 4 && !word.includes(' '))

function correctQuery(products, query) {
  const names = products.flatMap((product) => [product.name, product.ptName, product.collectionName, ...brandsOf(product)].map((value) => normalizeSearchText(value).split(' ')))
  const vocabulary = [...new Set(names.flat())].filter((word) => word.length >= 5)
  // "Borabora" and "Alutwist" are two words.
  const joined = new Map(names.flatMap((words) => words.slice(1).map((word, index) => [words[index] + word, words[index] + ' ' + word])))
  const collections = [...new Set(products.filter(({ category }) => category !== 'kitchen').flatMap((product) => [product.collectionName, product.collection, product.fabricMaker, ...brandsOf(product)].flatMap((value) => normalizeSearchText(value).split(' '))))]
  const near = (word, list) => list.find((candidate) => candidate[0] === word[0] && withinOneEdit(word, candidate) && !tokenOptions(word).includes(candidate))
  const words = normalizeSearchText(query).split(' ').map((word) => {
    if (word.length < 4 || WELL_WRITTEN.has(word) || synonymIndex.has(word) || exactSearch(products, word, 1).length) return word
    if (joined.has(word)) return joined.get(word)
    // Four letters are too few to guess an ordinary word from.
    if (word.length === 4) return near(word, collections)
    return near(word, vocabulary) || near(word, commonWords) || near(word, collections) || vocabulary.find((candidate) => withinOneEdit(word, candidate))
  })
  return words.every(Boolean) ? words.join(' ') : ''
}

const SET = /\b(?:sets?|conjuntos?)\b/g
const withoutSet = query => normalizeSearchText(query).replace(SET, ' ').replace(/ +/g, ' ').trim()
// The words the sets of Inspiration are named by.
const wordsOfSets = new Set(inspirationSets.flatMap(({ name, ptName }) => normalizeSearchText(`${name} ${ptName}`).split(' ')))

const wordsToFind = text => joinPhrases(withoutSet(text)).split(' ').filter(word => word && !fillers.has(word))
// Most sets are called by their pieces: "Florida Dining Table & Orlando Armchairs". Those titles name a set without the word.
const titlesOfSets = inspirationSets.flatMap(({ name, ptName, pieces }) => [name, ptName].map(title => ({
  words: wordsToFind(title), saysSet: normalizeSearchText(title).search(SET) >= 0, ids: pieces.map(({ id }) => id),
})))
const setsNamed = query => {
  const typed = wordsToFind(query)
  const saysSet = normalizeSearchText(query).search(SET) >= 0
  const named = titlesOfSets.filter(title => (saysSet || !title.saysSet) && title.words.every(word => typed.includes(word)))
  // A shorter title can be inside a longer one: only the one that says the most was typed.
  const most = Math.max(...named.map(({ words }) => words.length))
  return named.filter(({ words }) => words.length === most)
}

/** Whether a search is for sets of a table and its chairs, by name or not. They are on Inspiration, not among the products. */
export function asksForDiningSets(query) {
  const text = normalizeSearchText(query)
  if (/\b(?:dining sets?|conjuntos? (?:de )?(?:jantar|refeicao|refeicoes))\b/.test(text)) return true
  const named = wordsToFind(text)
  if (!named.length || !named.every(word => wordsOfSets.has(word))) return false
  return text.search(SET) >= 0 || setsNamed(text).length > 0
}

// A search for a table describes one variant. Don't pair a length on one
// row with a different row's capacity, or assume a diameter for Laguna.
const seatsBeforeSize = new RegExp(' (?:for|para) (' + NUMBER + ') (?=\\d{2,3}(?:cm| cm|x| x))')
function tableRequest(text) {
  const pair = text.match(/\b(\d{2,3})x(\d{2,3})(?:cm)?\b/)
  const sides = pair ? pair.slice(1).map(Number) : [...text.matchAll(/\b(\d{2,3})cm\b/g)].map(match => Number(match[1]))
  const counts = [...text.matchAll(/\b(\d{1,2})seats\b/g)]
  const seats = counts.length === 1 ? Number(counts[0][1]) : null
  const tableLength = text.match(/\b(?:lisbon|table|mesa) (\d{3})$/)?.[1]
  if (!sides.length && tableLength) sides.push(Number(tableLength))
  if (!seats && !sides.length) return null
  return size => (!seats || size.seats === seats) && sides.every(side => side === size.width || side === size.length)
    && (!pair || Math.max(...sides) === size.length && Math.min(...sides) === size.width)
}

export function searchProducts(products, query, { limit = Number.POSITIVE_INFINITY } = {}) {
  if (asksTheShop(query)) return []
  query = withCentimetres(query)
  const typed = normalizeSearchText(query)
  if (/\b(?:mesas? (?:altas?|de bar)|bar tables?|high tables?)\b/.test(typed)) {
    products = products.filter(product => getProductFacets(product).productType.includes('bar-table'))
    query = typed.replace(/\bhigh tables?\b/, 'bar table')
  }
  if (seatsBeforeSize.test(typed)) query = typed.replace(seatsBeforeSize, ' $1 seats ')
  const request = tableRequest(joinPhrases(normalizeSearchText(query)))
  if (request) products = products.filter(product => !diningCapacity[product.id] || diningCapacity[product.id].some(request))
  if (/\b(sicily|sicilia)\b/.test(typed)) {
    const words = text => normalizeSearchText(text).replace(/\bsicilia\b/, 'sicily').split(' ').sort().join(' ')
    const named = expandProductCollection(products.filter(p => p.id === 'sicily-modular-set'), 'sicily')
      .find(p => p.part && [p.name, p.ptName].some(name => words(name) === words(typed)))
    if (named) return [named].slice(0, limit)
  }
  // Only an unqualified table and a small number imply seats, not a dimension or SKU.
  const seats = typed.match(/^(mesa|table|dining table|mesa de jantar) (\d{1,2})$/)
  if (seats) query = seats[1] + ' for ' + seats[2]
  const exact = exactSearch(products, query, limit)
  if (exact.length) return exact
  // "Laguna set": the set is on Inspiration, and its table and chairs are here.
  if (asksForDiningSets(query)) {
    const pieces = exactSearch(products, withoutSet(query), limit)
    if (pieces.length) return pieces
    const ids = new Set(setsNamed(query).flatMap(set => set.ids))
    if (ids.size) return products.filter(({ id }) => ids.has(id)).slice(0, limit)
  }
  const read = textSearch(products, query, limit)
  if (read.length) return read
  const unfinished = unfinishedSearch(products, query, limit)
  return unfinished.length ? unfinished : exactSearch(products, correctQuery(products, query), limit)
}

const collectionOf = (product) => product.collectionName || product.collection

/** The collection whose name was typed, with the pieces its page shows and the address of that page. */
export function findProductCollectionMatch(products, query) {
  const asked = joinPhrases(normalizeSearchText(query)).replace(/^(?:collection|colecao) /, '').replace(/ (?:collection|colecao)$/, '')
  const pieces = asked ? products.filter((product) => normalizeSearchText(collectionOf(product)) === asked) : []
  if (!pieces.length) return null

  const name = collectionOf(pieces[0])
  const key = pieces[0].category === 'kitchen' ? pieces[0].collection : slug(name)
  const own = new Set(pieces.map((product) => getProductFacets(product).category))
  const category = PRODUCT_CATEGORIES.map((one) => one.key).find((one) => own.has(one))
  // The same list as the page that opens, so the number here is the number there.
  const found = category === 'kitchen' ? refineProductResults(products, { category, collection: key }) : collectionPieces(products, key, category)
  // One piece is a product, not a collection.
  if (found.length < 2) return null

  return {
    key, name, category, products: found, count: found.length,
    // The whole collection, not its first piece.
    image: collectionCovers.get(key) || productThumbnail(found[0]),
    path: `/products?cat=${category}&collection=${encodeURIComponent(key)}`,
  }
}


/** What a search finds, as the results page lists it, and the collection it names. */
export function findResults(products, query) {
  const collection = findProductCollectionMatch(products, query)
  const pieces = expandProductCollection(searchProducts(products, query), collection?.key)
  query = withCentimetres(query)
  const text = joinPhrases(normalizeSearchText(query).replace(seatsBeforeSize, ' $1 seats '))
  const request = tableRequest(text.replace(/^(?:mesa|table|dining table|mesa de jantar) (\d{1,2})$/, '$1seats'))
  const found = request ? pieces.map(piece => {
    const sizes = diningCapacity[piece.id]?.filter(request)
    return sizes?.length === 1 ? withDiningSize(piece, sizes[0].seats) : piece
  }) : pieces
  return { collection, found }
}
