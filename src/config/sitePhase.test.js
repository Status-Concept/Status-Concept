// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { ROBOT_CHECK_KEY, SITE_FEATURES } from './sitePhase'

const code = ['src', 'scripts'].flatMap(folder => readdirSync(folder, { recursive: true, withFileTypes: true }))
  .filter(file => file.isFile() && /\.(jsx?|mjs)$/.test(file.name) && !file.name.includes('.test.') && file.name !== 'sitePhase.js')
  .map(file => readFileSync(`${file.parentPath}/${file.name}`, 'utf8')).join('\n')

it.each(Object.keys(SITE_FEATURES))('has code that reads the switch %s', name => {
  expect(code).toMatch(new RegExp(`SITE_FEATURES\\.${name}\\b|\\{[^{}]*\\b${name}\\b[^{}]*\\} = SITE_FEATURES`))
})

it('emails enquiries only with the check against robots', () => {
  expect(!SITE_FEATURES.enquiryEmail || Boolean(ROBOT_CHECK_KEY)).toBe(true)
})

it('shows the catalogue, the planner, the care guide and the showrooms, and keeps what is not ready off', () => {
  expect(SITE_FEATURES).toMatchObject({ products: true, projects: true, afterCare: true, showrooms: true, favourites: true, accounts: false })
})
