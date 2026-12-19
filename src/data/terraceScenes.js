// Digital terrace illustrations made from the product's own catalogue photograph.
// Each was compared with that photograph before it was added. It is shown last in the
// gallery, is labelled as an illustration and never takes a fabric preview.
const ids = [
  'antalya-daybed',
  'antigua-xl-lounge',
  'athens',
  'bella-reclining-sofa-set-dining-set',
  'berlin-armchair',
  'crete-sun-lounger',
  'dijon',
  'local-product-0b480251a4ef',
  'local-product-79d24eb70f26',
  'luanda',
  'manila',
  'sicily-modular-set',
  'tokyo-lounge',
]
export const terraceScenes = Object.fromEntries(ids.map(id => [id, `/product-images/terrace/${id}.webp`]))
export const terraceScene = id => (Object.hasOwn(terraceScenes, id) ? terraceScenes[id] : undefined)
