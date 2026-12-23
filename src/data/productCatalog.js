import { productRecords } from './publicCatalogue'

/** Every product with a page, those we no longer offer included: their old links still open. */
export const routableProducts = productRecords

/** The products the site offers. */
export const publicSearchProducts = productRecords.filter(product => !product.withdrawn)
