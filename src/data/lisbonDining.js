import { finishName } from './finishNames'

// Only combinations documented in the STATVS Lisbon archive. The first
// photograph in each group shows the entire chair, followed by alternate views.
// A count stops before a view that shows another chair or cuts off the legs.
// The last item is the photograph that opens the page: every chair is seen from the same side and at the same angle.
// It is a number, or the end of the name of a file: '1-v2' is photograph 1 turned to that side.
const finishes = [
  ['White', 'Brown', 'Taupe', 3],
  ['White', 'Brown', 'White', 2, 'front-v2'],
  ['White', 'Grey', 'Grey', 3],
  ['White', 'Grey', 'White', 1],
  ['White', 'White', 'Grey', 3, '1-v2'],
  ['White', 'White', 'Taupe', 2, '1-v2'],
  ['White', 'White', 'White', 2, '1-v2'],
  ['Charcoal', 'Brown', 'Taupe', 1, '1-v2'],
  ['Charcoal', 'Grey', 'Grey', 2, 2],
  ['Charcoal', 'Grey', 'White', 3],
  ['Charcoal', 'White', 'Grey', 2, 2],
  ['Charcoal', 'White', 'White', 2, 2],
  ['Permateak', 'Brown', 'Taupe', 2, 2],
  ['Permateak', 'Brown', 'White', 2],
  ['Permateak', 'White', 'Taupe', 3, 2],
  ['Permateak', 'White', 'White', 3],
  ['Old Grey', 'Grey', 'Grey', 2, 2],
  ['Old Grey', 'Grey', 'White', 2],
  ['Old Grey', 'White', 'Grey', 2],
  ['Old Grey', 'White', 'White', 2],
].map(([frame, rope, cushion, count, opening = 1]) => {
  const key = [frame, rope, cushion].join('-').toLowerCase().replaceAll(' ', '-')
  const photos = Array.from({ length: count }, (_, index) => index + 1).filter(number => number !== opening && opening !== number + '-v2')
  return {
    key, frame, rope, cushion,
    captions: [
      'Frame · ' + frame + ' / Rope · ' + rope + ' / Cushion · ' + cushion,
      'Estrutura · ' + finishName(frame, true) + ' / Corda · ' + finishName(rope, true) + ' / Almofada · ' + finishName(cushion, true),
    ],
    images: [opening, ...photos].map(name => '/product-images/lisbon-chair/' + key + '-' + name + '.webp'),
  }
})

export const lisbonDining = {
  id: 'lisbon-dining-armchair', name: 'Lisbon Dining Armchair', ptName: 'Cadeira de jantar Lisbon com braços',
  collection: 'lisbon', collectionName: 'Lisbon', category: 'dining', categoryLabel: 'Dining',
  productType: ['chair','armchair'], subcategories: ['rope'], finishes, sampleMaterial: 'rope',
  copy: [
    'Rope wraps around the curved back. Choose a frame, then a rope and cushion to see a photographed combination.',
    'A corda acompanha a curva do encosto. Escolha a estrutura, a corda e a almofada para ver uma combinação fotografada.',
  ],
  images: finishes.flatMap(f => f.images), img: finishes[0].images[0],
  curatedImages: true, originalPhotos: true, fit: 'contain',
}

// Detail angles, matched to rope names in the Lisbon catalogue only.
export const lisbonRopes = [['white-brown-taupe',2],['white-grey-grey',1],['white-white-grey',1]].map(([key,index]) => {
  const finish = finishes.find(f => f.key === key)
  return { key, name:finish.rope, image:finish.images[index] }
})
