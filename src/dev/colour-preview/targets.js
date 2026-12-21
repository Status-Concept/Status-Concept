const studioOriginals = import.meta.glob('./images/*-original-*.webp', { eager: true, query: '?url', import: 'default' })
const catalogueOriginals = import.meta.glob('/src/assets/images/sicily-*.jpg', { eager: true, query: '?url', import: 'default' })
export const colourTargets = [
  { key: 'berlin', model: 'berlin', label: 'Modular sofa', ptLabel: 'Sofá modular', original: '/product-images/berlin-catalogue/modular-studio.webp' },
  { key: 'berlin-set', model: 'berlin', label: 'Sofa set', ptLabel: 'Conjunto de sofás', original: '/product-images/berlin-catalogue/berlin-studio.webp' },
  { key: 'berlin-three-seat', model: 'berlin', label: 'Three-seater', ptLabel: 'Sofá de três lugares', original: '/product-images/berlin-catalogue/three-seat-studio.webp' },
  { key: 'berlin-u', model: 'berlin', label: 'U-shaped sofa', ptLabel: 'Sofá em U', original: '/product-images/berlin-catalogue/modular-u-studio.webp' },
  { key: 'berlin-front', model: 'berlin', label: 'Front view', ptLabel: 'Vista frontal', original: '/product-images/berlin-catalogue/modular-front-studio.webp' },
  { key: 'berlin-side', model: 'berlin', label: 'Side view', ptLabel: 'Vista lateral', original: '/product-images/berlin-catalogue/modular-side-studio.webp' },
  { key: 'berlin-armchair', model: 'berlin', label: 'Armchair', ptLabel: 'Poltrona', original: '/product-images/berlin-catalogue/armchair-studio.webp' },
  { key: 'berlin-armchair-front', model: 'berlin', label: 'Armchair front', ptLabel: 'Poltrona de frente', original: '/product-images/collection-originals/berlin-armchair-2.webp' },
  { key: 'berlin-armchair-side', model: 'berlin', label: 'Armchair side', ptLabel: 'Poltrona de lado', original: '/product-images/collection-originals/berlin-armchair-3.webp' },
  { key: 'berlin-three-front', model: 'berlin', label: 'Three-seater front', ptLabel: 'Sofá de frente', original: '/product-images/collection-originals/berlin-three-seater-2.webp' },
  { key: 'berlin-three-side', model: 'berlin', label: 'Three-seater side', ptLabel: 'Sofá de lado', original: '/product-images/collection-originals/berlin-three-seater-3.webp' },
  { key: 'sicily', model: 'sicily', label: 'Corner module', ptLabel: 'Módulo de canto', original: '/src/assets/images/sicily-corner.jpg' },
  { key: 'sicily-centre', model: 'sicily', label: 'Centre module', ptLabel: 'Módulo central', original: '/src/assets/images/sicily-centre.jpg' },
  { key: 'sicily-ottoman', model: 'sicily', label: 'Ottoman', ptLabel: 'Pufe', original: '/src/assets/images/sicily-ottoman.jpg' },
  { key: 'luanda', model: 'luanda', label: 'Lounge set', ptLabel: 'Conjunto lounge', original: '/product-images/corrections/264-luanda-2.webp' },
  { key: 'luanda-lounge', model: 'luanda', label: 'Corner sofa', ptLabel: 'Sofá de canto', original: '/product-images/corrections/270-luanda.webp' },
  { key: 'luanda-armchair', model: 'luanda', label: 'Armchair', ptLabel: 'Poltrona', original: '/product-images/catalogue-photos/luanda-chair-1.webp' },
  { key: 'antigua', model: 'antigua', label: 'Sofa set', ptLabel: 'Conjunto de sofás', original: '/src/dev/colour-preview/images/antigua-original-v3.webp' },
  { key: 'antigua-xl', model: 'antigua', label: 'XL corner sofa', ptLabel: 'Sofá de canto XL', original: '/src/dev/colour-preview/images/antigua-xl-original-v3.webp' },
  { key: 'oxford', model: 'oxford', label: 'Sofa set', ptLabel: 'Conjunto de sofás', original: '/src/dev/colour-preview/images/oxford-original-v3.webp' },
  { key: 'oxford-modular', model: 'oxford', label: 'Modular sofa', ptLabel: 'Sofá modular', original: '/src/dev/colour-preview/images/oxford-modular-original-v3.webp' },
  { key: 'oxford-daybed', model: 'oxford', label: 'Daybed', ptLabel: 'Cama de dia', original: '/src/dev/colour-preview/images/oxford-daybed-original-v3.webp' },
  { key: 'bali', model: 'bali', label: 'Armchair & footstool', ptLabel: 'Poltrona e apoio de pés', original: '/product-images/bali-reference-v2/armchair-studio.webp' },
  { key: 'bali-single', model: 'bali', label: 'Single sun lounger', ptLabel: 'Espreguiçadeira simples', original: '/product-images/bali-reference-v2/single-studio.webp' },
  { key: 'bali-double', model: 'bali', label: 'Double sun lounger', ptLabel: 'Espreguiçadeira dupla', original: '/product-images/bali-reference-v2/double-studio.webp' },
  { key: 'gibraltar', model: 'gibraltar', label: 'Double sun lounger', ptLabel: 'Espreguiçadeira dupla', original: '/src/dev/colour-preview/images/gibraltar-original-v4.webp' },
  { key: 'crete', model: 'crete', label: 'Daybed', ptLabel: 'Cama de dia', original: '/src/dev/colour-preview/images/crete-original-v3.webp' },
].map(target => ({ ...target, original: studioOriginals[`./images/${target.original.split('/').at(-1)}`] || catalogueOriginals[target.original] || target.original }))

