import { CONTACT, OPENING, SHOWROOMS, SOCIAL_PAGES } from '../data/showrooms.js'
import { showroomPhotos } from '../data/showroomPhotos.js'
import { CATEGORY_SLUGS, categoryFromPath } from './categoryPaths.js'
import { CATEGORY_TITLES, PAGE_TITLES, alternatePaths, origin } from './siteMetadata.js'

const organisation = origin + '/#organization'

/** What search engines read about the house and its showrooms, on every page. */
export function siteSchema(pt) {
  const showrooms = alternatePaths('/about')[pt ? 'pt' : 'en']
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': organisation, name: 'STATVS (Status Concept)', url: origin + '/',
        logo: origin + '/favicon.png', email: CONTACT.email, sameAs: SOCIAL_PAGES.map(([, url]) => url),
        description: pt ? 'Mobiliário de exterior, sombra (Glatz) e cozinhas de exterior (Draco Grills) no Algarve desde 2013.'
          : 'Outdoor furniture, shade (Glatz) and outdoor kitchens (Draco Grills) in the Algarve since 2013.',
        areaServed: 'Algarve, Portugal',
      },
      // The name to show above a search result, and the ones people know the shop by.
      { '@type': 'WebSite', '@id': origin + '/#website', name: 'STATVS', alternateName: ['Status Concept', 'StatusConcept'], url: origin + '/', publisher: { '@id': organisation } },
      ...SHOWROOMS.map(({ key, name, ofPt, address, phone, position }) => {
        const [, streetAddress, postalCode, addressLocality] = address.match(/^(.*), (\d{4}-\d{3}) (.*)$/)
        return {
          '@type': 'FurnitureStore', '@id': origin + '/#' + key, name: pt ? 'STATVS — Showroom ' + ofPt : 'STATVS — ' + name + ' Showroom', parentOrganization: { '@id': organisation },
          url: showrooms + '#' + key, image: origin + showroomPhotos[key].src,
          telephone: phone.replace(/[^\d+]/g, ''), email: CONTACT.email,
          address: { '@type': 'PostalAddress', streetAddress, postalCode, addressLocality, addressRegion: 'Algarve', addressCountry: 'PT' },
          geo: { '@type': 'GeoCoordinates', latitude: position[0], longitude: position[1] },
          openingHoursSpecification: OPENING.schema,
        }
      }),
    ],
  }
}

/** "Products › Lounge › Piece" above a search result. Null for a page outside the catalogue. */
export function breadcrumbs(path, pt, product) {
  const language = pt ? 1 : 0
  const at = page => alternatePaths(page)[pt ? 'pt' : 'en']
  const category = product ? product.category : categoryFromPath(path)
  if (!Object.hasOwn(CATEGORY_TITLES, category || '')) return null
  const steps = [
    [PAGE_TITLES['/products'][language], at('/products')],
    [CATEGORY_TITLES[category][language], at('/products/' + CATEGORY_SLUGS[category])],
    ...(product ? [[product.name, at(path)]] : []),
  ]
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: steps.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
  }
}
