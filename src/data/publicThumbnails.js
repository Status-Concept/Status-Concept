import { isWithdrawn } from './productCatalog.source'
import { productThumbnails as every } from './productThumbnails.generated'

// The pictures of the lists, without the ones of products we no longer offer. Like publicCatalogue.js, only its result is sent.
export const productThumbnails = Object.fromEntries(Object.entries(every).filter(([id]) => !isWithdrawn(id)))
