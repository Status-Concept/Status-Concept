import { expect, it } from 'vitest'
import { kitchenDetails } from '../data/kitchenDetails'
import { kitchenProducts } from '../data/kitchenProducts'
import { parseDimensions } from './parseDimensions'

it.each([
  ['80cm (W) x 94.7cm (H) x 62.5cm (D)', '80cm', '62.5cm', '94.7cm', true],
  ['85cm (H) x 90cm (W) x 55cm (D)', '90cm', '55cm', '85cm', true],
  ['53.3cm (H) x 81cm (L) x 63cm (D)', '81cm', '63cm', '53.3cm', true],
  ['Unit Dimensions: 90cm (H) x 96cm (W) x 70cm (D)', '96cm', '70cm', '90cm', true],
  ['59cm (W) x 94.7cm(H) x 62.5cm (D)', '59cm', '62.5cm', '94.7cm', true],
  // A missing unit is not completed here: kitchenDetails.js corrects the confirmed ones.
  ['59.8 (W) x 85.2cm (H) x 52cm (D)', '59.8', '52cm', '85.2cm', true],
  ['110cm (W) x 54cm (H) x 57.5cm (D - exc. hood and controls which protrude) and 68cm (D - when hood is open)', '110cm', '57.5cm', '54cm', false],
  ['63cm (W) x 94.7cm (H) x 63cm (D) (back of unit to front of worktop)', '63cm', '63cm', '94.7cm', false],
  ['Total Work-Surface Area: 70cm (D) x 83cm (W) - 0.581SqM', '83cm', '70cm', null, false],
  ['Total Work-Surface Area: (D)70cm x (W)83cm (0.581SqM)', '83cm', '70cm', null, false],
])('reads %s', (text, w, d, h, exact) => {
  expect(parseDimensions(text)).toEqual({ w, d, h, exact })
})

it.each([undefined, '', 'Available on request', '80cm (W)', '80 × 94.7 × 60 cm'])('gives nothing for %s', text => {
  expect(parseDimensions(text)).toBeNull()
})

it('reads the measurements of every kitchen', () => {
  const kitchens = Object.values(kitchenDetails)
  expect(kitchens).toHaveLength(kitchenProducts.length)
  const unread = kitchens.filter(({ specs }) => !parseDimensions(specs.find(spec => spec.label === 'Dimensions')?.value)).map(({ id }) => id)
  // These two have no measurement of their own: each size option has its own.
  expect(unread.sort()).toEqual(['teak-carbon-line-cabinet-table-with-kamado-egg', 'teak-carbon-line-kamado-table'])
  for (const id of unread) expect(kitchenDetails[id].sizeOptions.length, id).toBeGreaterThan(0)
})
