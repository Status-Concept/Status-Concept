import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { ProductGrid } from '../components/catalogue/ProductCards'
import { FavoritesProvider } from '../FavoritesContext'
import { AuthProvider } from '../context/AuthContext'
import ProductTabs from '../components/product/ProductTabs'
import { dimensionColumns } from '../utils/dimensions'
import { publicSearchProducts } from './productCatalog'
import { withShowroomMeasures } from './showroomMeasures'

afterEach(cleanup)
const product = { id: 'duna', name: 'Duna Lounge Set', specs: [], materials: [] }
const facts = { duna: { dims: [{ piece: 'Sofa', ptPiece: 'Sofá', w: '220cm', d: '90.5cm', h: '70cm' }, { piece: 'Coffee table', ptPiece: 'Mesa de centro', w: '100cm' }], seats: 5 } }

it('changes nothing without an answer of the showroom', () => {
  expect(withShowroomMeasures(product, {})).toBe(product)
  expect(withShowroomMeasures(undefined, facts)).toBeUndefined()
})

it('puts the measurements and the seats of the sheet on the page, in both languages', () => {
  const measured = withShowroomMeasures(product, facts)
  expect(dimensionColumns(measured).length).toBe(3)
  const { container, rerender } = render(<ProductTabs product={measured} displayName="Conjunto Duna" pt onChange={() => {}} />)
  expect(container.querySelector('#product-specs .rd-spec-list').textContent).toBe('Lugares5')
  expect([...container.querySelectorAll('tbody th')].map(cell => cell.textContent)).toEqual(['Sofá', 'Mesa de centro'])
  expect(container.querySelector('tbody').textContent).toContain('90,5')
  rerender(<ProductTabs product={measured} displayName="Duna" pt={false} onChange={() => {}} />)
  expect([...container.querySelectorAll('tbody th')].map(cell => cell.textContent)).toEqual(['Sofa', 'Coffee table'])
})

it('uses the name of the product for a line that names no piece', () => {
  expect(withShowroomMeasures(product, { duna: { dims: [{ w: '220cm' }] } }).dims).toEqual([{ w: '220cm', piece: 'Duna Lounge Set' }])
})

it('keeps the size that the catalogue already gives', () => {
  const known = { ...product, dims: [{ piece: 'Duna Lounge Set', w: '100cm', d: '-', h: '-', sh: '-' }] }
  expect(withShowroomMeasures(known, facts).dims).toBe(known.dims)
  expect(withShowroomMeasures({ ...product, dims: [{ piece: 'x', w: '-', d: '-', h: '-', sh: '-' }] }, facts).dims).toHaveLength(2)
})

it('says the seats on the card only when they are known', () => {
  const [first, second] = publicSearchProducts
  render(<AuthProvider><FavoritesProvider><MemoryRouter><ProductGrid products={[{ ...first, seats: 6 }, { ...second, seats: undefined }]} pt /></MemoryRouter></FavoritesProvider></AuthProvider>)
  expect(screen.getAllByText(/lugares$/).map(line => line.textContent)).toEqual(['6 lugares'])
})

it('gives a size of a product the measurements that were asked for it alone', () => {
  const bali = { id: 'bali', name: 'Bali Sun Lounger', dims: [{ piece: 'Single', w: '90 cm' }],
    finishes: [{ key: 'single', captions: ['Single', 'Individual'] }, { key: 'double', captions: ['Double', 'Dupla'], dims: [], measuredAs: 'bali-double' }] }
  expect(withShowroomMeasures(bali, {}).finishes).toEqual(bali.finishes)
  const measured = withShowroomMeasures(bali, { 'bali-double': { dims: [{ w: '160cm' }] } })
  expect(measured.dims).toBe(bali.dims)
  expect(measured.finishes.map(({ dims }) => dims)).toEqual([undefined, [{ w: '160cm', piece: 'Double' }]])
  // How many people it is for is of that size alone too.
  const seated = withShowroomMeasures(bali, { 'bali-double': { seats: 2 } })
  expect(seated.seats).toBeUndefined()
  expect(seated.finishes.map(({ dims, seats }) => [dims, seats])).toEqual([[undefined, undefined], [[], 2]])
})
