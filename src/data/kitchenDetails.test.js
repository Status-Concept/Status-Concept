import { expect, it } from 'vitest'
import { kitchenDetails, confirmed } from './kitchenDetails'
import { kitchenProductDetails } from './kitchenProducts'

const measurements = product => product.specs.find(spec => spec.label === 'Dimensions')?.value

it('corrects only products that exist, with a unit for each measurement', () => {
  for (const [id, { dimensions }] of confirmed) {
    expect(kitchenDetails[id], id).toBeTruthy()
    for (const letter of 'WHD') expect(dimensions, id).toMatch(new RegExp(`\\dcm \\(${letter}\\)`))
    expect(measurements(kitchenDetails[id])).toBe(dimensions)
  }
})

it('publishes no measurement in metres', () => {
  for (const [id, product] of Object.entries(kitchenDetails)) expect(JSON.stringify(product), id).not.toMatch(/\d\s*m \(/)
})

it('changes nothing but the confirmed texts', () => {
  expect(Object.keys(kitchenDetails)).toEqual(Object.keys(kitchenProductDetails))
  for (const [id, product] of Object.entries(kitchenDetails)) if (!confirmed.has(id)) expect(product).toEqual(kitchenProductDetails[id])
})
