import { approvedWhitePhoto, chairSets } from '../data/approvedWhitePhotos'

const studioOriginals = import.meta.glob('./images/*-original-*.webp', { eager: true, query: '?url', import: 'default' })
const catalogueOriginals = import.meta.glob('/src/assets/images/sicily-*.jpg', { eager: true, query: '?url', import: 'default' })
// `opening` is for a view whose own photograph shows no fabric of ours: the page opens on the view in that
// fabric, which is then a choice like the others.
export const colourTargets = [
  { key: 'berlin', model: 'berlin', label: 'Modular sofa', ptLabel: 'Sofá modular', original: '/product-images/berlin-catalogue/modular-studio.webp' },
  { key: 'berlin-set', model: 'berlin', label: 'Sofa set', ptLabel: 'Conjunto de sofás', original: '/product-images/berlin-catalogue/berlin-studio.webp' },
  { key: 'berlin-three-seat', model: 'berlin', label: 'Three-seater', ptLabel: 'Sofá de três lugares', original: '/product-images/berlin-catalogue/three-seat-studio.webp' },
  { key: 'berlin-u', model: 'berlin', label: 'U-shaped sofa', ptLabel: 'Sofá em U', original: '/product-images/berlin-catalogue/modular-u-studio.webp' },
  { key: 'berlin-front', model: 'berlin', label: 'Front view', ptLabel: 'Vista frontal', original: '/product-images/berlin-catalogue/modular-front-studio.webp' },
  { key: 'berlin-side', model: 'berlin', label: 'Side view', ptLabel: 'Vista lateral', original: '/product-images/berlin-catalogue/modular-side-studio.webp' },
  { key: 'berlin-armchair', model: 'berlin', label: 'Armchair', ptLabel: 'Poltrona', original: '/product-images/berlin-catalogue/armchair-v2-studio.webp' },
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
  { key: 'antigua-xl', model: 'antigua', label: 'XL corner sofa', ptLabel: 'Sofá de canto XL', original: '/src/colour-preview/images/antigua-xl-original-v5.webp' },
  { key: 'oxford', model: 'oxford', label: 'Sofa set', ptLabel: 'Conjunto de sofás', original: '/src/colour-preview/images/oxford-original-v3.webp' },
  { key: 'oxford-modular', model: 'oxford', label: 'Modular sofa', ptLabel: 'Sofá modular', original: '/src/colour-preview/images/oxford-modular-original-v3.webp' },
  { key: 'oxford-daybed', model: 'oxford', label: 'Daybed', ptLabel: 'Cama de exterior', original: '/src/colour-preview/images/oxford-daybed-original-v4.webp' },
  // The daybed alone, without the parasol and the loose cushions, pictured in Lead Chine.
  { key: 'oxford-daybed-plain', model: 'oxford', label: 'Daybed without parasol', ptLabel: 'Cama de exterior sem guarda-sol', original: '/product-images/studio/base-oxford-daybed-v3.webp', shows: 'Lead Chine' },
  { key: 'bali', model: 'bali', label: 'Armchair & footstool', ptLabel: 'Poltrona e repousa-pés', original: '/product-images/bali-reference-v2/armchair-v2-studio.webp' },
  { key: 'bali-single', model: 'bali', label: 'Single sun lounger', ptLabel: 'Espreguiçadeira simples', original: '/product-images/bali-reference-v2/single-v3-studio.webp' },
  { key: 'bali-double', model: 'bali', label: 'Double sun lounger', ptLabel: 'Espreguiçadeira dupla', original: '/product-images/bali-reference-v2/double-v2-studio.webp' },
  { key: 'gibraltar', model: 'gibraltar', label: 'Double sun lounger', ptLabel: 'Espreguiçadeira dupla', original: '/product-images/studio/base-gibraltar-v3.webp' },
  { key: 'crete', model: 'crete', label: 'Daybed', ptLabel: 'Cama de exterior', original: '/src/colour-preview/images/crete-original-v3.webp' },
  { key: 'miami', model: 'miami', label: 'Lounge set', ptLabel: 'Conjunto lounge', original: '/product-images/studio/miami-lead-chine-v5.webp', opening: 'Lead Chine' },
].map(target => ({ ...target, original: studioOriginals[`./images/${target.original.split('/').at(-1)}`] || catalogueOriginals[target.original] || target.original }))

// Fixed-colour catalogue records stay unchanged; prepared views are matched explicitly.
export const productColourViews = {
  'berlin-modular-sofa': ['berlin', 'berlin-u', 'berlin-front'],
  'berlin-armchair': ['berlin-armchair', 'berlin-armchair-front'],
  'berlin-three-seater': ['berlin-three-seat', 'berlin-three-front'],
  berlin: ['berlin-set', 'berlin-three-seat', 'berlin-armchair'],
  'sicily-modular-set': ['sicily', 'sicily-centre', 'sicily-ottoman'],
  'luanda-2': ['luanda'], luanda: ['luanda-lounge'],
  'local-product-79d24eb70f26': ['luanda-armchair'],
  'bali-lounge-2': ['bali'], bali: ['bali-single'],
  'antigua-xl-lounge': ['antigua-xl'],
  'oxford-2': ['oxford'], 'oxford-modular-sofa': ['oxford-modular'], oxford: ['oxford-daybed', 'oxford-daybed-plain'],
  gibraltar: ['gibraltar'], 'crete-lounger': ['crete'],
  'local-product-d4a5fba0f1ba': ['miami'],
}

