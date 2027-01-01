import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { examplePlan } from './examplePlan'
import { canopySize, covered, dims, footprint, freePlace, gaps, isOutside, moved, settled } from './layout'
import { products as toMeasure } from '../../../measures/pieces'
import { planPieces, sizeName } from './pieces'
import { products } from '../sample'
import { inspirationSets } from '../../../data/inspirationSets'
import { publicSearchProducts } from '../../../data/productCatalog'
import { allProducts, routableProducts } from '../../../data/productCatalog.source'
import { kinds, range, search } from './range'
import { offSite } from './offSite'
import Planner from './Planner'

const area = { width: 700, depth: 500 }
const box = (id, w, d, x, y, more = {}) => ({ id, w, d, x, y, turn: 0, over: false, ...more })
const size = (id, index) => { const { w, d } = planPieces(id).pieces[index]; return [w, d] }

describe('the size of a piece on the plan', () => {
  it('reads the measurements the site publishes', () => {
    expect(footprint({ w: '273 cm', d: '97 cm', h: '58 cm' })).toEqual({ w: 273, d: 97 })
    expect(footprint({ l: '166 cm', w: '90 cm', h: '76 cm' })).toEqual({ w: 166, d: 90 })
    expect(footprint({ w: '90 cm', h: '38 cm' })).toBeUndefined()
    expect(canopySize('Dia. 350cm')).toEqual({ w: 350, d: 350, round: true })
    expect(canopySize('400x300cm')).toEqual({ w: 400, d: 300 })
  })
  it('gives each piece its own', () => {
    expect(size('berlin-three-seater', 0)).toEqual([273, 97])
    expect(size('gibraltar', 0)).toEqual([161, 196])
    expect(size('local-product-2c87b088d9e8', 0)).toEqual([166, 90])
    expect(size('sicily-modular-set', 1)).toEqual([105, 110])
  })
  it('never guesses a measurement that is missing', () => {
    expect(planPieces('tahiti-2').pieces.map(piece => piece.w)).toEqual([undefined, undefined])
    expect(planPieces('tahiti-2').reason).toMatch(/Sem medidas/)
    expect(planPieces('tahiti-2', { 'tahiti-2:a': { w: 300, d: 280 } }).pieces[0]).toMatchObject({ w: 300, d: 280, unmeasured: true })
  })
  it('takes the measurement of a kitchen unit, and not the one of the barbecue or fridge inside it', () => {
    const unit = start => planPieces(products.find(product => product.id.startsWith(start)).id).pieces[0]
    expect(unit('black-stainless-steel-sink-cabinet')).toMatchObject({ w: 83, d: 70 })
    expect(unit('black-stainless-steel-waste-bin')).toMatchObject({ w: 83, d: 70 })
    expect(unit('teak-modular-outdoor-kitchen-90')).toMatchObject({ w: 69.5, d: 69.5 })
    for (const start of ['teak-carbon-line-4-burner', 'teak-carbon-line-black-single-fridge', 'teak-modular-outdoor-kitchen-barbecue', 'teak-modular-outdoor-kitchen-corner', 'teak-carbon-line-kamado-table']) expect(unit(start).w, start).toBeUndefined()
  })
  it('has a view from above for every piece', () => {
    const bare = range.flatMap(product => planPieces(product.id).pieces).filter(piece => !piece.look.src).map(piece => piece.key)
    // No photograph shows the shape of this one.
    expect(bare).toEqual(['berlin-modular-sofa:1'])
  })
})

describe('the range', () => {
  const listed = kinds.flatMap(kind => kind.ids)
  it('lists every product of the site once, under its kind', () => {
    expect(new Set(listed).size).toBe(listed.length)
    expect(publicSearchProducts.map(product => product.id).filter(id => !listed.includes(id))).toEqual([])
    for (const id of listed) expect(planPieces(id).pieces.length, id).toBeGreaterThan(0)
  })
  it('has the pieces of every table on Inspiration, sold alone or not', () => {
    for (const set of inspirationSets) expect(listed.includes(set.id) || (set.pieces.length > 0 && set.pieces.every(piece => listed.includes(piece.id))), set.id).toBe(true)
  })
  it('has both sizes of the Bali sun lounger, and no measurement for the one that has none', () => {
    expect(planPieces('bali').pieces.map(piece => [piece.part, piece.w])).toEqual([['Espreguiçadeira individual', 90], ['Espreguiçadeira dupla', undefined]])
  })
  it('has the whole catalogue, and not only what the site shows', () => {
    // Two records are photographs of a part, and a set that is not sold has no photograph.
    const left = ['local-product-72fcff5f1b7f', 'local-product-ab6eb75f4a18', 'zanzibar-2']
    expect([...allProducts, ...routableProducts].map(product => product.id).filter(id => !listed.includes(id) && !left.includes(id))).toEqual([])
    expect(offSite.filter(product => publicSearchProducts.some(({ id }) => id === product.id))).toEqual([])
    // A parasol stands on a base of its own, and a pergola may hang from the wall.
    expect(['glatz-fortello-pro', 'glatz-fortano', 'b-cube-urban'].map(id => planPieces(id).pieces[0].look.base)).toEqual([true, true, false])
    // Only one of them has published measurements.
    const sized = offSite.filter(({ id }) => planPieces(id).pieces.some(piece => piece.w || !piece.unmeasured))
    expect(sized.map(({ id }) => [id, planPieces(id).pieces.map(sizeName)])).toEqual([['glatz-fortello-pro', ['350 × 350 cm', '400 × 400 cm', '400 × 300 cm']]])
  })
  it('finds a piece by any of its words, with or without accents', () => {
    const found = text => search(text).flatMap(kind => kind.ids)
    expect(found('sofa tahiti')).toContain('tahiti-2')
    expect(found('espreguicadeira')).toContain('bali')
    expect(found('nada disto')).toEqual([])
  })
})

