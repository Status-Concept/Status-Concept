// Red entries in the showroom's catalogue notes of 05-11-2026. The standalone Florida table was subsequently reinstated.
export const discontinuedCatalogueProductIds = new Set([
  // lounge
  'barcelona-able',
  'hawaii-able',
  'ibiza-able',
  'bermuda-divano',
  'fiji-divano',
  'ibiza-divano',
  'imperia-divano',
  'macau-lounge',
  'maya-divano',
  'local-product-3b0396f3d8e4', // Aruba Sofa Beige
  'local-product-1f24ed45585f', // Iasi Sofa Set Taupe
  'local-product-5e482481b818', // Ibiza L-shaped Sofa Lead Chiné
  'local-product-e07d7fb75ee9', // Ibiza L-shaped Sofa White
  'local-product-2b086a10edd2', // Ibiza Sofa Lead Chiné
  'local-product-3a511e4f8aa8', // Ibiza Sofa Lead Chiné
  'local-product-0da3f81c9b34', // Maya 3 Seater Sofa
  'local-product-45e1f124f8e7', // Maya Armchair
  'local-product-c8f9367a9b15', // Miami Lounge Sofa Set
  'local-product-efa5354cd370', // Miami Modular Sofa Charcoal-Carbon Grey
  'local-product-536d58facb31', // Miami Modular Sofa Charcoal-Carbon Grey
  // dining
  'cuba-able',
  'florence-able',
  'jamaica-slim-able',
  'cuba-deka',
  'lagos-able',
  'monza-able',
  'saint-john-able',
  'san-remo-able',
  'st-martin-able',
  'torino-able',
  'venice-able',
  'vicenza-able',
  'local-product-0badc3a29619', // Cuba Dining Table
  'local-product-19a22031edb6', // Cuba Bar Stool
  'local-product-54efd454b59a', // Cuba Dining Armchair
  'local-product-a659e043bbe0', // Cuba Dining Table White Frame & Grey Top + Cuba Dining Armchairs White
  'local-product-14cae2899ffa', // Lisbon Dining Table + Eason Dining Armchairs
  'local-product-67dca0c3f0b3', // Triangular Dining Table
  'florida-dining-armchair',
  'florida-dining-table-with-miami-dining-armchairs',
  'florida-dining-table-with-orlando-dining-armchairs',
  'florida-dining-set',
  // Oporto, removed at the owner's request on 21-12-2026 (oporto-bar left the approved selection).
  'local-product-694810e0af53', // Oporto Bar Table & Chairs · White
  'local-product-6dd2e58eb56e', // Oporto Bar Armchair
  'local-product-4a1b5ebc7ca3', // Oporto Bar Table & Chairs · Charcoal
  'local-product-68a53f512473', // Oporto Dining Armchair · Charcoal
  'local-product-1bf503a491a7', // Oporto Bar Chair Charcoal
  'local-product-6a8edd6b2635', // Oporto Bar Chair White
  // sunlounger
  'havana-deka',
  'jamaica-deka',
  'milan-able',
  'st-john-deka',
])

// A spare castor and a tabletop close-up are archive references. Keep old links working.
export const referenceOnlyIds = new Set(['local-product-72fcff5f1b7f', 'local-product-ab6eb75f4a18'])

// A set that is not sold. Its address leads to the dining sets of Inspiration.
export const removedSetIds = new Set(['zanzibar-2'])

/** Every product that left the collection. */
export const withdrawnProductIds = new Set([...discontinuedCatalogueProductIds, ...referenceOnlyIds, ...removedSetIds])

/** Whether a picture was made for one of them: its folder, or the name of the file, is the id. */
const pictures = new RegExp(`(^|/)(photo-|\\d+-)?(${[...withdrawnProductIds].join('|')})(?!\\w)(?!-(?!w?\\d))`)
export const isWithdrawnPicture = file => pictures.test(file)
