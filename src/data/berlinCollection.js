export const retiredBerlinProductIds = new Set([
  'local-product-96d0949d7c3e',
  'local-product-96f4b2caff9b',
  'local-product-curated-berlin-modular-sofa-lead-chine-white-aluminium',
  'local-product-f92f7fef8d9a',
])

const root = '/product-images/berlin-catalogue'
export const berlinProducts = [
  {
    id: 'berlin-modular-sofa', name: 'Berlin Modular Sofa', key: 'modular',
    productType: ['modular', 'corner'],
    gallery: ['modular', 'modular-u', 'modular-front'],
    originalPhotos: true,
    captions: [['Corner sofa with two armchairs', 'Sofá de canto com duas poltronas'], ...Array(2).fill(['U-shaped sofa', 'Sofá em U'])],
    photoFabrics: ['Nature Grey', 'Lead Chine', 'Lead Chine'],
    settingImage: '/product-images/catalog/berlin-modular-sofa/01.webp',
    settingCaption: ['Corner sofa with one armchair and two coffee tables', 'Sofá de canto com uma poltrona e duas mesas de centro'],
  },
  {
    id: 'berlin', name: 'Berlin Lounge Set · Lead Chiné', ptName: 'Conjunto Berlin · Lead Chiné', key: 'berlin',
    productType: ['sofa', 'armchair'],
    gallery: ['berlin', 'three-seat', 'armchair-v2'],
    originalPhotos: true,
    captions: [['Three-seater, two armchairs and coffee table', 'Sofá de três lugares, duas poltronas e mesa de centro'], ['Three-seater', 'Sofá de três lugares'], ['Armchair', 'Poltrona']],
    photoFabrics: ['Lead Chine', 'Lead Chine', 'Lead Chine'],
  },
].map(({ key, gallery, ...product }) => ({
  ...product,
  collection: 'berlin', collectionName: 'Berlin',
  category: 'lounge', categoryLabel: 'Lounge',
  img: `${root}/${key}-studio.webp`,
  images: gallery.map((image) => `${root}/${image}-studio.webp`),
  heroImage: `${root}/${key}-styled.webp`,
  curatedImages: true, hoverOnly: true, fit: 'contain',
  subcategories: ['upholstered'],
}))

export const berlinProductById = new Map(berlinProducts.map((p) => [p.id, p]))
