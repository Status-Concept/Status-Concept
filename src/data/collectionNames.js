// The suppliers' files give one family several names: "LISBON", "Lisbon Dining" and "Lisbon".
// Every list, product page, filter and search uses the one from here.
const pieceWords = /[\s-]+(?:sun|sofa|dining|dinning|lounge|daybed|reclining|modular)$/i
const oneCase = name => name === name.toUpperCase() || name === name.toLowerCase()

export const familyName = name => {
  const family = (name || '').replace(pieceWords, '')
  return oneCase(family) ? family.toLowerCase().replace(/(^|[\s-])\S/g, letter => letter.toUpperCase()) : family
}

// The same name in an address. Links saved before the names were joined still open their family.
export const familySlug = slug => slug.replace(pieceWords, '').replace(/^taupe$/, 'bali')
