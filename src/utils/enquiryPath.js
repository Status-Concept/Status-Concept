import { interestOf } from './enquiryText.js'

const pieceParams = ({ name: [name, ptName = name], category, page }) => ({
  product: name, ...(ptName !== name && { product_pt: ptName }), interest: interestOf(category), ...(page && { page }),
})

/**
 * The address of the form with something to ask about. The form writes the message in the language it is open in,
 * so the name goes in both: [English, Portuguese]. `page` is the page of the piece, without the language.
 */
export const enquiryPath = piece => '/contact?' + new URLSearchParams({ enquiry: '1', ...pieceParams(piece) })

/** The form for visiting a showroom: with a piece, with the saved list (`terrace`), or with nothing chosen yet. */
export const visitPath = ({ showroom, terrace, piece } = {}) => '/contact?' + new URLSearchParams({
  visit: '1', ...(showroom && { showroom }), ...(terrace && { terrace: '1' }), ...(piece && pieceParams(piece)),
})

/** The first line of a request to visit. `showroom` is one of SHOWROOMS, or nothing while none is chosen. */
export function visitLine({ showroom, name, list }, pt) {
  const place = pt ? (showroom ? 'o showroom ' + showroom.ofPt : 'um showroom') : (showroom ? `the ${showroom.name} showroom` : 'a showroom')
  const what = list ? (pt ? ' para ver estas peças:' : ' to see these pieces:') : name ? (pt ? ' para ver: ' : ' to see: ') + name + '.' : '.'
  return (pt ? 'Gostaria de visitar ' : 'I would like to visit ') + place + what
}

/** The form for a project of an architect or decorator, or of a hotel or restaurant. */
export const projectPath = visitor => '/contact?' + new URLSearchParams({ visitor })

/** What an address of the form asks about, in the language of the page. */
export function askedProduct(params, pt) {
  return (pt && params.get('product_pt')) || params.get('product') || ''
}

// Only a page of a product: anybody can write an address, and this one ends in a message to the showroom.
const PRODUCT_PAGE = /^\/product\/[\w%.~-]+\/?(\?[\w%=&.~+*-]*)?$/
export const askedPage = params => (PRODUCT_PAGE.test(params.get('page') || '') ? params.get('page') : '')

/** The form for somebody who looked for something the site did not find, with the words that were searched. */
export const searchedPath = query => '/contact?' + new URLSearchParams({ searched: query.replace(/\s+/g, ' ').trim().slice(0, 100) })

/** The form for seeing samples of a piece in a showroom, with the choices of its page or of the materials page. */
export function samplesPath({ showroom, ...choices }) {
  const chosen = Object.entries({ ...choices, showroom }).filter(([, value]) => value)
  return '/contact?' + new URLSearchParams([['enquiry', '1'], ['bespoke', '1'], ['interest', 'Outdoor Furniture'], ['intent', 'samples'], ...chosen])
}

/** The form for a question about one finish of the materials page. */
export const finishPath = choice => '/contact?' + new URLSearchParams({ bespoke: '1', intent: 'finish', interest: 'Outdoor Furniture', ...choice })

/** The form for a question about caring for furniture. */
export const CARE_PATH = '/contact?about=care'

/** The first line of the message when the address says what it is about and names no piece. */
export function openingLine(params, pt) {
  if (params.get('about') === 'care') return pt ? 'Gostaria de saber como cuidar do meu mobiliário: ' : 'I would like advice on caring for my furniture: '
  const searched = (params.get('searched') || '').replace(/\s+/g, ' ').trim().slice(0, 100)
  return searched && (pt ? 'Procurava: ' : 'I was looking for: ') + searched + '.'
}
