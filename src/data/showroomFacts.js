// What only the showroom can say. An empty value shows nothing on the site: fill in only what is confirmed.
// Every text goes in both languages: ['English', 'Português'].
export const SHOWROOM_FACTS = {
  // "Delivery and care", on the Showrooms page: one sentence for each line.
  delivery: {
    area: null, // where furniture is delivered
    assembly: null, // who assembles it, and whether it is included
    time: null, // how long a piece takes to arrive
    warranty: null, // what is covered, and for how long
  },
  // Next to the button of the contact form and in its confirmation.
  reply: {
    time: null, // when the visitor gets an answer
    languages: null, // the languages the team speaks
  },
  // Two or three sentences for each material, shown on the Materials page and on the page about care:
  // { en: ['What it is good for.', 'How to clean it.'], pt: ['Para que serve.', 'Como se limpa.'] }
  care: { teak: null, aluminium: null, rope: null, fabric: null, ceramic: null },
  // Inside each showroom. `photos`: { src, width, height, alt: ['English', 'Português'] }, with the file in
  // public/photography/showrooms. `setUp`: kinds of product, which seldom change: ['a complete kitchen, large parasols', 'uma cozinha completa, chapéus grandes'].
  showrooms: {
    'quinta-do-lago': { photos: [], setUp: null },
    almancil: { photos: [], setUp: null },
  },
}

const inLanguage = (text, pt) => text?.[pt ? 1 : 0]?.trim() || ''

/** The confirmed sentences of a group, in the language of the page and in the order they are written above. */
export const confirmedLines = (group, pt) => Object.values(group || {}).map(text => inLanguage(text, pt)).filter(Boolean)

export const CARE_MATERIALS = {
  teak: ['Teak', 'Teca'],
  aluminium: ['Aluminium', 'Alumínio'],
  rope: ['Rope', 'Corda'],
  fabric: ['Fabric', 'Tecido'],
  ceramic: ['Ceramic', 'Cerâmica'],
}

/** The materials that already have advice: [{ key, title, lines }]. */
export const materialAdvice = (care, pt) => Object.entries(CARE_MATERIALS)
  .map(([key, titles]) => ({ key, title: titles[pt ? 1 : 0], lines: (care?.[key]?.[pt ? 'pt' : 'en'] || []).map(line => line.trim()).filter(Boolean) }))
  .filter(({ lines }) => lines.length > 0)
