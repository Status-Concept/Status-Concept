let texts = { filterLabelsPt: {}, ptSpecValue: value => value, ptTaglines: {}, translations: {} }
let loading
let loaded = false

/** Brings the Portuguese texts (src/data/portuguese.js) once. Whoever reads in English never downloads them. */
export function loadPortuguese() {
  loading ??= import('../data/portuguese.js').then(module => {
    texts = module
    loaded = true
  }).catch(error => {
    loading = undefined
    throw error
  })
  return loading
}

export const hasPortuguese = () => loaded

/** The Portuguese texts. A Portuguese page is only drawn when they are here (src/hooks/usePortuguese.js). */
export const portuguese = () => texts
