import { expect, it } from 'vitest'
import { bespokeMessage, changePiece, pieceOf, pieceRoute, pieces, selectionFromProduct, tableOf, validateSelection } from './bespoke'
import { finishLibrary, finishValue } from '../data/fabrics'
import { catalogueAliases } from '../data/catalogueAliases'
import { publicSearchProducts, routableProducts } from '../data/productCatalog'
import { aluminium } from '../data/tableFinishes'
import { fabricCode } from './terrace'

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
  expect(bespokeMessage(p,true)).toContain('Corda · Biscuit')
  p.set('showroom','quinta-do-lago')
  expect(bespokeMessage(p,true)).toContain('showroom da Quinta do Lago')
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

const messageOf = (choices, pt = false) => bespokeMessage(new URLSearchParams({ bespoke: '1', ...choices }), pt)
const tables = pieces.filter(piece => tableOf({ piece: piece.id }))
const others = pieces.filter(piece => !tableOf({ piece: piece.id }))

it('sends the length, the frame and the top that a table shows before anything is chosen', () => {
  expect(tables.length).toBeGreaterThan(2)
  for (const { id } of tables) {
    const choices = changePiece({}, id)
    const { frame, top, size } = tableOf(choices)
    expect(choices).toEqual({ piece: id, base: frame.name, top: top.code, ...(size && { size: size.sku }) })
    expect(messageOf(choices)).toContain(frame.name + ' · ' + frame.code)
    expect(messageOf(choices)).toContain('Ceramic top · ' + top.name)
    if (size) expect(messageOf(choices)).toContain('Length · ' + size.label)
    expect(pieceRoute(choices)).not.toMatch(/undefined|null/)
  }
})

it('leaves the finishes of a table behind when any other piece is chosen', () => {
  expect(others.length).toBeGreaterThan(50)
  for (const table of tables) for (const frame of aluminium) {
    const chosen = validateSelection({ ...changePiece({}, table.id), base: frame.name, top: 'armani-grey' })
    for (const other of others) expect(changePiece(chosen, other.id), table.id + ' > ' + other.id).toEqual({ piece: other.id })
    expect(changePiece(chosen, '')).toEqual({})
    // Another table takes the same frame and top.
    for (const next of tables) expect(changePiece(chosen, next.id)).toMatchObject({ piece: next.id, base: frame.name, top: 'armani-grey' })
  }
})

it('keeps the fabric when another sofa is chosen, and the materials picked before any piece', () => {
  const rope = finishValue(finishLibrary.rope[0])
  expect(changePiece({ fabric: 'Sooty', rope, base: 'White' }, 'berlin')).toEqual({ piece: 'berlin', fabric: 'Sooty', rope, base: 'White' })
  expect(changePiece({ piece: 'berlin', fabric: 'Sooty', rope, base: 'White' }, 'gibraltar')).toEqual({ piece: 'gibraltar', fabric: 'Sooty', base: 'White' })
  expect(changePiece({ piece: 'berlin', fabric: 'Sooty' }, tables[0].id)).not.toHaveProperty('fabric')
})

it('offers the pieces of the lists, and still knows the whole sets and the Sicily modules', () => {
  const listed = publicSearchProducts.filter(({ category }) => ['lounge', 'sunlounger', 'tables', 'dining'].includes(category))
  expect(pieces.map(({ id }) => id).sort()).toEqual(listed.map(({ id }) => id).sort())
  expect(pieces.map(({ name }) => name)).toEqual(expect.arrayContaining(['Bella Dining Armchair', 'Bella Dining Table', 'Reno Dining Chair', 'Laguna Dining Table']))
  const set = 'local-product-951bb7c63b93'
  expect(pieces.some(({ id }) => id === set)).toBe(false)
  expect(messageOf({ piece: set })).toContain(pieceOf(set).name)
  expect(selectionFromProduct(new URLSearchParams('piece=sicily-modular-set&part=ottoman'), {}).piece).toBe('sicily-ottoman')
  expect(messageOf({ piece: 'sicily-ottoman' }, true)).toContain('proposta para Pufe Sicily.')
  // A choice kept before the table of a set had a name of its own.
  expect(validateSelection({ piece: 'local-product-7bd1a805d19d', part: 'table', base: 'White', top: 'armani-grey' }))
    .toEqual({ piece: 'laguna-dining-table', base: 'White', top: 'armani-grey' })
})

