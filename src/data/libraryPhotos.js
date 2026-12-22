import gallery from './statusConceptPublicImages.json'
import { photoTitles } from './photoTitles'
import { isWithdrawnSet } from './productExclusions'
import { archivePath } from '../utils/archivePath'
import { catalogueName } from '../utils/catalogueName'
import { normalizeSearchText } from '../utils/productSearch'

// The supplier numbered some files: "103-ibiza Sofa" is the Ibiza Sofa.
const withoutNumber = name => name?.replace(/^\d{1,3}[-.]\P{L}*(\p{L})/u, (_, first) => first.toUpperCase())

const photos = gallery.filter(photo => !isWithdrawnSet(photo)).map(photo => {
  const [en = withoutNumber(catalogueName(photo.productName)), pt = en] = photoTitles[photo.id] || []
  return {
    ...photo,
    src: import.meta.env.PROD ? archivePath(photo.id) : photo.src,
    titles: { en, pt },
    // The file name stays searchable, so a supplier code still finds its photograph.
    search: normalizeSearchText([en, pt, photo.name, photo.source].join(' ')),
  }
})

const inLanguage = lang => {
  const { compare } = new Intl.Collator(lang, { numeric: true })
  return photos.map(({ titles, ...photo }) => {
    // A photograph added later may only have the name the camera gave it.
    const productName = titles[lang] || (lang === 'pt' ? 'Fotografia' : 'Photograph')
    return { ...photo, productName, letter: productName.normalize('NFD')[0].toUpperCase() }
  }).sort((a, b) => compare(a.productName, b.productName))
}

const library = { en: inLanguage('en'), pt: inLanguage('pt') }

export const libraryPhotos = lang => library[lang === 'pt' ? 'pt' : 'en']
