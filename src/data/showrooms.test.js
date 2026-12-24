import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { CONTACT, HOURS, SHOWROOMS } from './showrooms'

const html = readFileSync('index.html', 'utf8')
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
const digits = phone => phone.replace(/[^\d+]/g, '')

// Search engines read index.html and visitors read showrooms.js.
it('gives the same showroom details in the page source as on the site', () => {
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
  expect(weekdays.label).toBe('Mon – Sat')
  expect(sunday.value).toBe('Closed')
  for (const store of stores) expect(store.openingHours).toBe('Mo-Sa ' + weekdays.value.replace(' – ', '-'))
})

it('keeps the phone and email links pointing at the number and address shown', () => {
  expect(CONTACT.phoneHref).toBe('tel:' + digits(CONTACT.phone))
  expect(CONTACT.emailHref).toBe('mailto:' + CONTACT.email)
  expect(CONTACT.whatsapp).toBe(digits(CONTACT.mobile).slice(1))
})