it('names one finish in the singular and gives the page of the piece', () => {
  const choices = { piece: 'berlin', fabric: 'Lead Chine', base: 'White', rope: 'Biscuit', top: 'armani-grey' }
  expect(messageOf(choices)).toMatch(/\nFabric · Lead Chiné[^]*\nCeramic top · Armani Grey/)
  expect(messageOf(choices, true)).toMatch(/\nTecido · Lead Chiné[^]*\nTampo cerâmico · Armani Grey[^]*\nCorda · Biscuit/)
  expect(messageOf(choices) + messageOf(choices, true)).not.toMatch(/Fabrics|Ceramic tops|Tecidos|Tampos|Cordas/)
  expect(messageOf(choices)).toContain('\nhttps://statusconcept.site/en/product/berlin/?frame=White&fabric=3756\n')
  expect(messageOf(choices, true)).toContain('\nhttps://statusconcept.site/pt/product/berlin/?frame=White&fabric=3756\n')
  expect(messageOf({ fabric: 'Sooty' })).not.toContain('https:')
})

it('asks about every finish by the name the page shows', () => {
  for (const [kind, finishes] of Object.entries({ ...finishLibrary, base: [...finishLibrary.base, ...aluminium] })) for (const finish of finishes) {
    const ask = pt => messageOf({ intent: 'finish', [kind]: finishValue(finish) }, pt)
    expect(ask(false), finish.name).toMatch(/^I would like to know more about this finish: (Fabric|Aluminium|Ceramic top|Rope) · .+\.$/)
    expect(ask(true), finish.name).toMatch(/^Gostaria de saber mais sobre este acabamento: (Tecido|Alumínio|Tampo cerâmico|Corda) · .+\.$/)
  }
  expect(messageOf({ intent: 'finish', base: 'Beige' }, true)).toContain('Alumínio · Bege.')
  expect(messageOf({ intent: 'finish', fabric: 'made-up' })).toBe('')
})

it('asks to see samples without naming a showroom', () => {
  expect(messageOf({ intent: 'samples', piece: 'berlin', fabric: 'Sooty' })).toMatch(/samples at one of the showrooms[^]*Berlin[^]*Fabric · Sooty/)
  expect(messageOf({ intent: 'samples', piece: 'berlin', fabric: 'Sooty' }, true)).toMatch(/amostras num dos showrooms[^]*Berlin[^]*Tecido · Sooty/)
})

it('keeps the size, the fabric and the frame of a sun lounger up to the request', () => {
  const chosen = selectionFromProduct(new URLSearchParams('piece=bali&sample=Sooty&frame=Beige&finish=double'), {})
  expect(chosen).toEqual({ piece: 'bali', finish: 'double', fabric: 'Sooty', base: 'Beige' })
  expect(messageOf(chosen)).toMatch(/Double sun lounger[^]*\nFabric · Sooty[^]*\nAluminium · Beige/)
  expect(messageOf(chosen, true)).toMatch(/Espreguiçadeira dupla[^]*\nTecido · Sooty[^]*\nAlumínio · Bege/)
  expect(pieceRoute(chosen)).toBe('/product/bali?finish=double&frame=Beige&fabric=' + fabricCode('Sooty'))
})

it('knows every older name of a piece, with what the name said', () => {
  const pieceIds = new Set(routableProducts.map(({ id }) => id))
  const older = [...catalogueAliases].filter(([, { id }]) => pieceIds.has(id))
  expect(older.length).toBeGreaterThan(5)
  for (const [old, { id }] of older) expect(validateSelection({ piece: old }).piece, old).toBe(id)
  expect(validateSelection({ piece: 'bali-double-sun-lounger', base: 'White' })).toEqual({ piece: 'bali', finish: 'double', base: 'White' })
  expect(selectionFromProduct(new URLSearchParams('piece=bali-double-sun-lounger'), {})).toEqual({ piece: 'bali', finish: 'double' })
})
