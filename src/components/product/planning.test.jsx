import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import SicilyPlan from './SicilyPlan'
import CompareBoard from './CompareBoard'
import { capacityOf } from '../../data/diningCapacity'
import { comparisonSizes, comparablePiece } from '../../utils/terrace'

afterEach(cleanup)

it.each([true, false])('places and rotates only known modules without overlap or editing the list: pt=%s', pt => {
  render(<SicilyPlan pt={pt} />)
  fireEvent.click(document.querySelector('summary'))
  const add = document.querySelectorAll('.plan-options button')
  expect(add).toHaveLength(3)
  fireEvent.click(add[0])
  fireEvent.click(add[1])
  const [corner, centre] = document.querySelectorAll('.plan-area button')
  const status = screen.getByRole('status')
  expect(status.textContent).toContain('X 110 / Y 0')
  fireEvent.keyDown(centre, { key: 'ArrowLeft' })
  expect(status.textContent).toBe(pt ? 'Espaço ocupado.' : 'Space already occupied.')
  fireEvent.keyDown(centre, { key: 'ArrowRight' })
  expect(status.textContent).toContain('X 115 / Y 0')
  fireEvent.click(screen.getByText(/90°/))
  expect(status.textContent).toContain('110 × 105 cm')
  expect(status.textContent).toContain(pt ? 'encosto à direita' : 'back at the right')
  expect(document.querySelector('.plan-total').textContent).toContain('220 × 110 cm')
  fireEvent.keyDown(corner, { key: 'ArrowUp' })
  expect(status.textContent).toContain('X 0 / Y 0')
  fireEvent.click(screen.getByText(pt ? 'Retirar' : 'Remove'))
  expect(document.querySelectorAll('.plan-area button')).toHaveLength(1)
  expect(centre.getAttribute('aria-pressed')).toBe('true')
})

it('keeps three visible choices at most and never changes the list of pieces', () => {
  const items = [{ id: 'berlin-armchair' }, { id: 'sicily-centre-module' }, { id: 'duna' },
    { id: 'local-product-2c87b088d9e8', size: '284 cm', note: 'By the pool' }]
  const { rerender } = render(<CompareBoard items={items} pt={false} />)
  fireEvent.click(document.querySelector('summary'))
  const boxes = screen.getAllByRole('checkbox')
  expect(boxes[3].disabled).toBe(true)
  expect(screen.getByText('105 × 110 × 62')).toBeTruthy()
  fireEvent.click(boxes[0])
  fireEvent.click(boxes[3])
  const board = within(document.querySelector('.compare-pieces'))
  expect(board.getByText('284 × 98 × 76')).toBeTruthy()
  expect(board.getByText('10 seats')).toBeTruthy()
  expect(board.getByText('By the pool')).toBeTruthy()
  expect(items).toHaveLength(4)
  rerender(<CompareBoard items={items.slice(0, 2)} pt={false} />)
  expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
  expect(document.querySelectorAll('.compare-pieces section')).toHaveLength(2)
  expect(board.getByText('105 × 110 × 62')).toBeTruthy()
})

it('says which piece a single size is of, and that a height is without cushions', () => {
  render(<CompareBoard items={[{ id: 'bora-bora-slim' }, { id: 'sicily-centre-module' }]} pt={false} />)
  const [table, module] = document.querySelectorAll('.compare-pieces section')
  expect(table.textContent).toContain('Bar table')
  expect(table.textContent).toContain('160 × 66 × 109')
  expect(module.textContent).toContain('Height without the back cushions')
})

it('uses what the showroom measured in the comparison as on the page', () => {
  const facts = { duna: { dims: [{ w: '200 cm', d: '90 cm', h: '70 cm' }] }, 'bali-double-sun-lounger': { dims: [{ l: '203 cm', w: '160 cm', h: '38 cm' }] } }
  expect(comparisonSizes({ id: 'duna' })).toEqual([])
  expect(comparisonSizes({ id: 'duna' }, facts)).toMatchObject([{ w: '200 cm', d: '90 cm' }])
  expect(comparisonSizes({ id: 'bali', route: '/product/bali?finish=double' }, facts)).toMatchObject([{ w: '160 cm' }])
  expect(capacityOf({ id: 'laguna-dining-table', seats: 8 })).toEqual([{ seats: 8 }])
  expect(capacityOf({ id: 'laguna-dining-table' })).toEqual([{ seats: 6 }])
})

it('prints the comparison only from its own button', () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  render(<CompareBoard items={[{ id: 'duna' }, { id: 'berlin-armchair' }]} pt={false} />)
  fireEvent.click(document.querySelector('.page-print'))
  expect(print).toHaveBeenCalledOnce()
  expect(document.documentElement.dataset.printOnly).toBe('comparison')
  fireEvent(window, new Event('afterprint'))
  expect(document.documentElement.dataset.printOnly).toBeUndefined()
  print.mockRestore()
})

it('does not use a Bali single measurement for a double or include protected products', () => {
  expect(comparisonSizes({ id: 'bali', route: '/product/bali?finish=double' })).toEqual([])
  expect(comparisonSizes({ id: 'bali', route: '/product/bali?finish=single' })).toHaveLength(1)
  expect(comparablePiece({ id: 'berlin-sun-lounger' })).toBeFalsy()
  expect(comparablePiece({ id: 'teak-carbon-line-side-burner-cabinet-with-ceramic-top' })).toBeFalsy()
})
