// These approved product sheets retain their existing selectors and action order.
export const hasFixedPresentation = product => product.category === 'kitchen'
  || ['tahiti', 'tahiti-2', 'tahiti-coffee-table', 'berlin-sun-lounger'].includes(product.id)
