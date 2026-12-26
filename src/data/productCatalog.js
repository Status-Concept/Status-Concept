import { productRecords } from './publicCatalogue'

/** Every product with an address, those we no longer offer and the sets of Inspiration included: old links still open. */
export const routableProducts = productRecords

/** The products the site offers. */
export const publicSearchProducts = productRecords.filter(product => !product.withdrawn && !product.onInspiration)
