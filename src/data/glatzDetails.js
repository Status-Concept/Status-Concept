import { glatzProductDetails } from './glatzProducts'

// The parasol sheets as the site shows them. glatzProducts.js stays as imported.
// - The imported description runs the headline into the text and ends with a line of registrations.
// - "100% solar protection" is not what the fabric does: it filters more than 98% of UV rays.
// - The Palazzo Noblesse says "450 to 700", over a list of sizes that starts at 400 and at 350 × 350.
// - The number of fabric qualities is left out where the sheet lists more classes than it counts.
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
    tagline: describe(product),
    specs: product.specs.filter(spec => agrees(spec.value)),
    materials: product.materials.filter(agrees),
  }
}

export const glatzDetails = Object.fromEntries(Object.entries(glatzProductDetails).map(([id, product]) => [id, arrange(product)]))
