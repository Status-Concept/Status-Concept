import { SHOWROOMS } from '../data/showrooms.js'

// The enquiry as text. The contact page uses it for the prepared email, WhatsApp and the copy
// button, and workers/enquiry for the email that it sends, so the showroom always reads the same.
export const INTERESTS = {
  'Outdoor Furniture': 'Mobiliário de exterior',
  'Shade Solutions': 'Soluções de sombra',
  'Outdoor Kitchens': 'Cozinhas de exterior',
  'General Enquiry': 'Pedido geral',
}

/** The interest a request starts with, from the category of the piece. */
export const interestOf = category => ({ shade: 'Shade Solutions', kitchen: 'Outdoor Kitchens' })[category] || 'Outdoor Furniture'

// Stricter than "something@something": nobody can answer an address with a slip in it.
// A domain may have accents. Before the @ an accent is nearly always a slip, so the page asks.
const word = "[\\w!#$%&'*+/=?^`{|}~\\-]+"
const letter = '\\p{L}\\p{M}\\d'
const EMAIL = new RegExp(`^${word}(?:\\.${word})*@(?:[${letter}](?:[${letter}\\-]*[${letter}])?\\.)+\\p{L}[${letter}\\-]*[${letter}]$`, 'u')
export const isEmail = value => EMAIL.test(value)

/** Who is asking, for those who want to say so. */
export const VISITORS = {
  home: ['A homeowner', 'Particular'],
  design: ['An architect or interior designer', 'Arquiteto ou decorador'],
  hospitality: ['A hotel or restaurant', 'Hotel ou restaurante'],
}

/** A day of the calendar (2027-01-12) as people say it. Nothing for anything else. */
export function dayText(day, pt) {
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(day) ? day + 'T12:00:00Z' : NaN)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(pt ? 'pt-PT' : 'en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })
}

export function enquiryText({ name, email, phone, interest, message, product, visitor, showroom, day, place }, pt) {
  const topic = (pt && INTERESTS[interest]) || interest
  // The ready-made message names the product or material. Someone who writes their own leaves it out.
  const about = product && !message.includes(product) ? product : ''
  const always = [[pt ? 'Nome' : 'Name', name], ['Email', email], [pt ? 'Telefone' : 'Phone', phone], [pt ? 'Interesse' : 'Interest', topic]]
  const onlyIfSaid = [
    [pt ? 'Sou' : 'I am', Object.hasOwn(VISITORS, visitor || '') && VISITORS[visitor][pt ? 1 : 0]],
    ['Showroom', SHOWROOMS.find(({ key }) => key === showroom)?.name],
    [pt ? 'Dia preferido' : 'Preferred day', dayText(day, pt)],
    [pt ? 'Local do terraço' : 'Terrace location', place],
    [pt ? 'Sobre' : 'About', about],
  ].filter(([, value]) => value)
  return {
    // With the name in it, email programs do not join the enquiries of different people.
    subject: (pt ? 'Pedido através do site — ' : 'Website enquiry — ')
      + [name, topic || product || (pt ? 'Geral' : 'General')].filter(Boolean).join(' · '),
    body: [...always, ...onlyIfSaid].map(([label, value]) => `${label}: ${value || '—'}`).join('\n') + `\n\n${message}`,
  }
}
