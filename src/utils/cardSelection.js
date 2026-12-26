import { tableCaption, tableChoice } from '../data/tableFinishes'
import { productRoute, slug } from './productLinks'
import { SICILY_MODULES, titleOf } from './productList'
import { productThumbnail } from './productThumbnail'
import { terraceItem } from './terrace'

/** What the heart of a card saves: what the product page shows first, so both know it is saved. */
export function cardSelection(product, pt) {
  const name = titleOf(product, pt)
  const table = tableChoice(product.parentId || product.id, new URLSearchParams(product.part && { part: product.part }))
  const size = table?.size || product.sizeOptions?.[0]
  const configuration = table && tableCaption(table)
  const tableFinishes = { top: table?.top.code, frame: table?.frame.name, size }
  if (product.parentId) return terraceItem({
    product: { id: product.parentId }, part: product.part, image: product.img, name: pt ? product.ptName : product.name, configuration, ...tableFinishes,
    colour: product.photographedFabric && { name: product.photographedFabric },
  })
  // A Sicily module opens the set's page on its own photograph.
  const sicilyView = SICILY_MODULES.findIndex(piece => piece.id === product.id)
  if (sicilyView >= 0) return terraceItem({
    product: { id: 'sicily-modular-set' }, part: product.part, view: sicilyView, image: product.img, name,
  })
  const image = productThumbnail(product)
  if (product.finishes || product.photographedFrame || product.photographedFabric || table || size) return terraceItem({
    product, name, image, finish: product.finishes?.[0]?.key, configuration: product.finishes?.[0]?.captions || configuration,
    ...tableFinishes, frame: table?.frame.name || product.photographedFrame,
    colour: product.photographedFabric && { name: product.photographedFabric },
  })
  return { sku: product.sku, id: product.id || slug(product.name), name, collection: product.collectionName || product.collection, img: image, category: product.category, route: productRoute(product) }
}

/** How the same piece was saved before its choice was part of the entry. */
export const earlierCardId = product => (product.parentId ? terraceItem({ product: { id: product.parentId }, part: product.part }).id : product.id)
