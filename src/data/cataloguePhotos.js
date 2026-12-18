import { loungeSets } from './loungeSets'

// Full-size WebPs preserve the pixels in the original STATVS catalogue files.
// Related views share one product. Only photographed combinations are selectable.
const photos = (slug, count = 1) => Array.from({ length: count }, (_, i) =>
  '/product-images/catalogue-photos/' + slug + '-' + (i + 1) + '.webp')

const oporto = [
  { key: 'white', frame: 'White', armrests: 'White', images: photos('oporto-white', 3),
    captions: ['White frame and armrests', 'Estrutura e braços brancos'] },
  { key: 'permateak', frame: 'White', armrests: 'Permateak', images: photos('oporto-permateak', 4),
    captions: ['White frame with Permateak armrests', 'Estrutura branca com braços em Permateak'] },
  { key: 'charcoal', frame: 'Charcoal', armrests: 'Charcoal', images: photos('oporto-charcoal', 4),
    captions: ['Charcoal frame and armrests', 'Estrutura e braços em antracite'] },
]

const bali = [
  { key: 'left', end: 'Left', images: photos('bali-left'), captions: ['Left end', 'Módulo esquerdo'] },
  { key: 'right', end: 'Right', images: photos('bali-right'), captions: ['Right end', 'Módulo direito'] },
]

const records = [
  ...loungeSets,
  ['local-product-3bc4a92b4f03', 'Reno Bar Table', 'Mesa alta Reno', photos('reno-bar-table', 2),
    'A slim rectangular top rests on two uprights joined by a flat base.',
    'Duas colunas unidas por uma base plana sustentam o tampo retangular fino.'],
  ['local-product-951bb7c63b93', 'Bella Dining Table & Armchairs', 'Mesa de jantar e cadeiras com braços Bella', photos('bella-dining'),
    'A beige ceramic top and warm-toned frames complement the high backs of the dining chairs.',
    'O tampo em cerâmica bege combina com os tons quentes das estruturas das cadeiras de encosto alto.'],
  ['local-product-curated-celia-dining-armchair-artie-ivory-white-dune', 'Celia Dining Armchair', 'Cadeira de jantar Celia', photos('celia-dining', 3),
    'A curved woven back wraps around the ivory seat and meets the white arms.',
    'O encosto curvo entrançado envolve o assento marfim e une-se aos braços brancos.'],
  ['local-product-7bd1a805d19d', 'Laguna Dining Table & Reno Armchairs', 'Mesa de jantar Laguna e cadeiras Reno', photos('laguna-reno'),
    'Six charcoal Reno armchairs surround the round Laguna table.',
    'Seis cadeiras Reno em antracite rodeiam a mesa redonda Laguna.'],
  ['local-product-2c87b088d9e8', 'Lisbon Dining Table', 'Mesa de jantar Lisbon', photos('lisbon-table'),
    'Choose the aluminium finish and ceramic top for the Lisbon table. The original shows Permateak with white ceramic.',
    'Escolha o acabamento do alumínio e o tampo da mesa Lisbon. A fotografia original mostra Permateak com cerâmica branca.'],
  ['local-product-6dd2e58eb56e', 'Oporto Bar Armchair', 'Cadeira alta Oporto', oporto.flatMap(item => item.images),
    'Light grey Textylene stretches across the seat and back. Choose a frame and armrests to see the matching photographs.',
    'O assento e o encosto são em Textylene cinzento-claro. Escolha a estrutura e os braços para ver as fotografias correspondentes.',
    { finishes: oporto, finishFields: ['frame', 'armrests'], sampleMaterial: 'base', materialFamilies: ['aluminium'] }],
  ['local-product-c014dbcbcb5b', 'Reno Bar Table & Chairs', 'Mesa alta e cadeiras Reno', photos('reno-bar-set', 3),
    'Four woven bar chairs flank the charcoal table. The close-up shows the fine veins in the dark top.',
    'Quatro cadeiras altas entrançadas acompanham a mesa em antracite. O pormenor mostra os veios finos do tampo escuro.'],
  ['local-product-26644af809e8', 'Round Dining Table & Lisbon Armchairs', 'Mesa redonda e cadeiras Lisbon', photos('lisbon-round'),
    'Lisbon armchairs in Old Grey surround a round, light grey ceramic top.',
    'Cadeiras Lisbon em Old Grey em redor de um tampo redondo em cerâmica cinzento-clara.'],
  ['local-product-e1b6a6b0bc6b', 'Bali Sofa End Module · Taupe', 'Módulo terminal Bali · Taupe', bali.flatMap(item => item.images),
    'Choose the left or right end to see where the upholstered arm sits.',
    'Escolha o módulo esquerdo ou direito para ver a posição do braço estofado.',
    { finishes: bali, finishFields: ['end'], sampleMaterial: 'fabric', productType: ['sofa', 'modular'] }],
  ['local-product-curated-celia-living-armchair-artie-ivory-white-dune', 'Celia Living Armchair', 'Poltrona Celia', photos('celia-living', 3),
    'A deep ivory seat and separate back cushion sit inside the curved woven shell.',
    'Um assento fundo em marfim e uma almofada de encosto independente encaixam na estrutura curva entrançada.'],
  ['local-product-79d24eb70f26', 'Luanda Aluminium Armchair', 'Poltrona Luanda em alumínio', photos('luanda-chair'),
    'A navy cushion rests in an open aluminium frame with slim, straight arms.',
    'Uma almofada azul-marinho assenta numa estrutura aberta de alumínio com braços finos e retos.',
    { sampleOnly: true }],
  ['local-product-0b480251a4ef', 'Luanda Corner Sofa · Nature Grey', 'Sofá de canto Luanda · Nature Grey', photos('luanda-corner', 3),
    'Low arms and separate back cushions follow the L-shaped seating on a white aluminium frame. The photographs show both orientations.',
    'Braços baixos e almofadas de encosto independentes acompanham o sofá em L com estrutura de alumínio branco. As fotografias mostram as duas orientações.',
    { photographedFabric: 'Nature Grey', materialFamilies: ['aluminium'] }],
  ['local-product-d4a5fba0f1ba', 'Miami Lounge Set', 'Conjunto Miami', photos('miami'),
    'A sofa and two matching woven armchairs are shown with two low round tables.',
    'Um sofá e duas poltronas entrançadas a condizer, com duas mesas baixas redondas.',
    { productType: ['sofa', 'armchair'] }],
]

export const cataloguePhotos = new Map(records.map(([id, name, ptName, images, en, pt, extra]) =>
  [id, { name, ptName, images, img: images[0], copy: [en, pt], description: en,
    curatedImages: true, originalPhotos: true, publishedCorrection: false, fit: 'contain', ...extra }]))

export const distinctNames = new Map([
  ['local-product-4a1b5ebc7ca3', { name: 'Oporto Bar Table & Chairs · Charcoal', ptName: 'Mesa alta e cadeiras Oporto · Antracite' }],
  ['local-product-694810e0af53', { name: 'Oporto Bar Table & Chairs · White', ptName: 'Mesa alta e cadeiras Oporto · Branco' }],
  ['local-product-68a53f512473', { name: 'Oporto Dining Armchair · Charcoal', ptName: 'Cadeira Oporto com braços · Antracite' }],
  ['local-product-0de81c3d00cb', { name: 'Upholstered Dining Chair · Taupe', ptName: 'Cadeira de jantar estofada · Taupe' }],
])
