import { approvedWhitePhoto } from '../data/approvedWhitePhotos'
import { listCover } from '../data/listCovers'
import { productThumbnails } from '../data/productThumbnails.generated'

// The whole photograph, as on the product page.
export const mainPhotograph = product => (!product.part && approvedWhitePhoto(product.id)) || (product.curatedImages && product.img) || productThumbnails[product.id] || product.img || product.image

// Lists use a closer crop of it where the piece would look small.
export const productThumbnail = product => (!product.part && listCover(product.id)) || mainPhotograph(product)
