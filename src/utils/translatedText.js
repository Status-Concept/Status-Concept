// Text inside these stays as it was written.
export const UNTRANSLATED = 'script, style, noscript, svg, textarea, [data-no-translate]'

/** The same text in the words of a dictionary, with the spaces around it. A text the dictionary does not have stays. */
export function translatedText(value, words) {
  const text = value.trim()
  return Object.hasOwn(words, text) ? value.replace(text, () => words[text]) : value
}
