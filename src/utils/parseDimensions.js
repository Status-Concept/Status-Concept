const SIDE = { W: 'w', L: 'w', D: 'd', H: 'h' }
const NUMBER = String.raw`(\d+(?:\.\d+)?\s*(?:cm|mm|m)?)`
// "80cm (W)", also with a remark after the letter: "57.5cm (D - exc. hood)".
const AFTER = new RegExp(NUMBER + String.raw`\s*\(([WLHD])\b([^)]*)\)`, 'g')
// "(D)70cm"
const BEFORE = new RegExp(String.raw`\(([WLHD])\)\s*` + NUMBER, 'g')

/**
 * Reads the width, depth and height of a supplier text, exactly as written.
 * `exact` is false when the text says more than a table can: a remark in brackets,
 * a second value for the same side, or a measurement of the work surface only.
 */
export function parseDimensions(text) {
  const source = String(text || '')
  let found = [...source.matchAll(AFTER)].map(([, value, letter, remark]) => ({ value, letter, remark }))
  if (!found.length) found = [...source.matchAll(BEFORE)].map(([, letter, value]) => ({ value, letter, remark: '' }))
  const sides = { w: null, d: null, h: null }
  let repeated = false
  for (const { value, letter } of found) {
    const side = SIDE[letter]
    if (sides[side]) repeated = true
    else sides[side] = value.replace(/\s/g, '')
  }
  if (Object.values(sides).filter(Boolean).length < 2) return null
  const remark = found.some(item => item.remark.trim()) || /\([a-z]+ [^)]*\)/.test(source) || /work-surface/i.test(source)
  return { ...sides, exact: !repeated && !remark }
}
