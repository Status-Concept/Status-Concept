import { tableCaption, tableChoice } from '../data/tableFinishes'
import { fabricTitle } from '../data/fabrics'
import { productRoute, slug } from './productLinks'
import { SICILY_MODULES, titleOf } from './productList'
import { productThumbnail } from './productThumbnail'
import { terraceItem } from './terrace'

/** What the heart of a card saves: what the product page shows first, so both know it is saved. */
export function cardSelection(product, pt, variant) {
  const name = fabricTitle(titleOf(product, pt), variant?.name)
  const table = tableChoice(product.id, new URLSearchParams(product.route?.split('?')[1]))
  const size = table?.size || product.sizeOptions?.[0]
  const configuration = table && tableCaption(table)
  const tableFinishes = { top: table?.top.code, frame: table?.frame.name, size }

  // A Sicily module opens the set's page on its own photograph.
  const sicilyView = SICILY_MODULES.findIndex(piece => piece.id === product.id)
  if (sicilyView >= 0) return terraceItem({
    product: { id: 'sicily-modular-set' }, part: product.part, view: sicilyView, image: variant?.src || product.img, colour: variant, name,
  })
  const image = variant?.src || productThumbnail(product)
  if (variant || product.finishes || product.photographedFrame || product.photographedFabric || table || size) return terraceItem({
    product, name, image, finish: product.finishes?.[0]?.key, configuration: product.finishes?.[0]?.captions || configuration,
    ...tableFinishes, frame: table?.frame.name || product.photographedFrame,
    colour: variant || (product.photographedFabric && { name: product.photographedFabric }),
  })
  return { sku: product.sku, id: product.id || slug(product.name), name, collection: product.collectionName || product.collection, img: image, category: product.category, route: productRoute(product) }
}

