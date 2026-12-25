import { render, screen, cleanup, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { DeliveryAndCare, MaterialAdvice, ShowroomInside } from '../components/ShowroomFacts'
import { CARE_MATERIALS, SHOWROOM_FACTS, confirmedLines, materialAdvice } from './showroomFacts'
import { SHOWROOMS } from './showrooms'

afterEach(cleanup)
const show = element => render(<MemoryRouter>{element}</MemoryRouter>).container

it('shows nothing that the showroom has not confirmed', () => {
  for (const pt of [false, true]) {
    expect(show(<DeliveryAndCare delivery={{ area: null, time: ['', ''] }} pt={pt} />).innerHTML).toBe('')
    expect(show(<MaterialAdvice care={{ teak: null, rope: { en: [], pt: [' '] } }} pt={pt} />).innerHTML).toBe('')
    expect(show(<ShowroomInside inside={{ photos: [], setUp: null }} name="Almancil" pt={pt} />).innerHTML).toBe('')
    expect(show(<ShowroomInside name="Almancil" pt={pt} />).innerHTML).toBe('')
  }
})

it('shows each confirmed line in the language of the page', () => {
  const delivery = { area: ['We deliver to X.', 'Entregamos em X.'], assembly: null, time: ['Y weeks.', 'Y semanas.'] }
  show(<DeliveryAndCare delivery={delivery} pt />)
  expect(screen.getByRole('heading').textContent).toBe('Entrega e cuidados')
  expect(screen.getAllByRole('listitem').map(line => line.textContent)).toEqual(['Entregamos em X.', 'Y semanas.'])
  expect(confirmedLines(delivery, false)).toEqual(['We deliver to X.', 'Y weeks.'])
})

it('gives each material its own advice, in the order of the list', () => {
  const care = { fabric: { en: ['F.'], pt: ['T.'] }, teak: { en: ['A.', 'B.'], pt: ['C.', 'D.'] } }
  const section = show(<MaterialAdvice care={care} pt />)
  expect(within(section).getAllByRole('heading', { level: 3 }).map(title => title.textContent)).toEqual(['Teca', 'Tecido'])
  expect(materialAdvice(care, false).map(({ key, lines }) => [key, lines])).toEqual([['teak', ['A.', 'B.']], ['fabric', ['F.']]])
})

it('shows the inside of a showroom once there are photographs', () => {
  const photos = [{ src: '/photography/showrooms/a.webp', width: 1200, height: 900, alt: ['The kitchen', 'A cozinha'] }]
  show(<ShowroomInside inside={{ photos, setUp: ['a complete kitchen', 'uma cozinha completa'] }} name="Almancil" pt />)
  expect(screen.getByRole('img', { name: 'A cozinha' }).getAttribute('width')).toBe('1200')
  expect(screen.getByText(/^Montado aqui:/).textContent).toBe('Montado aqui: uma cozinha completa')
})

it('writes every confirmed text in both languages', () => {
  const { delivery, reply, care, showrooms } = SHOWROOM_FACTS
  const both = text => text === null || (text.length === 2 && text.every(part => part.trim()))
  expect([...Object.values(delivery), ...Object.values(reply)].every(both)).toBe(true)
  expect(Object.keys(care)).toEqual(Object.keys(CARE_MATERIALS))
  for (const advice of Object.values(care)) if (advice) expect(advice.en.length).toBe(advice.pt.length)
  expect(Object.keys(showrooms)).toEqual(SHOWROOMS.map(({ key }) => key))
  for (const { photos, setUp } of Object.values(showrooms)) expect(both(setUp) && photos.every(({ alt }) => both(alt))).toBe(true)
})
