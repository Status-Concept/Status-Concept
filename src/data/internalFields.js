// Notes of the import: where a record came from. The brand stays on the products that show it.
const INTERNAL = ['sourcePath', 'sourceCollection', 'url', 'sourceUrl', 'reviewedAt', 'approvalStatus']

// The import filled the empty texts with a line of its own: "Lounge piece, based on the … model." No page shows it.
const isImportLine = value => typeof value === 'string' && /^[\w &]+ piece, based on the .+ model\.?$/.test(value)

export function withoutInternal(product, withdrawn) {
  const hidden = withdrawn || !product.supplier ? [...INTERNAL, 'supplier'] : INTERNAL
  return Object.fromEntries(Object.entries(product).filter(([field, value]) => !hidden.includes(field) && !isImportLine(value)))
}
