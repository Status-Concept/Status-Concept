// Curated from the product references supplied for the Bali image revision.
// Keep generated source catalogues intact and retain the canonical product IDs.
export const retiredBaliProductIds = new Set([
  'local-product-curated-bali-lounge-footstool-lead-chine',
  'local-product-curated-bali-modular-sofa-taupe',
  'local-product-19246e8d35ed',
  'local-product-curated-bali-sofa-set-lead-chine',
])

const imageRoot = '/product-images/bali-reference-v2'
export const baliCollectionHero = `${imageRoot}/collection-hero-coastal-v3.webp`
// The single and the double are one product: the choice changes the photograph and, with it, the fabrics
// and frames it can be seen in. `view` names those (src/colour-preview/targets.js) and `scene` its terrace.
const sizes = {
  finishFields: ['size'],
  finishes: [
    { key: 'single', size: 'Single', captions: ['Single sun lounger', 'Espreguiçadeira individual'], images: [`${imageRoot}/single-v3-studio.webp`] },
    { key: 'double', size: 'Double', captions: ['Double sun lounger', 'Espreguiçadeira dupla'], images: [`${imageRoot}/double-v2-studio.webp`],
      view: 'bali-double', scene: 'bali-double-sun-lounger',
      // Not known: the sheet of the showroom asks for them under this id.
      dims: [], measuredAs: 'bali-double-sun-lounger' },
  ],
  copy: [
    'Sun lounger with a thick cushion and a reclining back. Choose the single or the double, which has one wide cushion.',
    'Espreguiçadeira com almofada grossa e encosto reclinável. Escolha a individual ou a dupla, que tem uma só almofada larga.',
  ],
}

export const baliProducts = [
  { id: 'bali-lounge-2', name: 'Bali Lounge Armchair & Footstool', category: 'lounge', categoryLabel: 'Lounge', imageKey: 'armchair', productType: ['armchair', 'footstool'], settingImage: '/product-images/catalog/bali-lounge-2/01.webp' },
  { id: 'bali', name: 'Bali Sun Lounger', category: 'sunlounger', categoryLabel: 'Sun loungers', imageKey: 'single', photograph: `${imageRoot}/single-v3-studio.webp`, productType: ['sun-lounger'], settingImage: '/product-images/catalog/bali/01.webp', ...sizes },
].map(({ imageKey, photograph = `${imageRoot}/${imageKey}-v2-studio.webp`, ...product }) => ({
  ...product,
  collection: 'bali',
  collectionName: 'Bali',
  img: photograph,
  heroImage: `${imageRoot}/${imageKey}-minimal.webp`,
  images: [photograph],
  hoverOnly: true,
  fit: 'contain',
  curatedImages: true,
}))

export const baliProductById = new Map(baliProducts.map((product) => [product.id, product]))
