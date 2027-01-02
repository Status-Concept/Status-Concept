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

/** What goes with the width and the depth of a piece, and the smallest number each one takes. */
export const MORE = { h: ['Altura', 1], s: ['Altura do assento', 5], p: ['Pessoas', 1] }
export const asks = ([, , , marks = ''], what) => what === 'h' || marks.includes(what)
const isRound = piece => asks(piece, 'r')

export const isMeasured = (piece, { w, d } = {}) => Boolean(centimetres(w) && (isRound(piece) || centimetres(d)))

/** Done: no longer sold, or sold and with the size of every piece. The rest is for whoever knows it. */
export function isDone(product, typed) {
  const sold = typed[product.id]?.sold
  return sold === 'não' || (sold === 'sim' && product.pieces.every(piece => isMeasured(piece, typed[piece[0]])))
}

const QUOTE = '\u0022'
const SPECIAL = [QUOTE, ';', '\n', '\r']
// A text that starts like a formula would be run by the spreadsheet.
const safe = text => /^[=+@-]/.test(text) ? `'${text}` : text
const cell = text => SPECIAL.some(mark => text.includes(mark)) ? QUOTE + text.replaceAll(QUOTE, QUOTE + QUOTE) + QUOTE : text
const number = value => value ? String(value).replace('.', ',') : ''
const ABOUT = ['sold', 'ref', 'price', 'time', 'materials', 'colours', 'answer', 'notes']
const TITLES = ['id', 'produto', 'peca', 'ainda_se_vende', 'referencia', 'preco_eur', 'prazo', 'materiais', 'cores', 'resposta', 'notas', 'largura_cm', 'fundo_cm', 'altura_cm', 'assento_cm', 'pessoas']

/** The answers as a file that Excel opens: a line about each product and one for each measured piece. */
export function sheet(products, typed) {
  const lines = products.flatMap(product => {
    const about = ABOUT.map(name => safe((typed[product.id]?.[name] || '').trim()))
    const own = about.some(Boolean) ? [[product.id, product.name, '', ...about]] : []
    if (typed[product.id]?.sold === 'não') return own
    const pieces = product.pieces.flatMap(piece => {
      const [key, part] = piece
      const { w, d, ...more } = typed[key] || {}
      const sizes = [centimetres(w), isRound(piece) ? centimetres(w) : centimetres(d), ...Object.entries(MORE).map(([name, [, smallest]]) => asks(piece, name) && centimetres(more[name], smallest))]
      return sizes.some(Boolean) ? [[key, product.name, part || product.name, ...ABOUT.map(() => ''), ...sizes.map(number)]] : []
    })
    return [...own, ...pieces]
  })
  const row = cells => TITLES.map((_, index) => cell(cells[index] || '')).join(';')
  return '\ufeff' + [TITLES, ...lines].map(row).join('\r\n') + '\r\n'
}
export const hasAnswers = (products, typed) => sheet(products, typed).trim().includes('\n')
