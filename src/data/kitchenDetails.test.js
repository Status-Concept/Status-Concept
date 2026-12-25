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

it('says what each module of the Teak Carbon Line does, as the other two ranges do', () => {
  const does = [[/fridge/i, 'Fridges'], [/four-burner/i, '4 Burner'], [/six-burner/i, '6 Burner'], [/side burner/i, 'Side Burner'], [/sink/i, 'Sinks'], [/sear station/i, 'Sear Station']]
  for (const [id, { name, specs }] of Object.entries(kitchenDetails)) {
    const said = does.filter(([words]) => words.test(name))
    if (said.length !== 1 || /^\S+-burner .*gas barbecue$/i.test(name)) continue
    expect(specs.find(spec => spec.label === 'Type').value, id).toBe('Outdoor Kitchen > ' + said[0][1])
  }
})

it('writes the labels as the rest of the page does, and names the finish after its range', () => {
  const labels = new Set(Object.values(kitchenDetails).flatMap(product => product.specs.map(spec => spec.label)))
  expect([...labels].sort()).toEqual(['Cooking area', 'Dimensions', 'Heat output', 'Material', 'SKU', 'Type'])
  const finishes = new Set(Object.values(kitchenDetails).flatMap(product => product.colors.map(colour => colour.name)))
  expect([...finishes].sort()).toEqual(['Black Stainless Steel', 'Teak', 'Teak Carbon Line'])
})

it('publishes no measurement in metres', () => {
  for (const [id, product] of Object.entries(kitchenDetails)) expect(JSON.stringify(product), id).not.toMatch(/\d\s*m \(/)
})

it('changes nothing in the specifications but the confirmed texts', () => {
  expect(Object.keys(kitchenDetails)).toEqual(Object.keys(kitchenProductDetails))
  const facts = specs => specs.map(({ label, value }) => [label.toLowerCase(), value])
  for (const [id, product] of Object.entries(kitchenDetails)) if (!confirmed.has(id)) expect(facts(product.specs), id).toEqual(facts(kitchenProductDetails[id].specs))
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
