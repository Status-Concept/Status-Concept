// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { openingOf } from '../scripts/opening-pages.mjs'
import { listPages } from '../scripts/route-pages.mjs'

vi.stubEnv('VITE_SUPABASE_URL', 'https://statvs-test.invalid')
vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'public-test-key')
vi.mock('./config/sitePhase', async original => {
  const { SITE_FEATURES } = await original()
  return { ROBOT_CHECK_KEY: 'test', SITE_FEATURES: { ...SITE_FEATURES, accounts: true, enquiryEmail: true } }
})

it('still draws every page on the day the accounts and the email of the form are switched on', async () => {
  const { isSupabaseConfigured } = await import('./lib/supabase')
  expect(isSupabaseConfigured).toBe(true)
  const { pageMarkup } = await import('./openingView')
  const empty = []
  for (const page of listPages(['berlin-modular-sofa'])) for (const lang of ['en', 'pt'])
    if (!openingOf(await pageMarkup(`/${lang}/${page}${page && '/'}`)).includes('<h1')) empty.push(lang + ' ' + page)
  // What belongs to one customer is not in a file that everybody receives.
  expect(empty.every(page => /^(en|pt) cliente/.test(page)), empty.join()).toBe(true)
  expect(empty).toHaveLength(6)
}, 120000)
