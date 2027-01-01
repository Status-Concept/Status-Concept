import { inspirationSets } from '../../../data/inspirationSets'
import { products } from '../sample'
import { offSite } from './offSite'

// Two tables are on the site only as photographs of Inspiration, with pieces that have no page of their own.
const onlyPhotographed = ['bern', 'bella-reclining-dining-set']

/** Everything that can stand on a terrace: what the site shows, and then what it does not. */
export const range = [...products, ...inspirationSets.filter(set => onlyPhotographed.includes(set.id)).map(set => ({ id: set.id, name: set.ptName, nameEn: set.name, collection: set.ptCollection || set.collection, category: 'dining' })), ...offSite]
export const rangeById = Object.fromEntries(range.map(product => [product.id, product]))

export const kinds = [['lounge', 'Salas'], ['dining', 'Refeições'], ['tables', 'Mesas'], ['kitchen', 'Cozinhas'], ['sunlounger', 'Espreguiçadeiras'], ['shade', 'Chapéus'], ['pergola', 'Pérgulas']]
  .map(([key, name]) => ({ key, name, ids: range.filter(product => product.category === key).map(product => product.id) }))

const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const words = Object.fromEntries(range.map(product => [product.id, plain([product.name, product.nameEn, product.collection, kinds.find(kind => kind.key === product.category).name].join(' '))]))
/** The pieces with every word of the search, in any order and with or without accents. */
export const search = text => { const wanted = plain(text).split(/\s+/).filter(Boolean); return kinds.map(kind => ({ ...kind, ids: kind.ids.filter(id => wanted.every(word => words[id].includes(word))) })).filter(kind => kind.ids.length) }
