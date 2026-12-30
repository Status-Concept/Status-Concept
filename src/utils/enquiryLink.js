import { whatsappUrl } from './whatsapp'

// Windows and several email programs cut links longer than about 2,000 characters.
export const MAX_LINK = 1900

// When the text does not fit, the addresses of the pieces go first: the names and finishes say the same.
// If it still does not fit, the link carries a notice and the page copies the text.
const fit = (link, text, notice, compact) => {
  // Only the list builder knows which links are automatic. A pasted URL is a note.
  const href = (compact ? [text, compact] : [text]).map(link).find(whole => whole.length <= MAX_LINK)
  return href ? { href, complete: true } : { href: link(notice), complete: false }
}

export const enquiryMailto = ({ to, subject, body, notice, compact }) => fit(
  text => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`, body, notice, compact)

export const enquiryWhatsapp = ({ body, notice, compact }) => fit(whatsappUrl, body, notice, compact)

export const pasteNotice = pt => pt
  ? 'Cole aqui o pedido que copiou do site.'
  : 'Please paste here the enquiry you copied from the website.'
