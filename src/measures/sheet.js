// What was typed stays in this browser until it is sent: the site has nowhere to keep it.
export const KEPT = 'statvs-medidas'
const SMALLEST = 10
const LARGEST = 1500

/** Centimetres as people write them ("82,5"), or nothing when it cannot be the size of a piece. */
export function centimetres(text) {
  const value = Number(String(text ?? '').trim().replace(/\s*cm$/i, '').replace(',', '.'))
  return value >= SMALLEST && value <= LARGEST ? value : undefined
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

/** A round piece has one size: how wide it is. */
export const isDone = (typed = {}, round) => Boolean(centimetres(typed.w) && (round || centimetres(typed.d)))

const QUOTE = '\u0022'
const cell = text => [QUOTE, ';', '\n'].some(mark => text.includes(mark)) ? QUOTE + text.replaceAll(QUOTE, QUOTE + QUOTE) + QUOTE : text
const number = value => value ? String(value).replace('.', ',') : ''

/** The measured pieces as a file that Excel opens. The first column says which piece each line is about. */
export function sheet(products, typed) {
  const lines = products.flatMap(product => product.pieces.flatMap(([key, part, , round]) => {
    const { w, d } = typed[key] || {}
    const width = centimetres(w)
    const depth = round ? width : centimetres(d)
    return width || depth ? [[key, product.name, part || product.name, number(width), number(depth)].map(cell).join(';')] : []
  }))
  return '\ufeff' + ['id;produto;peca;largura_cm;fundo_cm', ...lines].join('\r\n') + '\r\n'
}
