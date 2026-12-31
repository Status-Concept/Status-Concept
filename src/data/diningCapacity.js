// Confirmed lengths and capacities of the Lisbon table (furnitureSizes.js).
// Laguna seats six armchairs (listTexts.js); no diameter was supplied.
export const lisbonSizes = [
  { length: 166, width: 90, seats: 6 },
  { length: 226, width: 90, seats: 8 },
  { length: 284, width: 98, seats: 10 },
]

export const diningCapacity = {
  'local-product-2c87b088d9e8': lisbonSizes,
  'laguna-dining-table': [{ seats: 6 }],
}

// What the showroom answers (product.seats) takes the place of a number that was read in a text.
// The Lisbon table keeps one number for each length.
export function capacityOf(product) {
  const known = diningCapacity[product.id] || []
  return !known.some(size => size.length) && product.seats ? [{ seats: product.seats }] : known
}

// Only preselect a length when a single documented version matches the request.
export function withDiningSize(product, seats, length) {
  if (!seats && !length) return product
  const options = diningCapacity[product.id]?.filter(size => size.length &&
    (!seats || size.seats === Number(seats)) && (!length || size.length === Number(length)))
  if (options?.length !== 1) return product
  const [page, search] = (product.route || '/product/' + product.id).split('?')
  const params = new URLSearchParams(search)
  const choice = options[0]
  params.set('size', choice.length)
  return { ...product, diningSize: choice, route: page + '?' + params }
}
