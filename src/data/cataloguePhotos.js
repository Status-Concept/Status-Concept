import { bella, loungeSets } from './loungeSets'

// Full-size WebPs preserve the pixels in the original STATVS catalogue files.
// Related views share one product. Only photographed combinations are selectable.
const photos = (slug, count = 1) => Array.from({ length: count }, (_, i) =>
  '/product-images/catalogue-photos/' + slug + '-' + (i + 1) + '.webp')

const bali = [
  { key: 'left', end: 'Left', images: photos('bali-left'), captions: ['Left end', 'Módulo esquerdo'] },
  { key: 'right', end: 'Right', images: photos('bali-right'), captions: ['Right end', 'Módulo direito'] },
]

// Only the surface: the whole photograph cut the table off at the edge.
const renoTop = '/product-images/catalogue-photos/reno-bar-set-3-v2.webp'
// The four chairs around it in Lead Chiné, the only fabric they are sold in: seen from the front, the side and the back.
const renoSet = '/product-images/catalogue-photos/reno-bar-set-4-v2.webp'
const bellaDining = bella('local-product-951bb7c63b93', photos('bella-dining'), 'beige')

const records = [
  ...loungeSets,
  // It opens with its chairs, as in the lists. The close-up of the top comes from the bar set.
  ['local-product-3bc4a92b4f03', 'Reno Bar Table', 'Mesa alta Reno',
    [renoSet, photos('reno-bar-table', 2)[0], renoTop],
    'A slim dark top with fine white and copper veins rests on two uprights joined by a flat base.',
    'Duas colunas unidas por uma base plana sustentam um tampo escuro e fino, com veios brancos e acobreados.'],
  ['local-product-951bb7c63b93', 'Bella Dining Table & Armchairs', 'Mesa de jantar e cadeiras com braços Bella', bellaDining.finishes.flatMap(f => f.images),
    'Warm-toned frames complement the high backs of the dining chairs. Choose beige or dark: the cushions and the ceramic top always match.',
    'Os tons quentes das estruturas acompanham as cadeiras de encosto alto. Escolha bege ou escuro: as almofadas e o tampo em cerâmica são sempre da mesma cor.',
    bellaDining],
  ['local-product-curated-celia-dining-armchair-artie-ivory-white-dune', 'Celia Dining Armchair', 'Cadeira de jantar Celia com braços', photos('celia-dining', 3),
    'A curved woven back wraps around the seat and meets the white arms. The photograph shows an ivory cushion.',
    'O encosto curvo entrançado envolve o assento e une-se aos braços brancos. Na fotografia, a almofada é marfim.'],
  ['local-product-7bd1a805d19d', 'Laguna Dining Table & Reno Chairs', 'Mesa de jantar Laguna e cadeiras Reno', photos('laguna-reno'),
    'Six charcoal Reno chairs surround the round Laguna table.',
    'Seis cadeiras Reno em antracite rodeiam a mesa redonda Laguna.'],
  ['local-product-2c87b088d9e8', 'Lisbon Dining Table', 'Mesa de jantar Lisbon', photos('lisbon-table'),
    'Choose the aluminium finish and ceramic top for the Lisbon table, in 166, 226 or 284 cm.',
    'Escolha o acabamento do alumínio e o tampo da mesa Lisbon, com 166, 226 ou 284 cm.'],
  ['local-product-c014dbcbcb5b', 'Reno Bar Table & Chairs', 'Mesa alta e cadeiras Reno', [renoSet, renoTop],
    'Bar table in charcoal with four woven bar chairs. The dark top has fine veins.',
    'Mesa alta em antracite com quatro cadeiras altas entrançadas. O tampo escuro tem veios finos.',
    { photographedFabric: 'Lead Chine', studyFabric: true, fixedFinishes: true }],
  ['local-product-26644af809e8', 'Round Dining Table & Lisbon Armchairs', 'Mesa de jantar redonda e cadeiras com braços Lisbon', photos('lisbon-round'),
    'Lisbon armchairs in Old Grey surround a round, light grey ceramic top.',
    'Cadeiras Lisbon em Old Grey em redor de um tampo redondo em cerâmica cinzento-clara.'],
  ['local-product-e1b6a6b0bc6b', 'Bali Sofa End Module · Taupe', 'Módulo terminal Bali · Taupe', bali.flatMap(item => item.images),
    'Choose the left or right end to see where the upholstered arm sits.',
    'Escolha o módulo esquerdo ou direito para ver a posição do braço estofado.',
    { finishes: bali, finishFields: ['end'], sampleMaterial: 'fabric', productType: ['sofa', 'modular'] }],
  ['local-product-curated-celia-living-armchair-artie-ivory-white-dune', 'Celia Living Armchair', 'Poltrona Celia', photos('celia-living', 3),
    'A deep seat and a separate back cushion sit inside the curved woven shell. The photograph shows them in ivory.',
    'Um assento fundo e uma almofada de encosto independente encaixam na estrutura curva entrançada. Na fotografia, são em marfim.'],
  ['local-product-79d24eb70f26', 'Luanda Aluminium Armchair', 'Poltrona Luanda em alumínio', photos('luanda-chair'),
    'One loose cushion rests in an open aluminium frame with slim, straight arms. The photograph shows it in navy.',
    'Uma almofada solta assenta numa estrutura aberta de alumínio com braços finos e retos. Na fotografia, é azul-marinho.'],
  // Two long seats that meet in the corner. The first file has a separate seat between them, which the sofa does not have.
  ['local-product-0b480251a4ef', 'Luanda Corner Sofa · Nature Grey', 'Sofá de canto Luanda · Nature Grey', photos('luanda-corner', 3).slice(1).reverse(),
    'Two long seats meet in the corner on a white aluminium frame, with low arms and separate back cushions.',
    'Dois assentos compridos encontram-se no canto, sobre uma estrutura de alumínio branco, com braços baixos e almofadas de encosto independentes.',
    { photographedFabric: 'Nature Grey', materialFamilies: ['aluminium'] }],
  // The cushions and the table tops of the maker's photograph are in our own fabrics and ceramics (scripts/miami-set.py).
  ['local-product-d4a5fba0f1ba', 'Miami Lounge Set', 'Conjunto Miami', ['/product-images/studio/miami-lead-chine-v5.webp'],
    'A sofa and two matching woven armchairs, with two low round tables that have ceramic tops in Armani Grey and Snow Mountain.',
    'Um sofá e duas poltronas entrançadas a condizer, com duas mesas baixas redondas de tampo em cerâmica Armani Grey e Snow Mountain.',
    { photographedFabric: 'Lead Chine', productType: ['sofa', 'armchair'] }],
]

export const cataloguePhotos = new Map(records.map(([id, name, ptName, images, en, pt, extra]) =>
  [id, { name, ptName, images, img: images[0], copy: [en, pt], description: en,
    curatedImages: true, originalPhotos: true, publishedCorrection: false, fit: 'contain', ...extra }]))

export const distinctNames = new Map([
  ['local-product-4a1b5ebc7ca3', { name: 'Oporto Bar Table & Chairs · Charcoal', ptName: 'Mesa alta e cadeiras Oporto · Antracite' }],
  ['local-product-694810e0af53', { name: 'Oporto Bar Table & Chairs · White', ptName: 'Mesa alta e cadeiras Oporto · Branco' }],
  ['local-product-68a53f512473', { name: 'Oporto Dining Armchair · Charcoal', ptName: 'Cadeira Oporto com braços · Antracite' }],
])
