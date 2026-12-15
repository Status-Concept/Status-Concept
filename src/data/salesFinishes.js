// Distinguish offers with the same title using the finishes in the 2026 sales sheet.
// Keys are offer IDs. The PDF page numbering includes the cover.
const finishes = {
  'sale-2026-17': ['Dark grey ceramic', 'Cerâmica cinzento-escura'],
  'sale-2026-18': ['Beige White Cave Stone ceramic', 'Cerâmica Beige White Cave Stone'],
  'sale-2026-25': ['Light grey · Unpadded', 'Cinzento-claro · Sem acolchoamento'],
  'sale-2026-26': ['Light grey · Padded', 'Cinzento-claro · Acolchoada'],
  'sale-2026-28': ['Matt grey frame · Storm', 'Estrutura cinzenta mate · Storm'],
  'sale-2026-29': ['Light grey frame · Storm', 'Estrutura cinzento-clara · Storm'],
  'sale-2026-30': ['Beige frame · Ivory white', 'Estrutura bege · Branco marfim'],
  'sale-2026-31': ['Black · Ice ceramic', 'Preto · Cerâmica Ice'],
  'sale-2026-32': ['Cream · Cappuccino ceramic', 'Creme · Cerâmica Cappuccino'],
  'sale-2026-33': ['Black · Ice ceramic', 'Preto · Cerâmica Ice'],
  'sale-2026-34': ['Cream · Cappuccino ceramic', 'Creme · Cerâmica Cappuccino'],
  'sale-2026-36': ['White frame · Dark grey · Display item', 'Estrutura branca · Cinzento-escuro · Exposição'],
  'sale-2026-37': ['White frame · Light grey', 'Estrutura branca · Cinzento-claro'],
  'sale-2026-38': ['White frame · Light grey', 'Estrutura branca · Cinzento-claro'],
  'sale-2026-39': ['White frame · White', 'Estrutura branca · Branco'],
  'sale-2026-40': ['White frame · Khaki', 'Estrutura branca · Caqui'],
  'sale-2026-41': ['White frame · Charcoal', 'Estrutura branca · Antracite'],
  'sale-2026-42': ['Charcoal frame · White', 'Estrutura antracite · Branco'],
  'sale-2026-43': ['Charcoal frame · Light grey', 'Estrutura antracite · Cinzento-claro'],
  'sale-2026-45': ['White frame · Grey', 'Estrutura branca · Cinzento'],
  'sale-2026-46': ['Graphite frame · Grey', 'Estrutura grafite · Cinzento'],
  'sale-2026-47': ['White frame · Grey', 'Estrutura branca · Cinzento'],
  'sale-2026-48': ['Charcoal frame · Grey', 'Estrutura antracite · Cinzento'],
  'sale-2026-53': ['Charcoal aluminium', 'Alumínio antracite'],
  'sale-2026-54': ['Permateak aluminium', 'Alumínio Permateak'],
  'sale-2026-55': ['Beige rope', 'Corda bege'],
  'sale-2026-56': ['Light grey rope', 'Corda cinzento-clara'],
  'sale-2026-57': ['Carbon grey rope', 'Corda cinzento-carbono'],
}

export function labelledOffer(offer, pt) {
  const finish = finishes[offer.id]?.[pt ? 1 : 0]
  return finish ? { ...offer, subtitle: offer.subtitle + ' · ' + finish } : offer
}
