import { sizeText } from './sizeText.js'
import { parseDimensions } from './parseDimensions.js'

const types = {
  'Barbecue > Gas > 4 Burner': ['Gas barbecue, four burners', 'Churrasqueira a gás, quatro queimadores'],
  'Barbecue > Gas > 6 Burner': ['Gas barbecue, six burners', 'Churrasqueira a gás, seis queimadores'],
  'Outdoor Kitchen > 4 Burner': ['Barbecue module, four burners', 'Módulo com churrasqueira, quatro queimadores'],
  'Outdoor Kitchen > 6 Burner': ['Barbecue module, six burners', 'Módulo com churrasqueira, seis queimadores'],
  'Outdoor Kitchen > Fridges': ['Fridge module', 'Módulo com frigorífico'],
  'Outdoor Kitchen > Sinks': ['Sink module', 'Módulo com lava-loiça'],
  'Outdoor Kitchen > Sink and Fridge': ['Sink and fridge module', 'Módulo com lava-loiça e frigorífico'],
  'Outdoor Kitchen > Side Burner': ['Side burner module', 'Módulo com queimador lateral'],
  'Outdoor Kitchen > Sear Station': ['Sear station module', 'Módulo com queimador para selar'],
  'Outdoor Kitchen > Module': ['Outdoor kitchen module', 'Módulo de cozinha de exterior'],
}

// Letters after a measurement: width (also written L, for length), height and depth.
const ptSides = { W: 'L', L: 'L', H: 'A', D: 'P' }

/** "4345" becomes "4,345" in English; Portuguese writes "4345" and "90 000". */
function numberText(value, pt) {
  const [whole, decimals] = String(value).replace(/,/g, '').split('.')
  const groups = whole.replace(/\B(?=(\d{3})+$)/g, pt ? '\u00a0' : ',')
  return (pt && whole.length < 5 ? whole : groups) + (decimals ? (pt ? ',' : '.') + decimals : '')
}

function sizesText(text, pt) {
  const read = parseDimensions(text)
  if (!read) return ''
  const number = side => numberText(side.replace(/\s*cm$/, ''), pt)
  // Some modules only give the worktop: its area says so.
  const area = text.match(/([\d.]+) ?SqM/)
  if (area) return `${pt ? 'Tampo' : 'Worktop'}: ${number(read.w)} × ${number(read.d)} cm (${numberText(area[1], pt)} m²)`
  if (!read.w || !read.d || !read.h || !/cm$/.test(read.w)) return ''
  const sizes = `${[read.w, read.d, read.h].map(number).join(' × ')} cm ${pt ? '(L × P × A)' : '(W × D × H)'}`
  const open = text.match(/([\d.]+)cm \(D - when hood is open\)/)
  if (open) return sizes + (pt
    ? `. A profundidade não conta a tampa nem os comandos, que ficam salientes; com a tampa aberta são ${numberText(open[1], pt)} cm`
    : `. The depth leaves out the lid and the controls, which stick out; with the lid open it is ${open[1]} cm`)
  if (/back of unit to front of worktop/.test(text)) return sizes + (pt ? ', da traseira do móvel à frente do tampo' : ', from the back of the unit to the front of the worktop')
  return sizes
}

function powerText(text, pt) {
  const total = text.match(/^([\d,]+) BTU \(([\d.]+) ?KW\)$/)
  if (total) return `${numberText(total[1], pt)} BTU (${numberText(total[2], pt)} kW)`
  const burners = text.match(/^([\d,]+) BTU \(([\d,]+) BTU per main burner, ([\d,]+) BTU for rear burner, so total is [\d,]+ x (\d+) \+/)
  if (!burners) return ''
  const [, sum, main, rear, count] = burners
  return pt
    ? `${numberText(sum, pt)} BTU (${count} queimadores principais de ${numberText(main, pt)} e um traseiro de ${numberText(rear, pt)})`
    : `${sum} BTU (${count} main burners of ${main} and a rear burner of ${rear})`
}

function areaText(text, pt) {
  const area = text.match(/^([\d.]+)(?:cm)? x ([\d.]+)cm \(([\d.]+)cm2\)$/)
  return area ? `${numberText(area[1], pt)} × ${numberText(area[2], pt)} cm (${numberText(area[3], pt)} cm²)` : ''
}

/**
 * A line of a product sheet as the page shows it, in both languages: types in plain words, measurements always as
 * width × depth × height, power and area with the same signs. The numbers are the ones the supplier gives.
 */
export function specText(value, pt) {
  const text = String(value ?? '')
  if (types[text]) return types[text][pt ? 1 : 0]
  const written = areaText(text, pt) || powerText(text, pt) || sizesText(text, pt) || sizeText(text, pt)
  return pt ? written.replace(/\(([WLHD])\)/g, (_, side) => `(${ptSides[side]})`) : written
}
