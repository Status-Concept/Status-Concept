import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Panel from './Panel'
import { sections } from './sections'
import { products, requests } from './sample'

beforeAll(() => { window.scrollTo = vi.fn() })
afterEach(cleanup)
const open = path => render(<MemoryRouter initialEntries={['/' + path]}><Panel /></MemoryRouter>)
const main = () => screen.getByRole('main')

describe('panel design', () => {
  it.each(sections.map(([key]) => key))('opens %s and says that its data are examples', key => {
    open(key)
    expect(within(main()).getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByText('Desenho com dados de exemplo')).toBeTruthy()
  })

  it.each(['entrar', 'resumo', 'favoritos', 'terraco', 'pedidos', 'pecas', 'dados'])('opens the customer page %s', key => {
    open('conta/' + key)
    expect(within(main()).getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByText('Desenho com dados de exemplo')).toBeTruthy()
  })

  it('counts a request as a sale only while it is sold', () => {
    open('pedidos/P-1036')
    const stage = () => screen.getByLabelText('Fase', { exact: true })
    const saleOf = () => { fireEvent.click(screen.getByRole('link', { name: 'Vendas', hidden: true })); return within(main()).queryByText('P-1036') }
    fireEvent.change(stage(), { target: { value: 'sold' } })
    expect(saleOf()).toBeTruthy()
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Painel' })).getByRole('link', { name: /Pedidos/ }))
    fireEvent.click(within(screen.getByRole('region', { name: 'Vendido' })).getByRole('button', { name: /João Exemplo/ }))
    fireEvent.change(stage(), { target: { value: 'lost' } })
    expect(screen.getByLabelText('Porque se perdeu')).toBeTruthy()
    expect(saleOf()).toBeNull()
  })

  it('keeps carousel changes waiting until they are published', () => {
    open('pagina-inicial')
    const order = () => within(main()).getAllByRole('button', { name: /para antes$/ }).map(button => button.getAttribute('aria-label'))
    const before = order()
    fireEvent.click(screen.getByRole('button', { name: before[1] }))
    expect(order().slice(0, 2)).toEqual([before[1], before[0]])
    expect(screen.getByText('1 mudança por publicar')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(screen.getByText('Tudo publicado')).toBeTruthy()
  })

  it('shows each person only their own tabs', () => {
    open('definicoes')
    fireEvent.change(screen.getByLabelText('Ver como'), { target: { value: 'delivery' } })
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Entregas')
    expect(within(screen.getByRole('navigation', { name: 'Painel' })).getAllByRole('link')).toHaveLength(1)
  })

  it('finds a piece in the tree of photographs', () => {
    open('fotografias')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'gibraltar' } })
    fireEvent.click(within(main()).getByRole('button', { name: /^Espreguiçadeira dupla Gibraltar/ }))
    expect(within(main()).getByRole('button', { name: /^Capa/ })).toBeTruthy()
  })

  it('names pieces that exist and people who do not', () => {
    expect(products.length).toBeGreaterThan(100)
    for (const request of requests) {
      expect(request.customer).toMatch(/ Exemplo$/)
      expect(request.pieces.length, request.id).toBeGreaterThan(0)
    }
  })
})
