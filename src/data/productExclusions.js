// Exclude the withdrawn rectangular set, including re-imports from its WhatsApp photo.
export function isWithdrawnSet(item) {
  return ['id', 'productId', 'product_id', 'img', 'src', 'name', 'ptName', 'productName', 'sourcePath'].some(key =>
    /12dcc5bab655|20210805[-_ ]?wa0027|^(?:mesa retangular|rectangular dining table & armchairs)\b/i.test(item?.[key] || ''))
}

// The source catalogue identifies seven products as rattan. Bonaire's
// imported copy omits the material, but its approved photograph shows wicker.
export const excludedRattanIds = new Set([
  'bonaire-able',
  'monaco-side-table',
  'pietra-dining-armchair',
  'pietra-dining-chair',
  'st-tropez-high-side-table',
  'st-tropez-low-side-table',
  'st-malo-swivel-daybed',
  'st-malo-yacht-daybed',
  // The Calia sofa-set photo shows woven/rattan armchair sides and is a combined set.
  'local-product-1d8e527f1fa3',
])

export const isRattanProduct = (product) => {
  const materialEvidence = [product.name, product.desc, product.sourcePath, product.specs?.material, ...(product.materialFamilies || [])].filter(Boolean).join(' ')
  return excludedRattanIds.has(product.id) || /\b(?:rattan|wicker)\b/i.test(materialEvidence)
}
