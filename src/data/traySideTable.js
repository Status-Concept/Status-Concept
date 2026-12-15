// Each pair comes from the matching Tray and Tray Aluminium archive folders.
// Keep the ceramic tops separate from these all-aluminium examples.
const photos = Array.from({ length: 6 }, (_, index) =>
  '/product-images/collection-originals/side-table-tray-' + (index + 1) + '.webp')

export const traySideTable = {
  id: 'side-table-tray', name: 'Tray Side Table', ptName: 'Mesa de apoio Tray',
  collection: 'tray', collectionName: 'Tray', standalone: true,
  category: 'tables', categoryLabel: 'Coffee & Side Tables',
  productType: ['side-table'], subcategories: ['aluminium'],
  photographedFrame: 'White',
  photosByFrame: {
    White: photos.slice(0, 2),
    Charcoal: photos.slice(2, 4),
    Permateak: photos.slice(4, 6),
  },
  copy: [
    'Two slim uprights support the rectangular top. Choose an aluminium finish to see the table from two angles.',
    'Dois apoios finos sustentam o tampo retangular. Escolha um acabamento de alumínio para ver a mesa de dois ângulos.',
  ],
  images: photos, img: photos[0], curatedImages: true, originalPhotos: true, fit: 'contain',
}
