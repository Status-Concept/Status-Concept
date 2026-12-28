import { homeShowroomPhotos } from './showroomPhotos.js'

/**
 * The photograph a link to each page shows when it is shared, by the address without its language.
 * scripts/build-route-pages.mjs makes a JPEG of each. A page that is not here shows the showroom.
 */
export const pagePictures = {
  '/products': '/product-images/catalog/tahiti-2/01-v2.webp',
  '/products/lounge': '/photography/category-lounge-v1-1440.webp',
  '/products/dining': '/photography/category-dining-v1-1440.webp',
  '/products/coffee-side-tables': '/photography/category-coffee-tables-v1-1440.webp',
  '/products/sun-loungers': '/photography/category-sunloungers-v2-1440.webp',
  '/products/shade': '/product-images/glatz/sombrano-s-plus/08.webp',
  '/products/outdoor-kitchens': '/photography/category-kitchens-v1-1440.webp',
  '/images': '/product-images/terrace/antalya-daybed-v3.webp',
  '/glatz-parasols': '/product-images/glatz/vita-sfera/02.webp',
  '/projects': '/photography/florida-orlando-v2-1440.webp',
  '/after-care': '/product-images/catalog/tahiti/01-v2.webp',
}
export const showroomPicture = homeShowroomPhotos['quinta-do-lago'].src
export const showroomSharePath = '/social/quinta-do-lago-sunset.jpg'

export const pictureAlt = (picture, label, pt) => picture === showroomSharePath
  ? (pt ? 'Showroom STATVS na Quinta do Lago ao pôr do sol' : 'STATVS showroom in Quinta do Lago at sunset')
  : label

/** The address of that picture: "/social/page-products-lounge.jpg". */
export const pagePicture = path => Object.hasOwn(pagePictures, path) ? '/social/page' + path.replaceAll('/', '-') + '.jpg' : showroomSharePath
