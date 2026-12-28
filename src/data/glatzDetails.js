import { glatzProductDetails, glatzProducts } from './glatzProducts'

// The parasol sheets as the site shows them. glatzProducts.js stays as imported.
// - The imported description runs the headline into the text and ends with a line of registrations.
// - "100% solar protection" is not what the fabric does: it filters more than 98% of UV rays.
// - The Palazzo Noblesse says "450 to 700", over a list of sizes that starts at 400 and at 350 × 350.
// - The number of fabric qualities is left out where the sheet lists more classes than it counts.
// - The maker speaks of itself as "we", and writes the same sign or word in several ways.
const inOurWords = [
  ['with our bestseller', 'with this Glatz bestseller'],
  ['the regal shade-giver in our range', 'the regal shade-giver in the Glatz range'],
  ['We have used all of our experience', 'Glatz has used all of its experience'],
  ['Our iconic giant', 'The iconic giant'],
  ['our largest side-mast parasol', 'the largest Glatz side-mast parasol'],
  ['level of our parasol technologies', 'level of Glatz parasol technologies'],
  ['With our fixed ground anchors', 'With the fixed ground anchors of Glatz'],
  [' and lightness within us', ' and lightness'],
  ['Our wind-resistant', 'The wind-resistant'],
  ['of our F-line Pro', 'of the Glatz F-line Pro'],
  ['of our robust F-line Pro', 'of the robust Glatz F-line Pro'],
  ['into our windproof F-line Pro', 'into the windproof Glatz F-line Pro'],
  ['easily withstand with wind', 'easily withstand wind'],
  ['is heigh adjustable', 'is height-adjustable'],
  ['Hell parts of', 'Parts of'],
  ['into the ribs and mast provide Glatz quality', 'into the ribs and mast provides Glatz quality'],
  ['With its look of a classic parasol roof', 'With the look of a classic parasol roof'],
  ['night becomes romantic day', 'night becomes a romantic day'],
  ['corrosion resistant', 'corrosion-resistant'],
  ['café terrace or at a blustery', 'café terrace and at a blustery'],
  ['assorted fixations and the appropriate flounce', 'various fixings and a matching valance'],
  ['powdercoated', 'powder-coated'],
  ['rib ends Fabric', 'rib ends. Fabric'],
  ['we use only the best materials', 'Glatz uses only the best materials'],
  ['of our windproof', 'of the Glatz windproof'],
  ['stylish, classy 360 degrees solar protection', 'stylish 360-degree sun protection'],
  ['360 degrees rotation', '360-degree rotation'],
  ['high wind stability up to 100km/h', 'high wind stability, up to 100 km/h'],
  ['allrounder', 'all-rounder'],
  ['Opposite opening principle', 'Opposing opening principle'],
  ['Natural anodised aluminium, powder-coated', 'Natural anodised aluminium or powder-coated'],
  ['Typical Palazzo Noblesse. Premium materials, high-quality manufacturing and elegant design.', 'Premium materials, high-quality manufacturing and elegant design are typical of Palazzo Noblesse.'],
  ['\u2205', 'Ø'],
  ['(R)', '®'],
  [/(\d)-(\d)/g, '$1–$2'],
  [/ - /g, ' – '],
  [/(\d)(mm|km\/h)/g, '$1 $2'],
]
const glatzText = text => inOurWords.reduce((words, [from, to]) => words.replaceAll(from, to), text)

// "Base, Ground socket, Wall console" is one list, so only its first word has a capital.
const inOneSentence = value => value.replace(/, (?:Ground|Wall|Grass|Balcony) /g, part => part.toLowerCase())

const describe = ({ desc, tagline }) => {
  const text = tagline.replace(/\s[A-Z][A-Z-]+(?:\(R\))?(?: \S+)?, Int\. [^,]*$/, '')
  return (desc && text.startsWith(desc + ' ') ? `${desc}. ${text.slice(desc.length + 1)}` : text)
    .replace('ensures 100% solar protection', 'filters more than 98% of UV rays')
    .replace('At 450 to 700 centimetres', 'At up to 700 centimetres')
}

const countsFabrics = value => /^\d+ .*[Ff]abric qualit/.test(value)

const arrange = product => {
  const agrees = value => !countsFabrics(value) || parseInt(value, 10) === product.colors.length
  return {
    ...product,
    desc: glatzText(product.desc),
    tagline: glatzText(describe(product)),
    specs: product.specs.filter(spec => agrees(spec.value)).map(spec => ({ ...spec, value: inOneSentence(glatzText(spec.value)) })),
    materials: product.materials.filter(agrees).map(glatzText),
  }
}

export const glatzDetails = Object.fromEntries(Object.entries(glatzProductDetails).map(([id, product]) => [id, arrange(product)]))

/** The parasols of the lists, with the same corrections. */
export const glatzList = glatzProducts.map(product => ({ ...product, desc: glatzText(product.desc), tagline: glatzText(describe(product)) }))
