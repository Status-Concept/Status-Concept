// What was typed stays in this browser until it is sent: the site has nowhere to keep it.
export const KEPT = 'statvs-medidas'
const LARGEST = 1500

/** Centimetres as people write them ("82,5"), or nothing when it cannot be a size. A piece is never under 10 cm wide. */
export function centimetres(text, smallest = 10) {
  const value = Number(String(text ?? '').trim().replace(/\s*cm$/i, '').replace(',', '.'))
  return value >= smallest && value <= LARGEST ? value : undefined
}

export function readKept(storage) {
  try {
    const kept = JSON.parse(storage.getItem(KEPT))
    return kept && typeof kept === 'object' && !Array.isArray(kept) ? kept : {}
  } catch {
    return {}
  }
}

/** False when the browser refuses to keep it, so the page can say so. */
export function keep(storage, typed) {
  try {
    storage.setItem(KEPT, JSON.stringify(typed))
    return true
  } catch {
    return false
  }
}

/** What goes with the width and the depth, and the smallest number each one takes. */
export const MORE = { h: ['Altura', 1], s: ['Altura do assento', 5] }
export const asks = ([, , , marks = ''], what) => what === 'h' || marks.includes(what)
const isRound = piece => asks(piece, 'r')
/** The lengths missing from a product whose width and depth the site already has. */
export const lengthsOf = ({ lengths = '' }) => Object.keys(MORE).filter(name => lengths.includes(name))
const moreOf = piece => Object.keys(MORE).filter(name => asks(piece, name))
const isLong = (typed, name) => Boolean(centimetres(typed?.[name], MORE[name][1]))

export const isMeasured = (piece, typed) => Boolean(centimetres(typed?.w) && (isRound(piece) || centimetres(typed?.d)) && moreOf(piece).every(name => isLong(typed, name)))

/** Done: nothing left to write. */
export function isDone(product, typed) {
  const own = typed[product.id]
  return Boolean(own?.ref && own.price) && lengthsOf(product).every(name => isLong(own, name)) && product.pieces.every(piece => isMeasured(piece, typed[piece[0]]))
}

const QUOTE = '\u0022'
const SPECIAL = [QUOTE, ';', '\n', '\r']
// A text that starts like a formula would be run by the spreadsheet.
const safe = text => /^[=+@-]/.test(text) ? `'${text}` : text
const cell = text => SPECIAL.some(mark => text.includes(mark)) ? QUOTE + text.replaceAll(QUOTE, QUOTE + QUOTE) + QUOTE : text
const number = value => value ? String(value).replace('.', ',') : ''
const ABOUT = ['ref', 'price']
const TITLES = ['id', 'produto', 'peca', 'referencia', 'preco_eur', 'largura_cm', 'fundo_cm', 'altura_cm', 'assento_cm']

/** The answers as a file that Excel opens: a line about each product and one for each measured piece. */
export function sheet(products, typed) {
  const more = (key, names) => Object.keys(MORE).map(name => number(names.includes(name) && centimetres(typed[key]?.[name], MORE[name][1])))
  const lines = products.flatMap(product => {
    const own = [...ABOUT.map(name => safe((typed[product.id]?.[name] || '').trim())), '', '', ...more(product.id, lengthsOf(product))]
    const pieces = product.pieces.flatMap(piece => {
      const [key, part] = piece
      const width = centimetres(typed[key]?.w)
      const sizes = [number(width), number(isRound(piece) ? width : centimetres(typed[key]?.d)), ...more(key, moreOf(piece))]
      return sizes.some(Boolean) ? [[key, product.name, part || product.name, ...ABOUT.map(() => ''), ...sizes]] : []
    })
    return [...(own.some(Boolean) ? [[product.id, product.name, '', ...own]] : []), ...pieces]
  })
  const row = cells => cells.map(cell).join(';')
  return '\ufeff' + [TITLES, ...lines].map(row).join('\r\n') + '\r\n'
}
export const hasAnswers = (products, typed) => sheet(products, typed).trim().includes('\n')