// Fixed-colour catalogue records stay unchanged; prepared views are matched explicitly.
export const productColourViews = {
  'berlin-modular-sofa': ['berlin', 'berlin-u', 'berlin-front', 'berlin-side'],
  'berlin-armchair': ['berlin-armchair', 'berlin-armchair-front', 'berlin-armchair-side'],
  'berlin-three-seater': ['berlin-three-seat', 'berlin-three-front', 'berlin-three-side'],
  berlin: ['berlin-set', 'berlin-three-seat', 'berlin-armchair'],
  'sicily-modular-set': ['sicily', 'sicily-centre', 'sicily-ottoman'],
  'luanda-2': ['luanda'], luanda: ['luanda-lounge'],
  'local-product-79d24eb70f26': ['luanda-armchair'],
  'bali-lounge-2': ['bali'], bali: ['bali-single'], 'bali-double-sun-lounger': ['bali-double'],
  'antigua-lounge': ['antigua'], 'antigua-xl-lounge': ['antigua-xl'],
  'oxford-2': ['oxford'], 'oxford-modular-sofa': ['oxford-modular'], oxford: ['oxford-daybed'],
  gibraltar: ['gibraltar'], 'crete-lounger': ['crete'],
}

// Fabric studies made from one exact catalogue photograph of the product (digital estimates).
// A study replaces only that photograph; frames, tables and accent cushions stay as photographed.
const studyFabrics = ['Lead Chine', 'Sooty', 'Nature Grey']
const whitePhoto = code => `/product-images/catalogue-white/${code}.webp`
const originalPhoto = name => `/product-images/collection-originals/${name}.webp`
const antiguaFabrics = ['Lead Chine', 'Nature Grey']
export const fabricStudies = Object.fromEntries(Object.entries({
  'antalya-daybed': whitePhoto('P01'), athens: whitePhoto('S01'), 'bora-bora-slim': whitePhoto('B03'), zagreb: whitePhoto('B08'),
  'bella-reclining-sofa-set': whitePhoto('L05'), 'bella-reclining-sofa-set-dining-set': whitePhoto('L06'),
  dakkar: whitePhoto('L10'), dijon: whitePhoto('L11'), 'tahiti-2': whitePhoto('L26'), tahiti: whitePhoto('S08'),
  'aruba-s-lounge': whitePhoto('L04'), 'armona-lounge': whitePhoto('L03'), 'dunbar-lounge': whitePhoto('L12'),
  'santorini-lounge': whitePhoto('L24'), 'tokyo-lounge': whitePhoto('L27'), 'versailles-lounge': whitePhoto('L28'),
  'orland-dining-set': whitePhoto('D06'), 'lisbon-dining-table-lisbon-armchair': whitePhoto('D10'), 'zanzibar-dinning': whitePhoto('D16'),
  'local-product-951bb7c63b93': '/product-images/catalogue-photos/bella-dining-1.webp',
  'local-product-26644af809e8': '/product-images/catalogue-photos/lisbon-round-1.webp',
  'local-product-0de81c3d00cb': '/product-images/corrections/30-local-product-0de81c3d00cb.webp',
  'crete-sun-lounger': whitePhoto('S05'),
  // Recoloured by scripts/fabric-studies-from-guides.py, clipped to the photograph's own outline.
  seville: whitePhoto('B07'),
  'local-product-curated-celia-dining-armchair-artie-ivory-white-dune': '/product-images/catalogue-photos/celia-dining-1.webp',
  'local-product-curated-celia-living-armchair-artie-ivory-white-dune': '/product-images/catalogue-photos/celia-living-1.webp',
  'local-product-c014dbcbcb5b': '/product-images/catalogue-photos/reno-bar-set-1.webp',
  // Recoloured from the photograph itself; a generated recolour only marks the fabric.
  // Only fabrics without a real photograph: the photographed fabric keeps its own photos.
  'antigua-two-seater': [originalPhoto('antigua-two-seater-1'), ['Nature Grey']],
  'antigua-open-frame': [originalPhoto('antigua-open-frame-1'), ['Lead Chine']],
  'antigua-lisbon': [originalPhoto('antigua-lisbon-1'), antiguaFabrics],
  'berlin-sun-lounger': originalPhoto('berlin-sun-lounger-1'),
  'sicily-chaise': [originalPhoto('sicily-chaise-1'), ['Savane Whisper', 'Lungo 002', 'Lead Chine']],
}).map(([id, value]) => {
  const [original, colours = studyFabrics] = [].concat(value)
  return [id, { key: 'study-' + id, original, colours }]
}))

