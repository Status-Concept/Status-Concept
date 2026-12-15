import { productThumbnails } from '../data/productThumbnails.generated'

export const productThumbnail = product => (product.curatedImages && product.img) || productThumbnails[product.id] || product.img || product.image
