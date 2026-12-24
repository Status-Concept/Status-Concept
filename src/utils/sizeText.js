const SPACE = ' '
const cm = number => number + SPACE + 'cm'

/** Units and signs of a measurement: "57.5cm x 60cm" becomes "57.5 cm × 60 cm", with a decimal comma in Portuguese. */
export function measureText(value, pt) {
  const text = String(value ?? '')
    .replace(/(\d) ?SqM\b/g, `$1${SPACE}m²`)
    .replace(/(\d) ?(cm|mm)\b/g, `$1${SPACE}$2`)
    // Not (?<=…): on iPhones before iOS 16.4 the whole file would fail to load.
    .replace(/([\d)m]) x (?=[\d(])/g, '$1 × ')
  return pt ? text.replace(/(\d)\.(\d+)(?=\s?(?:cm|mm|m²|×))/g, '$1,$2') : text
}

/** A size as the page shows it: the catalogue writes "Dia. 350cm", "300x300cm" or "60cm Kamado Table". */
export function sizeText(value, pt) {
  const text = String(value ?? '')
  const round = text.match(/^Dia\. ?([\d.]+) ?cm$/)
  if (round) return `Ø${SPACE}${cm(round[1])}`
  const sides = text.match(/^([\d.]+) ?x ?([\d.]+) ?cm$/)
  if (sides) return `${sides[1]} × ${cm(sides[2])}`
  const width = text.match(/^([\d.]+) ?cm width$/)
  if (width) return cm(width[1]) + (pt ? ' de largura' : ' wide')
  const table = text.match(/^([\d.]+) ?cm Kamado Table$/)
  if (table) return pt ? `Mesa Kamado de ${cm(table[1])}` : `${cm(table[1])} Kamado table`
  const egg = text.match(/^(\d+)" Egg [—–-] ([\d.]+) ?cm Cabinet$/)
  if (egg) return pt ? `Kamado Egg de ${egg[1]}" · armário de ${cm(egg[2])}` : `${egg[1]}" Kamado Egg · ${cm(egg[2])} cabinet`
  return measureText(text, pt)
}