// Configurations approved for publication; no dimensions or specifications inferred from photographs.
export const localColourPages = {
  'antigua-lounge': { key: 'antigua', name: 'Antigua Sofa Set', category: 'lounge' },
  'antigua-xl-lounge': { key: 'antigua-xl', name: 'Antigua Corner Sofa', category: 'lounge' },
  'oxford-2': { key: 'oxford', name: 'Oxford Lounge Set', ptName: 'Conjunto Oxford', category: 'lounge' },
  'oxford-modular-sofa': { key: 'oxford-modular', name: 'Oxford Modular Sofa', category: 'lounge' },
  oxford: { key: 'oxford-daybed', name: 'Oxford Daybed', ptName: 'Cama de exterior Oxford', category: 'sunlounger' },
  gibraltar: { key: 'gibraltar', name: 'Gibraltar Double Sun Lounger', category: 'sunlounger' },
  'crete-lounger': { key: 'crete', name: 'Crete Day Bed', category: 'sunlounger' },
}

export function getLocalColourProduct(id) {
  if (!Object.hasOwn(localColourPages, id)) return null
  const page = localColourPages[id]
  const target = colourTargets.find(item => item.key === page.key)
  const settingImage = `/product-images/catalog/${id}/01.webp`
  return {
    id, name: page.name, ptName: page.ptName, category: page.category,
    collection: target.model, collectionSlug: target.model,
    collectionName: target.model[0].toUpperCase() + target.model.slice(1),
    categoryLabel: page.category === 'lounge' ? 'Lounge' : 'Sun Loungers',
    img: target.original, images: [target.original, settingImage], settingImage,
    curatedImages: true, fit: 'contain',
  }
}

export function getColourTarget(productId, part, imageIndex = 0) {
  const key = part
    ? (productId === 'sicily-modular-set' ? { corner: 'sicily', centre: 'sicily-centre', ottoman: 'sicily-ottoman' }[part] : null)
    : productColourViews[productId]?.[imageIndex]
  return colourTargets.find(target => target.key === key) || null
}
