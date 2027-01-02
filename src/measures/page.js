import { centimetres, isDone, keep, readKept, sheet } from './sheet.js'

const TYPES = [['all', 'Tudo'], ['lounge', 'Salas'], ['dining', 'Refeições'], ['tables', 'Mesas'], ['sunlounger', 'Espreguiçadeiras'], ['kitchen', 'Cozinhas'], ['shade', 'Chapéus'], ['left', 'Por preencher']]
const FILE = 'medidas-statvs.csv'

function make(tag, attributes = {}, ...children) {
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) if (value !== false && value !== undefined) element.setAttribute(name, value)
  element.append(...children)
  return element
}
const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Every piece without a size, with its photograph, its picture from above and a place along each side to write it. */
export function showMeasures(root, { products, logo, picture, storage = window.localStorage }) {
  const typed = readKept(storage)
  const all = products.flatMap(product => product.pieces)
  const pieceDone = ([key, , , round]) => isDone(typed[key], round)
  let type = 'all'

  const count = make('strong')
  const bar = make('progress', { max: all.length, value: 0, 'aria-label': 'Peças com medida' })
  const send = make('button', { type: 'button', class: 'ms-send' }, 'Enviar')
  const note = make('p', { class: 'ms-note', role: 'status' })
  const nothing = make('p', { class: 'ms-nothing', hidden: '' })
  const search = make('input', { type: 'search', placeholder: 'Procurar', 'aria-label': 'Procurar', autocomplete: 'off' })

  const box = (key, side, label, title) => {
    const input = make('input', { inputmode: 'decimal', maxlength: 8, placeholder: 'cm', autocomplete: 'off', enterkeyhint: 'next', 'aria-label': `${label} em centímetros: ${title}` })
    input.value = typed[key]?.[side] || ''
    const check = () => {
      const wrong = Boolean(input.value.trim()) && !centimetres(input.value)
      input.toggleAttribute('data-wrong', wrong)
      input.setAttribute('aria-invalid', wrong)
    }
    input.addEventListener('input', () => {
      typed[key] = { ...typed[key], [side]: input.value }
      if (!input.value.trim()) delete typed[key][side]
      if (!Object.keys(typed[key]).length) delete typed[key]
      input.removeAttribute('data-wrong')
      note.textContent = keep(storage, typed) ? '' : 'Este aparelho não está a guardar. Envie antes de fechar a página.'
      update()
    })
    input.addEventListener('change', () => {
      check()
      if (input.hasAttribute('data-wrong')) note.textContent = 'Em centímetros, por exemplo 180.'
    })
    check()
    return make('label', { class: 'is-' + side }, make('span', {}, label), input)
  }

  const cards = products.map(product => {
    const pieces = product.pieces.map(piece => {
      const [key, part, view, round] = piece
      const title = part ? `${product.name}, ${part}` : product.name
      const element = make('div', { class: 'ms-piece' + (round ? ' is-round' : ''), role: 'group', 'aria-label': title },
        make('h3', {}, part),
        make('div', { class: 'ms-plan' }, box(key, 'w', round ? 'Diâmetro' : 'Largura', title), ...(round ? [] : [box(key, 'd', 'Fundo', title)]),
          make('img', { src: picture(view), alt: '', loading: 'lazy', decoding: 'async' })))
      return { piece, element }
    })
    const element = make('article', { class: 'ms-card' + (pieces.length === 1 ? ' is-one' : '') },
      make('header', {}, make('img', { src: picture(product.photo), alt: '', loading: 'lazy', decoding: 'async' }), make('h2', {}, product.name)),
      make('div', { class: 'ms-pieces' }, ...pieces.map(item => item.element)))
    return { product, pieces, element, words: plain([product.name, ...product.pieces.map(([, part]) => part)].join(' ')) }
  })

  const chips = TYPES.map(([name, label]) => {
    const chip = make('button', { type: 'button', 'aria-pressed': name === type }, label)
    chip.addEventListener('click', () => {
      type = name
      chips.forEach(other => other.setAttribute('aria-pressed', other === chip))
      filter()
    })
    return chip
  })

  // Only when asked: a card never leaves while somebody is still writing on it.
  function filter() {
    const words = plain(search.value.trim()).split(/\s+/)
    let shown = 0
    for (const { product, element, words: own } of cards) {
      const fits = (type === 'all' || (type === 'left' ? !product.pieces.every(pieceDone) : product.type === type)) && words.every(word => own.includes(word))
      element.hidden = !fits
      shown += fits
    }
    nothing.hidden = shown > 0
    nothing.textContent = type === 'left' && !search.value.trim() ? 'Está tudo preenchido.' : 'Nada com esse nome.'
  }

  function update() {
    for (const { pieces } of cards) for (const { piece, element } of pieces) element.classList.toggle('is-done', pieceDone(piece))
    const done = all.filter(pieceDone).length
    count.textContent = `${done} de ${all.length}`
    bar.value = done
    send.disabled = !Object.values(typed).some(({ w, d }) => centimetres(w) || centimetres(d))
  }

  async function sendSheet() {
    const file = new File([sheet(products, typed)], FILE, { type: 'text/csv' })
    // On a phone the file goes straight to WhatsApp or email. A computer keeps it with the downloads.
    if (window.matchMedia?.('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Medidas STATVS' })
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }
    const address = URL.createObjectURL(file)
    const link = make('a', { href: address, download: FILE })
    link.click()
    setTimeout(() => URL.revokeObjectURL(address), 10000)
    note.textContent = `Ficheiro ${FILE} nas transferências. Mande-o a quem lhe enviou esta página.`
  }

  search.addEventListener('input', filter)
  send.addEventListener('click', sendSheet)
  root.className = 'ms-page'
  root.replaceChildren(
    make('header', { class: 'ms-top' }, make('img', { src: logo, alt: 'STATVS', width: 104 }), make('h1', {}, 'Quanto mede?'), make('p', {}, 'Escreva a largura e o fundo, em centímetros. Pode parar e continuar depois neste aparelho.')),
    make('nav', { class: 'ms-filter', 'aria-label': 'Filtrar' }, search, make('div', {}, ...chips)),
    make('main', {}, ...cards.map(card => card.element), nothing),
    make('footer', { class: 'ms-bar' }, make('div', {}, make('p', {}, count, ' peças'), bar, note), send),
  )
  update()
}
