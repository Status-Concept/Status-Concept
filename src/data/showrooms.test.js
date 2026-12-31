import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { PAGE_DESCRIPTIONS } from '../utils/siteMetadata'
import { siteSchema } from '../utils/structuredData'
import { CONTACT, HOURS, OPENING, SHOWROOMS, callCost } from './showrooms'

const graph = siteSchema(false)['@graph']
const digits = phone => phone.replace(/[^\d+]/g, '')

// Search engines read structuredData.js and visitors read the pages.
it('gives search engines the same showroom details as the site', () => {
  const stores = graph.filter(item => item['@type'] === 'FurnitureStore')
  expect(stores).toHaveLength(SHOWROOMS.length)
  for (const { name, address, phone } of SHOWROOMS) {
    const store = stores.find(item => item.name.includes(name))
    expect(store, name).toBeTruthy()
    const { streetAddress, postalCode, addressLocality } = store.address
    expect(`${streetAddress}, ${postalCode} ${addressLocality}`).toBe(address)
    expect(store.telephone).toBe(digits(phone))
    expect(store.email).toBe(CONTACT.email)
  }
  const [weekdays, sunday] = HOURS
  expect(weekdays.days).toEqual(['Mon – Sat', 'Segunda a sábado'])
  expect(sunday).toEqual({ days: ['Sunday', 'Domingo'], hours: ['Closed', 'Encerrado'] })
  for (const store of stores) {
    const { dayOfWeek, opens, closes } = store.openingHoursSpecification
    expect(dayOfWeek).toEqual(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])
    expect(`${opens} – ${closes}`).toBe(weekdays.hours[0])
  }
  // Written once: nothing else may keep a copy of the hours.
  for (const [language, sentence] of OPENING.sentence.entries()) {
    expect(sentence).toContain(weekdays.hours[0].replace(' – ', '–'))
    expect(PAGE_DESCRIPTIONS['/contact'][language]).toContain(sentence)
  }
  expect(readFileSync('index.html', 'utf8')).not.toMatch(/\d\d:\d\d|\+351/)
})

it('says what a call to each number is charged as', () => {
  for (const phone of [CONTACT.phone, ...SHOWROOMS.map(showroom => showroom.phone)]) expect(callCost(phone, true)).toBe('Chamada para a rede fixa nacional')
  expect(callCost(CONTACT.mobile, true)).toBe('Chamada para a rede móvel nacional')
  expect(callCost(CONTACT.phone, false)).toBe('Call to a Portuguese landline')
})

it('keeps the phone and email links pointing at the number and address shown', () => {
  expect(CONTACT.phoneHref).toBe('tel:' + digits(CONTACT.phone))
  expect(CONTACT.emailHref).toBe('mailto:' + CONTACT.email)
  expect(CONTACT.whatsapp).toBe(digits(CONTACT.mobile).slice(1))
})