describe('moving on the plan', () => {
  it('sets a piece against its neighbour and never on top of it', () => {
    const sofa = box(1, 110, 110, 0, 0)
    expect(settled([sofa], box(2, 105, 110, 119, 7), area)).toMatchObject({ x: 110, y: 0 })
    expect(settled([sofa], box(2, 105, 110, 70, 0), area)).toMatchObject({ x: 110, y: 0 })
    expect(moved([sofa], box(2, 105, 110, 105, 0), area)).toBeUndefined()
  })
  it('leaves no gap beside a neighbour to line up with another piece', () => {
    const items = [box(1, 110, 215, 0, 0), box(2, 110, 220, 320, 0)]
    expect(settled(items, box(3, 110, 110, 40, 224), area)).toMatchObject({ y: 215 })
  })
  it('keeps every piece inside, and says which are outside of a smaller terrace', () => {
    expect(settled([], box(1, 200, 100, 650, -40), area)).toMatchObject({ x: 500, y: 0 })
    expect(isOutside(box(1, 200, 100, 500, 0), { width: 600, depth: 500 })).toBe(true)
    expect(settled([], box(1, 800, 100, 0, 0), area)).toBeUndefined()
  })
  it('lets the parasol stand above the furniture', () => {
    const parasol = box(2, 300, 300, 0, 0, { over: true })
    expect(freePlace([box(1, 700, 500, 0, 0)], parasol, area)).toMatchObject({ x: 0, y: 0 })
    expect(freePlace([box(1, 81, 73.5, 0, 0)], box(2, 83, 70, 0, 0), area)).toMatchObject({ x: 81, y: 0 })
    expect(covered([box(1, 100, 100, 0, 0), parasol])).toBe(1)
  })
  it('turns a piece that only fits the other way', () => {
    expect(dims(freePlace([], box(1, 300, 90, 0, 0), { width: 200, depth: 400 }))).toEqual([90, 300])
  })
  it('lets a table stand in the open corner of an L sofa, whichever way it is turned', () => {
    const sofa = box(1, 300, 300, 0, 0, { solid: [[0, 0, 1, .3], [0, .3, .3, 1]] })
    const table = (x, y) => box(2, 100, 100, x, y)
    expect(settled([sofa], table(150, 150), area)).toMatchObject({ x: 150, y: 150 })
    expect(settled([sofa], table(98, 150), area)).toMatchObject({ x: 90, y: 150 })
    expect(moved([sofa], table(0, 150), area)).toBeUndefined()
    expect(moved([{ ...sofa, turn: 1 }], table(0, 150), area)).toBeTruthy()
    expect(moved([{ ...sofa, flip: true }], table(0, 150), area)).toBeTruthy()
    expect(covered([sofa])).toBeCloseTo(4.59)
  })
  it('measures the free floor on each side', () => {
    const items = [box(1, 100, 100, 0, 0), box(2, 100, 100, 200, 0)]
    expect(gaps(items, items[1], area)).toEqual({ left: 100, right: 400, top: 0, bottom: 400 })
  })
  it('starts from an example where nothing overlaps', () => {
    for (const item of examplePlan.items) expect(moved(examplePlan.items, item, examplePlan.area), item.part).toMatchObject({ x: item.x, y: item.y })
  })
})

function Page() {
  const [plan, setPlan] = useState({ ...examplePlan, items: [] })
  return <MemoryRouter><Planner lists={[{ id: 'a', name: 'Terraço', pieces: ['sicily-modular-set', 'tahiti-2', 'glatz-fortano'] }]} plan={plan} setPlan={setPlan} /></MemoryRouter>
}

