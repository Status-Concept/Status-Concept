import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { FavoritesProvider } from '../FavoritesContext'
import Images from './status-concept-images'

vi.mock('../config/sitePhase', async original => {
  const phase = await original()
  return { ...phase, SITE_FEATURES: { ...phase.SITE_FEATURES, imageArchive: true } }
})
vi.mock('../components/ImageArchive', () => { throw new Error('Failed to fetch dynamically imported module') })

afterEach(cleanup)

it.each([['en', 'View full archive', 'The archive could not be loaded'], ['pt', 'Ver arquivo completo', 'Não foi possível carregar o arquivo']])(
  'keeps the page and says so when the archive does not load (%s)', async (lang, open, message) => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<MemoryRouter initialEntries={[`/${lang}/images/`]}><AuthProvider><FavoritesProvider><Images /></FavoritesProvider></AuthProvider></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: open }))
    expect((await screen.findByRole('alert')).textContent).toContain(message)
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()
    quiet.mockRestore()
  })
