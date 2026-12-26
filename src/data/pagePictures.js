import { showroomPhotos } from './showroomPhotos.js'

/**
 * The photograph a link to each page shows when it is shared, by the address without its language.
 * scripts/build-route-pages.mjs makes a JPEG of each. A page that is not here shows the showroom.
 */
export const pagePictures = {
  '/products': '/product-images/catalog/tahiti-2/01-v2.webp',
  '/products/lounge': '/photography/category-lounge-v1-1440.webp',
  '/products/dining': '/photography/category-dining-v1-1440.webp',
  '/products/coffee-side-tables': '/photography/category-tables-v1-1440.webp',
  '/products/sun-loungers': '/photography/category-sunloungers-v1-1440.webp',
  '/products/shade': '/photography/category-shade-v1-1440.webp',
  '/products/outdoor-kitchens': 'src/assets/images/kitchen/kitchen-hero.webp',
  '/images': '/product-images/catalog/antalya-daybed/01-v2.webp',
  '/glatz-parasols': '/product-images/glatz/vita-sfera/02.webp',
  '/projects': '/photography/florida-orlando-v2-1440.webp',
  '/after-care': '/product-images/catalog/tahiti/01-v2.webp',
}
export const showroomPicture = showroomPhotos['quinta-do-lago'].src

/** The address of that picture: "/social/page-products-lounge.jpg". */
export const pagePicture = path => Object.hasOwn(pagePictures, path) ? '/social/page' + path.replaceAll('/', '-') + '.jpg' : '/social/default.jpg'
