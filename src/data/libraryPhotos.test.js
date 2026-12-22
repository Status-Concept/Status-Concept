import { describe, expect, it } from 'vitest'
import gallery from './statusConceptPublicImages.json'
import { libraryPhotos } from './libraryPhotos'
import { photoTitles } from './photoTitles'
import { routableProducts } from './productCatalog'

const titles = lang => libraryPhotos(lang).map(photo => photo.productName)
// Supplier references, file numbers, words run together and the title kept for photographs without a name.
const code = /^(?:photograph|fotografia)$|\d{4}|\bdra(?!w)|\bdx\d|catch|divano|wallcomp|shot|sh0t|edit|retouch|\bcopy\b|yellowbox|^\d|[a-z](?:new|lit|front)\b|\b(?:double|single|triple|blackteak|carbonline)(?:door|fridge|shelf|drawer|black)/i

describe.each(['en', 'pt'])('photo library titles in %s', lang => {
  it('names every photograph without a supplier code', () => {
    expect(titles(lang).filter(title => code.test(title))).toEqual([])
    expect(titles(lang)).toHaveLength(gallery.length)
  })

  it('lists the titles in alphabetical order, under their own first letter', () => {
    const collator = new Intl.Collator(lang, { numeric: true })
    expect(titles(lang)).toEqual([...titles(lang)].sort(collator.compare))
    for (const { letter, productName } of libraryPhotos(lang)) {
      expect(letter, productName).toMatch(/^[A-Z]$/)
      expect(productName.normalize('NFD')[0].toUpperCase()).toBe(letter)
    }
  })
})

it('only names photographs that are in the library', () => {
  const ids = new Set(gallery.map(({ id }) => id))
  expect(Object.keys(photoTitles).filter(id => !ids.has(id))).toEqual([])
})

it('uses the catalogue name in both languages when the picture shows a catalogue cabinet', () => {
  const names = new Map(routableProducts.map(({ name, ptName }) => [name, ptName]))
  const shared = Object.values(photoTitles).filter(([en]) => names.has(en))
  expect(shared.length).toBeGreaterThanOrEqual(40)
  for (const [en, pt] of shared) expect(pt, en).toBe(names.get(en))
})

it('drops the number the supplier put before a name', () => {
  const title = start => libraryPhotos('en').find(({ name }) => name.startsWith(start)).productName
  expect(title('103-ibiza')).toBe('Ibiza Sofa Lead Chiné')
  // This file name has an invisible character after the number.
  expect(title('28.')).toBe('Florida Dining Table with Miami Dining Armchairs')
})

it('still finds a photograph by its other language and by its supplier code', () => {
  for (const lang of ['en', 'pt']) {
    const { search } = libraryPhotos(lang).find(({ name }) => name.startsWith('Dra5000'))
    for (const text of ['teak kitchen', 'cozinha em teca', 'frigorifico', 'dra5000', 'draco kitchens']) expect(search, text).toContain(text)
  }
})
