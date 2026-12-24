import { expect, it } from 'vitest'
import { bespokeMessage, selectionFromProduct, validateSelection } from './bespoke'
import { finishLibrary, finishValue } from '../data/fabrics'

it('uses the photographed fabric for a product and validates the finish families', () => {
  expect(selectionFromProduct(new URLSearchParams('piece=berlin-armchair'), {fabric:'Sooty',base:'White'}))
    .toEqual({piece:'berlin-armchair',fabric:'Lead Chine',base:'White'})
  expect(validateSelection({piece:'made-up',base:'Sooty',rope:'White',fabric:'Biscuit'})).toEqual({})
})

it('leaves the choices of the last piece behind and keeps those of the same one', () => {
  const [{ value: rope }] = finishLibrary.rope.map(item => ({ value: finishValue(item) }))
  const from = saved => selectionFromProduct(new URLSearchParams('piece=berlin-armchair'), saved)
  expect(from({ piece: 'made-up-table', base: 'White', rope })).toEqual({ piece: 'berlin-armchair', fabric: 'Lead Chine' })
  expect(from({ piece: 'berlin-armchair', base: 'White', rope })).toEqual({ piece: 'berlin-armchair', fabric: 'Lead Chine', base: 'White', rope })
})

it('only drafts a quote for valid catalogue selections and keeps the original codes in both languages', () => {
  const params = new URLSearchParams('piece=berlin-three-seater&fabric=Lead+Chine&base=White&rope=Biscuit')
  expect(bespokeMessage(params,false)).toBe('')
  params.set('bespoke','1')
  for (const pt of [false,true]) {
    const draft = bespokeMessage(params,pt)
    expect(draft).toContain(pt ? 'Sofá de três lugares Berlin' : 'Berlin Three-Seater Sofa')
    expect(draft).toContain('Lead Chiné · 3756 · Sunbrella')
    expect(draft).toContain(pt ? 'Alumínio · Branco' : 'Aluminium · White')
    expect(draft).toContain(' · Biscuit')
    expect(draft).not.toMatch(/Divano|Able/)
  }
  expect(bespokeMessage(new URLSearchParams('bespoke=1&piece=unknown'),false)).toContain('fully bespoke')
})


it('prepares sample requests with a known showroom and verified names only', () => {
  const p = new URLSearchParams('bespoke=1&intent=samples&showroom=almancil&rope=Biscuit&base=Permateak')
  expect(bespokeMessage(p,false)).toContain('physical samples at the Almancil showroom')
  expect(bespokeMessage(p,true)).toContain('Cordas · Biscuit')
  p.set('showroom','quinta-do-lago')
  expect(bespokeMessage(p,true)).toContain('showroom de Quinta do Lago')
  p.set('showroom','unknown')
  expect(bespokeMessage(p,true)).not.toContain('unknown')
})

it('keeps the photographed Lisbon reference distinct from requested changes', () => {
  const params = new URLSearchParams('bespoke=1&piece=lisbon-dining-armchair&finish=white-grey-white&rope=Biscuit')
  expect(bespokeMessage(params,false)).toContain('Frame · White / Rope · Grey / Cushion · White')
  expect(bespokeMessage(params,true)).toContain('Alterações a confirmar')
  params.set('finish','unverified')
  expect(bespokeMessage(params,false)).not.toContain('Photographed reference')
})