// Views that are also shown with their frame in the other base finishes (scripts/frame-previews.py),
// each with the finish its photograph shows.
export const framePreviews = {
  berlin: 'Charcoal', 'berlin-u': 'White', 'berlin-front': 'White', 'berlin-side': 'White',
  'berlin-set': 'White', 'berlin-three-seat': 'White', 'berlin-armchair': 'White',
  'berlin-three-front': 'White', 'berlin-three-side': 'White',
  'luanda-armchair': 'Charcoal', 'bali-single': 'Charcoal', 'bali-double': 'White',
  'antigua-xl': 'White', gibraltar: 'Charcoal', miami: 'Permateak',
}

// Fabric studies made from one exact catalogue photograph of the product (digital estimates).
// A study replaces only that photograph; frames, tables and accent cushions stay as photographed.
const studyFabrics = ['Lead Chine', 'Sooty', 'Nature Grey']
const originalPhoto = name => `/product-images/collection-originals/${name}.webp`
export const fabricStudies = Object.fromEntries(Object.entries({
  // Made from the product's white cover.
  ...Object.fromEntries([
    'antalya-daybed', 'athens', 'bora-bora-slim', 'zagreb', 'dakkar', 'dijon', 'tahiti-2', 'tahiti', 'aruba-s-lounge', 'armona-lounge',
    'dunbar-lounge', 'santorini-lounge', 'tokyo-lounge', 'versailles-lounge', 'manila', 'cairo-sofa-set',
  ].map(id => [id, approvedWhitePhoto(id)])),
  // The chair with its table: the set itself is on Inspiration.
  ...Object.fromEntries(Object.entries(chairSets).map(([chair, set]) => [chair, [approvedWhitePhoto(set), studyFabrics, 'study-' + set]])),
  // Made from another photograph of the product.
  // The set in its beige aluminium, itself a colour study (scripts/duna-beige-study.py).
  duna: ['/product-images/studio/study-duna-beige.webp', studyFabrics, 'study-duna-beige'],
  seville: '/product-images/catalogue-white/B07-v2.webp',
  'local-product-curated-celia-dining-armchair-artie-ivory-white-dune': '/product-images/catalogue-photos/celia-dining-1.webp',
  'local-product-curated-celia-living-armchair-artie-ivory-white-dune': '/product-images/catalogue-photos/celia-living-1.webp',
  // Only fabrics without a real photograph: the photographed fabric keeps its own photos.
  'antigua-two-seater': [originalPhoto('antigua-two-seater-1'), ['Nature Grey']],
  'antigua-open-frame': [originalPhoto('antigua-open-frame-1'), ['Lead Chine']],
  'berlin-sun-lounger': originalPhoto('berlin-sun-lounger-1'),
  'sicily-chaise': ['/product-images/catalogue-white/sicily-chaise-v2.webp', ['Savane Whisper', 'Lungo 002', 'Lead Chine']],
}).map(([id, value]) => {
  const [original, colours = studyFabrics, key = 'study-' + id] = [].concat(value)
  return [id, { key, original, colours }]
}))

// The settings of these products show the piece in one of its fabrics, not in the one of the maker's photograph.
export const settingFabrics = {
  'antalya-daybed': 'Lead Chine', oxford: 'Lead Chine', tahiti: 'Lead Chine', 'tahiti-2': 'Lead Chine', 'local-product-d4a5fba0f1ba': 'Lead Chine',
}

// Configurations approved for publication; no dimensions or specifications inferred from photographs.
// `setting` names a repaired copy of the photograph in its setting; false leaves that photograph out.
// `more` has the other studio pictures of the piece.
export const localColourPages = {
  'antigua-xl-lounge': { key: 'antigua-xl', name: 'Antigua Corner Sofa', category: 'lounge', setting: false },
  'oxford-2': { key: 'oxford', name: 'Oxford Lounge Set', ptName: 'Conjunto Oxford', category: 'lounge', setting: '01-v2' },
  'oxford-modular-sofa': { key: 'oxford-modular', name: 'Oxford Modular Sofa', category: 'lounge', setting: '01-v2' },
  oxford: { key: 'oxford-daybed', name: 'Oxford Daybed', ptName: 'Cama de exterior Oxford', category: 'sunlounger', setting: '01-v3', more: ['/product-images/studio/base-oxford-daybed-v3.webp'] },
  gibraltar: { key: 'gibraltar', name: 'Gibraltar Double Sun Lounger', category: 'sunlounger', setting: false, more: ['/src/colour-preview/images/gibraltar-original-v5.webp'] },
  'crete-lounger': { key: 'crete', name: 'Crete Daybed', category: 'sunlounger' },
}

export function getLocalColourProduct(id) {
  if (!Object.hasOwn(localColourPages, id)) return null
  const page = localColourPages[id]
  const target = colourTargets.find(item => item.key === page.key)
  const settingImage = page.setting === false ? undefined : `/product-images/catalog/${id}/${page.setting || '01'}.webp`
  return {
    id, name: page.name, ptName: page.ptName, category: page.category,
    collection: target.model, collectionSlug: target.model,
    collectionName: target.model[0].toUpperCase() + target.model.slice(1),
    categoryLabel: page.category === 'lounge' ? 'Lounge' : 'Sun loungers',
    img: target.original, images: [target.original, ...(page.more || []), settingImage].filter(Boolean), settingImage,
    curatedImages: true, fit: 'contain',
  }
}

/** The view of a photograph. A finish with a photograph of its own, such as the double Bali, names its view. */
export function getColourTarget(productId, part, imageIndex = 0, finish) {
  const key = part
    ? (productId === 'sicily-modular-set' ? { corner: 'sicily', centre: 'sicily-centre', ottoman: 'sicily-ottoman' }[part] : null)
    : finish?.view || productColourViews[productId]?.[imageIndex]
  return colourTargets.find(target => target.key === key) || null
}
