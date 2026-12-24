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

export function enquiryText({ name, email, phone, interest, message, product }, pt) {
  const topic = (pt && INTERESTS[interest]) || interest
  const labels = pt ? ['Nome', 'Email', 'Telefone', 'Interesse', 'Sobre'] : ['Name', 'Email', 'Phone', 'Interest', 'About']
  const details = [name, email, phone, topic]
  // The ready-made message names the product or material. Someone who writes their own leaves it out.
  if (product && !message.includes(product)) details.push(product)
  return {
    // With the name in it, email programs do not join the enquiries of different people.
    subject: (pt ? 'Pedido através do site — ' : 'Website enquiry — ')
      + [name, topic || product || (pt ? 'Geral' : 'General')].filter(Boolean).join(' · '),
    body: details.map((value, index) => `${labels[index]}: ${value || '—'}`).join('\n') + `\n\n${message}`,
  }
}