describe('the page of the plan', () => {
  afterEach(cleanup)
  const onPlan = () => within(screen.getByRole('region', { name: 'Planta do terraço' }))
  const add = name => fireEvent.click(screen.getByRole('button', { name }))
  const saved = () => { render(<Page />); fireEvent.click(screen.getByRole('button', { name: /^Favoritos/ })) }
  it('works with the keyboard alone', () => {
    saved()
    add(/^Pôr no terraço: Módulo central/)
    const piece = () => onPlan().getByRole('button', { name: /Módulo central/ })
    expect(piece().getAttribute('aria-label')).toMatch(/105 × 110 cm, a 0 m da esquerda e 0 m de cima/)
    fireEvent.keyDown(piece(), { key: 'ArrowRight', shiftKey: true })
    expect(piece().getAttribute('aria-label')).toMatch(/a 0,5 m da esquerda/)
    fireEvent.keyDown(piece(), { key: 'r' })
    expect(piece().getAttribute('aria-label')).toMatch(/110 × 105 cm/)
    fireEvent.keyDown(piece(), { key: 'Delete' })
    expect(onPlan().queryByRole('button', { name: /Módulo central/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Anular' }))
    expect(piece()).toBeTruthy()
  })
  it('asks for the measurements that are missing, and then the piece goes on the plan', () => {
    saved()
    expect(screen.queryByRole('button', { name: /Pôr no terraço.*Tahiti/ })).toBeNull()
    add(/^Escrever as medidas: Mesa de centro/)
    fireEvent.change(screen.getByLabelText('Largura em centímetros'), { target: { value: '120' } })
    const depth = screen.getByLabelText('Fundo em centímetros')
    fireEvent.change(depth, { target: { value: '100' } }); fireEvent.submit(depth.closest('form'))
    expect(screen.queryByLabelText('Fundo em centímetros')).toBeNull()
    expect(screen.getByRole('button', { name: /^Pôr no terraço: Mesa de centro/ })).toBeTruthy()
    expect(onPlan().getByRole('button', { name: /Mesa de centro.*120 × 100 cm/ })).toBeTruthy()
    add(/^Mudar as medidas: Mesa de centro/)
    const wide = screen.getByLabelText('Largura em centímetros')
    fireEvent.change(wide, { target: { value: '140' } }); fireEvent.submit(wide.closest('form'))
    expect(onPlan().getAllByRole('button', { name: /^Mesa de centro/ })).toHaveLength(1)
    expect(onPlan().getByRole('button', { name: /Mesa de centro.*140 × 100 cm/ })).toBeTruthy()
  })
  it('keeps the tools beside the chosen piece', () => {
    saved()
    expect(onPlan().getByText('Arraste uma peça para aqui')).toBeTruthy()
    add(/^Pôr no terraço: Módulo central/)
    const tools = () => within(onPlan().getByRole('group', { name: 'Módulo central' }))
    fireEvent.click(tools().getByRole('button', { name: 'Outra igual' }))
    expect(onPlan().getAllByRole('button', { name: /^Módulo central/ })).toHaveLength(2)
    fireEvent.click(tools().getByRole('button', { name: 'Retirar' }))
    expect(onPlan().getAllByRole('button', { name: /^Módulo central/ })).toHaveLength(1)
    expect(onPlan().queryByRole('button', { name: 'Rodar' })).toBeNull()
  })
  it('opens on the whole range, and narrows it by kind, saved or search', () => {
    render(<Page />)
    const kind = name => screen.getByRole('button', { name })
    const tiles = () => screen.getAllByRole('button', { name: /^(Pôr no terraço|Escrever as medidas): / })
    expect(kind(`Tudo ${range.length}`).getAttribute('aria-pressed')).toBe('true')
    const all = tiles().length
    expect(all).toBeGreaterThan(200)
    fireEvent.click(kind(/^Cozinhas/))
    expect(tiles()).toHaveLength(50)
    fireEvent.click(kind(/^Favoritos/))
    expect(tiles()).toHaveLength(6)
    fireEvent.change(screen.getByLabelText('Procurar peças'), { target: { value: 'gibraltar' } })
    expect(tiles()).toHaveLength(1)
    fireEvent.click(kind(/^Tudo/))
    expect(tiles()).toHaveLength(all)
  })
  it('warns about what a smaller terrace leaves outside', () => {
    saved()
    add(/^Pôr no terraço: Módulo central/); add(/^Pôr no terraço: Módulo central/)
    const width = screen.getByLabelText('Largura em metros')
    fireEvent.change(width, { target: { value: '1.5' } }); fireEvent.blur(width)
    expect(screen.getByText(/1 peça ficou fora do terraço/)).toBeTruthy()
  })

  // A pergola is made to measure: there is no size to look up.
  it('asks on /medidas/ for every piece without a size, and for no other', () => {
    const without = range.filter(({ category }) => category !== 'pergola').flatMap(({ id }) => planPieces(id).pieces).filter(piece => !piece.w).map(piece => piece.key)
    expect(toMeasure.flatMap(({ pieces }) => pieces.map(([key]) => key)).sort()).toEqual(without.sort())
  })
})
