/** What was typed, or nothing when it has no letter and no number: a space or a "!" asks for nothing. */
export const searchText = value => (/[\p{L}\p{N}]/u.test(value || '') ? value.trim() : '')

/** A text as the search reads it: without accents, capitals or punctuation. */
export function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    // "300 × 350" and "75,5": the sign between two sides, and one decimal, stay with their numbers.
    .replace(/(\d) ?× ?(?=\d)/g, '$1x')
    .replace(/(\d)[.,](\d)(?!\d)/g, '$1p$2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
