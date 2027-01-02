import { asks, centimetres, hasAnswers, isDone, isMeasured, keep, MORE, readKept, sheet } from './sheet.js'

const TYPES = [['all', 'Tudo'], ['lounge', 'Salas'], ['dining', 'Refeições'], ['tables', 'Mesas'], ['sunlounger', 'Espreguiçadeiras'], ['kitchen', 'Cozinhas'], ['shade', 'Chapéus'], ['pergola', 'Pérgulas'], ['left', 'Por preencher']]
const FILE = 'produtos-statvs.csv'
// What is asked about the product itself. The last two only when the site does not say it yet.
const ABOUT = [['ref', 'Referência'], ['price', 'Preço com IVA (€)'], ['time', 'Prazo de entrega'], ['materials', 'Materiais'], ['colours', 'Cores e tecidos']]

function make(tag, attributes = {}, ...children) {
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) if (value !== false && value !== undefined) element.setAttribute(name, value)
  element.append(...children)
  return element
}
const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Every product with what the site does not know about it: a place to write each thing, and the sizes along the picture. */
export function showMeasures(root, { products, logo, picture, storage = window.localStorage }) {
  const typed = readKept(storage)
  let type = 'all'

  const count = make('strong')
  const bar = make('progress', { max: products.length, value: 0, 'aria-label': 'Produtos preenchidos' })
  const send = make('button', { type: 'button', class: 'ms-send' }, 'Enviar')
  const note = make('p', { class: 'ms-note', role: 'status' })
  const nothing = make('p', { class: 'ms-nothing', hidden: '' })
  const search = make('input', { type: 'search', placeholder: 'Procurar', 'aria-label': 'Procurar', autocomplete: 'off' })

  function write(key, name, value) {
    typed[key] = { ...typed[key], [name]: value }
    if (!value.trim()) delete typed[key][name]
    if (!Object.keys(typed[key]).length) delete typed[key]
    note.textContent = keep(storage, typed) ? '' : 'Este aparelho não está a guardar. Envie antes de fechar a página.'
    update()
  }

  function field(key, name, label, title, attributes = {}, tag = 'input') {
    const input = make(tag, { autocomplete: 'off', 'aria-label': `${label}: ${title}`, ...attributes })
    input.value = typed[key]?.[name] || ''
    input.addEventListener('input', () => write(key, name, input.value))
    return make('label', { class: 'is-' + name }, make('span', {}, label), input)
  }

  function size(key, name, label, title, smallest, unit = 'cm') {
    const element = field(key, name, label, title, { inputmode: 'decimal', maxlength: 8, placeholder: unit })
    const input = element.querySelector('input')
    const check = () => {
      const wrong = Boolean(input.value.trim()) && !centimetres(input.value, smallest)
      input.toggleAttribute('data-wrong', wrong)
      input.setAttribute('aria-invalid', wrong)
      return wrong
    }
    input.addEventListener('input', () => input.removeAttribute('data-wrong'))
    input.addEventListener('change', () => { if (check()) note.textContent = unit === 'cm' ? 'Em centímetros, por exemplo 180.' : 'Só o número, por exemplo 6.' })
    check()
    return element
  }

  function pieceOf(product, piece) {
    const [key, part, view] = piece
    const title = part ? `${product.name}, ${part}` : product.name
    const most = asks(piece, 'm') ? ' máxima' : ''
    const round = asks(piece, 'r')
    const element = make('div', { class: 'ms-piece', role: 'group', 'aria-label': title },
      make('h3', {}, part),
      make('div', { class: 'ms-plan' }, size(key, 'w', round ? 'Diâmetro' : 'Largura' + most, title), ...(round ? [] : [size(key, 'd', most ? 'Fundo máximo' : 'Fundo', title)]),
        make('img', { src: picture(view), alt: '', loading: 'lazy', decoding: 'async' })),
      make('div', { class: 'ms-more' }, ...Object.entries(MORE).filter(([name]) => asks(piece, name)).map(([name, [label, smallest]]) => size(key, name, label, title, smallest, name === 'p' ? 'nº' : 'cm'))))
    return { piece, element }
  }

  function soldOf(product) {
    const buttons = ['sim', 'não'].map(answer => {
      const button = make('button', { type: 'button' }, answer === 'sim' ? 'Sim' : 'Não')
      button.addEventListener('click', () => write(product.id, 'sold', typed[product.id]?.sold === answer ? '' : answer))
      return { answer, button }
    })
    return { buttons, element: make('div', { class: 'ms-sold', role: 'group', 'aria-label': `Ainda se vende? ${product.name}` }, make('span', {}, 'Ainda se vende?'), ...buttons.map(({ button }) => button)) }
  }

  const cards = products.map(product => {
    const pieces = product.pieces.map(piece => pieceOf(product, piece))
    const sold = soldOf(product)
    const about = ABOUT.filter(([name]) => !['materials', 'colours'].includes(name) || product[name]).map(([name, label]) => field(product.id, name, label, product.name, name === 'price' ? { inputmode: 'decimal' } : {}))
    const rest = make('div', { class: 'ms-rest' },
      ...(pieces.length ? [make('div', { class: 'ms-pieces' }, ...pieces.map(item => item.element))] : []),
      make('div', { class: 'ms-about' }, ...about,
        ...(product.question ? [field(product.id, 'answer', product.question, product.name, { rows: 2 }, 'textarea')] : []),
        field(product.id, 'notes', 'Notas', product.name, { rows: 2 }, 'textarea')))
    const element = make('article', { class: 'ms-card' + (pieces.length === 1 ? ' is-one' : '') },
      make('header', {}, ...(product.photo ? [make('img', { src: picture(product.photo), alt: '', loading: 'lazy', decoding: 'async' })] : []),
        make('div', {}, make('h2', {}, product.name), ...(product.known ? [make('p', {}, 'Já temos: ' + product.known)] : []))),
      make('div', {}, sold.element, rest))
    return { product, pieces, sold, rest, element, words: plain([product.name, ...product.pieces.map(([, part]) => part)].join(' ')) }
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
      const fits = (type === 'all' || (type === 'left' ? !isDone(product, typed) : product.type === type)) && words.every(word => own.includes(word))
      element.hidden = !fits
      shown += fits
    }
    nothing.hidden = shown > 0
    nothing.textContent = type === 'left' && !search.value.trim() ? 'Está tudo preenchido.' : 'Nada com esse nome.'
  }

  function update() {
    for (const { product, pieces, sold, rest, element } of cards) {
      const answer = typed[product.id]?.sold
      sold.buttons.forEach(item => item.button.setAttribute('aria-pressed', item.answer === answer))
      rest.hidden = answer === 'não'
      element.classList.toggle('is-done', isDone(product, typed))
      for (const item of pieces) item.element.classList.toggle('is-done', isMeasured(item.piece, typed[item.piece[0]]))
    }
    const done = products.filter(product => isDone(product, typed)).length
    count.textContent = `${done} de ${products.length}`
    bar.value = done
    send.disabled = !hasAnswers(products, typed)
  }

  async function sendSheet() {
    const file = new File([sheet(products, typed)], FILE, { type: 'text/csv' })
    // On a phone the file goes straight to WhatsApp or email. A computer keeps it with the downloads.
    if (window.matchMedia?.('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Produtos STATVS' })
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
    make('header', { class: 'ms-top' }, make('img', { src: logo, alt: 'STATVS', width: 104 }), make('h1', {}, 'O que falta saber'), make('p', {}, 'Preencha o que souber, com as medidas em centímetros. Pode parar e continuar depois neste aparelho. No fim, carregue em Enviar.')),
    make('nav', { class: 'ms-filter', 'aria-label': 'Filtrar' }, search, make('div', {}, ...chips)),
    make('main', {}, ...cards.map(card => card.element), nothing),
    make('footer', { class: 'ms-bar' }, make('div', {}, make('p', {}, count, ' produtos'), bar, note), send),
  )
  update()
}
