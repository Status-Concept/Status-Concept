import { expect, it } from 'vitest'
import { kitchenDetails, confirmed } from './kitchenDetails'
import { kitchenProductDetails } from './kitchenProducts'

const measurements = product => product.specs.find(spec => spec.label === 'Dimensions')?.value

it('corrects only products that exist, with a unit for each measurement', () => {
  for (const [id, { type, dimensions }] of confirmed) {
    expect(kitchenDetails[id], id).toBeTruthy()
    if (type) expect(kitchenDetails[id].specs.find(spec => spec.label === 'Type').value).toBe(type)
    if (!dimensions) continue
    for (const letter of 'WHD') expect(dimensions, id).toMatch(new RegExp(`\\dcm \\(${letter}\\)`))
    expect(measurements(kitchenDetails[id])).toBe(dimensions)
  }
})

it('names the type of every cabinet in full', () => {
  for (const [id, product] of Object.entries(kitchenDetails)) expect(product.specs.find(spec => spec.label === 'Type').value, id).toMatch(/^(Outdoor Kitchen|Barbecue) > /)
})

it('publishes no measurement in metres', () => {
  for (const [id, product] of Object.entries(kitchenDetails)) expect(JSON.stringify(product), id).not.toMatch(/\d\s*m \(/)
})

it('changes nothing in the specifications but the confirmed texts', () => {
  expect(Object.keys(kitchenDetails)).toEqual(Object.keys(kitchenProductDetails))
  for (const [id, product] of Object.entries(kitchenDetails)) if (!confirmed.has(id)) expect(product.specs).toEqual(kitchenProductDetails[id].specs)
})

it('gives each kitchen its measurements in their own columns', () => {
  for (const [id, product] of Object.entries(kitchenDetails)) expect(JSON.stringify(product), id).not.toContain('See product specification')
  expect(kitchenDetails['teak-carbon-line-side-burner-cabinet-with-ceramic-top'].dims).toEqual([
    { piece: 'Teak Carbon Line Side Burner Cabinet with Ceramic Top', w: '59cm', d: '62.5cm', h: '94.7cm', sh: '-' },
  ])
  const [grill] = kitchenDetails['teak-modular-outdoor-kitchen-barbecue-unit-with-6-burner-barbecue'].dims
  expect(grill).toMatchObject({ w: '110cm*', d: '57.5cm*', h: '54cm*' })
  expect(grill.note).toContain('68cm (D - when hood is open)')
})

it('lists only the material under materials', () => {
  for (const [id, product] of Object.entries(kitchenDetails)) {
    expect(product.materials, id).toEqual(product.specs.filter(spec => spec.label === 'Material').map(spec => spec.value))
  }
})
