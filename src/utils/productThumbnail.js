import { approvedWhitePhoto } from '../data/approvedWhitePhotos'
import { productThumbnails } from '../data/productThumbnails.generated'

export const productThumbnail = product => (!product.part && approvedWhitePhoto(product.id)) || (product.curatedImages && product.img) || productThumbnails[product.id] || product.img || product.image
