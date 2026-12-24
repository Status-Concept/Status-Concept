import { CONTACT } from '../data/showrooms'

export function whatsappUrl(message) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`
}
