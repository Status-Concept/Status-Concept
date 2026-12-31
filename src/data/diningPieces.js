import { bella } from './loungeSets'
import { tableChoice } from './tableFinishes'

// Tables and chairs that were only shown inside a set, as a part of its page. Their old addresses are in
// catalogueAliases.js. Nothing here is said of a piece that the text or the photograph of its set does not show.
const drawn = name => '/photography/dining/' + name + '.webp'
const photo = name => '/product-images/catalogue-photos/' + name + '.webp'

const dining = ({ id, name, ptName, collectionName, productType, images, copy, ...rest }) => ({
  id, name, ptName, collectionName, collection: collectionName?.toLowerCase(), category: 'dining', categoryLabel: 'Dining',
  productType, images, img: images[0], copy, curatedImages: true, originalPhotos: true, standalone: true, fit: 'contain', ...rest,
})

// The set is photographed in beige; the dark one is the colour preview of the whole set.
const bellaPiece = (drawing, beige, dark) => {
  const set = bella('local-product-951bb7c63b93', [drawn(drawing), photo('bella-dining-1')], 'beige')
  const finishes = set.finishes.map(finish => ({ ...finish, captions: finish.key.startsWith('beige') ? beige : dark.map((text, pt) => text + (pt ? ' · pré-visualização de cor' : ' · colour preview')) }))
  return { ...set, finishes, images: finishes.flatMap(({ images }) => images) }
}

export const diningPieces = [
  dining({
    id: 'bella-dining-table', name: 'Bella Dining Table', ptName: 'Mesa de jantar Bella', collectionName: 'Bella', productType: ['table'],
    ...bellaPiece('bella-table-v2', ['Beige ceramic top', 'Tampo cerâmico bege'], ['Dark ceramic top', 'Tampo cerâmico escuro']), materialFamilies: ['ceramic'],
    copy: [
      'Dining table with a ceramic top, in beige or dark. Each end stands on a closed frame in a warm tone.',
      'Mesa de jantar com tampo em cerâmica, em bege ou escuro. Cada ponta assenta numa moldura fechada, em tom quente.',
    ],
  }),
  dining({
    id: 'bella-dining-armchair', name: 'Bella Dining Armchair', ptName: 'Cadeira de jantar Bella com braços', collectionName: 'Bella', productType: ['chair', 'armchair'],
    ...bellaPiece('bella-chair-v2', ['Beige cushions', 'Almofadas bege'], ['Dark cushions', 'Almofadas escuras']), materialFamilies: ['upholstered'],
    copy: [
      'High-backed dining armchair with a frame in a warm tone. The cushions are beige or dark.',
      'Cadeira de jantar com braços, de encosto alto e estrutura em tom quente. As almofadas são bege ou escuras.',
    ],
  }),
  dining({
    id: 'laguna-dining-table', name: 'Laguna Dining Table', ptName: 'Mesa de jantar Laguna', collectionName: 'Laguna', productType: ['table'],
    images: [tableChoice('laguna-dining-table', new URLSearchParams()).image], materialFamilies: ['aluminium', 'ceramic'],
    copy: [
      'Round dining table on crossed legs, with room for six armchairs. Choose the aluminium finish and the ceramic top.',
      'Mesa de jantar redonda sobre pés cruzados, com lugar para seis cadeiras com braços. Escolha o acabamento do alumínio e o tampo em cerâmica.',
    ],
  }),
  dining({
    id: 'round-dining-table', name: 'Round Dining Table', ptName: 'Mesa de jantar redonda', productType: ['table'],
    // The table alone, drawn from the photograph with its chairs, which shows the pleated foot.
    images: [photo('round-dining-table-1-v2'), photo('lisbon-round-1')], materialFamilies: ['ceramic'],
    copy: [
      'Round dining table with a light grey ceramic top, on a single foot that widens towards the floor.',
      'Mesa de jantar redonda com tampo em cerâmica cinzento-clara, sobre um só pé que alarga até ao chão.',
    ],
  }),
  // Sold in one fabric only. Its own photograph is green: the second picture is that one with the cushions in Lead Chiné.
  dining({
    id: 'reno-bar-chair', name: 'Reno Bar Chair', ptName: 'Cadeira alta Reno', collectionName: 'Reno', productType: ['bar-stool'], materialFamilies: ['rope'],
    images: [photo('reno-bar-chair-lead-chine-v2'), photo('reno-bar-chair-lead-chine'), '/product-images/studio/study-local-product-c014dbcbcb5b-lead-chine-v5.webp'],
    photographedFabric: 'Lead Chine', studyFabric: true, fixedFinishes: true,
    copy: [
      'Woven bar chair that goes with the Reno bar table. It comes in one fabric.',
      'Cadeira alta entrançada, a condizer com a mesa alta Reno. Existe num só tecido.',
    ],
  }),
  // The chair of the Bora Bora Slim bar table, photographed on its own in a striped fabric on a black frame.
  dining({
    id: 'bora-bora-bar-chair', name: 'Bora Bora Bar Chair', ptName: 'Cadeira alta Bora Bora', collectionName: 'Bora Bora', productType: ['bar-stool'], materialFamilies: ['upholstered'],
    images: [photo('bora-bora-bar-chair-1'), photo('bora-bora-bar-chair-2')],
    copy: [
      'Bar chair with an upholstered seat and back in one piece, on four tapered legs with a metal footrest. It goes with the Bora Bora Slim bar table.',
      'Cadeira alta com assento e encosto estofados numa só peça, sobre quatro pernas afuniladas e com apoio de pés em metal. A condizer com a mesa alta Bora Bora Slim.',
    ],
  }),
]
