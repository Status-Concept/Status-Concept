// Notes of the import: where a record came from, and the advert of its old shop, which no page shows.
// The brand stays on the products that show it. `heroImage` was the picture of the cards before their settings: no page opens it.
const INTERNAL = ['description', 'sourcePath', 'sourceCollection', 'url', 'sourceUrl', 'reviewedAt', 'approvalStatus', 'heroImage']

// The import filled the empty texts with a line of its own: "Lounge piece, based on the … model." No page shows it.
const isImportLine = value => typeof value === 'string' && /^[\w &]+ piece, based on the .+ model\.?$/.test(value)

export function withoutInternal(product) {
  const hidden = !product.supplier ? [...INTERNAL, 'supplier'] : INTERNAL
  return Object.fromEntries(Object.entries(product).filter(([field, value]) => !hidden.includes(field) && !isImportLine(value)))
}
