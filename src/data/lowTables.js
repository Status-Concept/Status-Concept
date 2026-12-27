import { finishName } from './finishNames'

// Coffee and side tables from the photograph archive of the showroom. Each finish has a photograph of its own, and
// nothing is said of a table that its photograph or the name of its archive folder does not show.
const photo = name => '/product-images/collection-originals/' + name + '.webp'

const lowTable = ({ id, name, ptName, collectionName, type, images, copy, finishes, ...rest }) => ({
  id, name, ptName, category: 'tables', categoryLabel: 'Coffee & side tables', productType: [type],
  ...(collectionName && { collectionName, collection: collectionName.toLowerCase().replaceAll(' ', '-') }),
  ...(finishes && { finishes }), images: images || finishes.flatMap(finish => finish.images), img: (images || finishes[0].images)[0],
  copy, standalone: true, curatedImages: true, originalPhotos: true, fit: 'contain', ...rest,
})

const LABELS = { frame: ['Frame', 'Estrutura'], top: ['Top', 'Tampo'], colour: ['Colour', 'Cor'] }

// One finish, with what it says under the title: "Frame · Charcoal / Top · Light Grey".
const finish = (parts, ...photos) => ({
  key: Object.values(parts).join('-').toLowerCase().replaceAll(' ', '-'), ...parts,
  captions: [false, true].map(pt => Object.entries(parts).map(([part, name]) => LABELS[part][pt ? 1 : 0] + ' · ' + finishName(name, pt)).join(' / ')),
  images: photos.map(photo),
})

export const lowTables = [
  lowTable({
    id: 'tokyo-coffee-table', name: 'Tokyo Coffee Table', ptName: 'Mesa de centro Tokyo', collectionName: 'Tokyo', type: 'coffee-table',
    sampleMaterial: 'base', finishFields: ['frame', 'top'], finishes: [
      finish({ frame: 'Charcoal', top: 'Light Grey' }, 'tokyo-coffee-table-1'),
      // Each finish has a photograph of its own, not always from the same side.
      finish({ frame: 'Matte Black', top: 'Matte Black' }, 'tokyo-coffee-table-black-black-v2'),
      finish({ frame: 'Matte Black', top: 'White' }, 'tokyo-coffee-table-black-white-v2'),
      finish({ frame: 'White', top: 'Light Grey' }, 'tokyo-coffee-table-white-light-grey-v2'),
      finish({ frame: 'White', top: 'White' }, 'tokyo-coffee-table-white-white-v2'),
    ],
    copy: [
      'Low rectangular coffee table with a slim top and four slanted legs. The light grey and the white tops have fine veins, and the black one is plain.',
      'Mesa de centro baixa e retangular, com um tampo fino e quatro pés inclinados. Os tampos cinzento-claro e branco têm veios finos e o preto é liso.',
    ],
  }),
  lowTable({
    id: 'bora-bora-coffee-table', name: 'Bora Bora Coffee Table', ptName: 'Mesa de centro Bora Bora', collectionName: 'Bora Bora', type: 'coffee-table',
    images: ['bora-bora-coffee-table-1', 'bora-bora-coffee-table-2'].map(photo),
    copy: [
      'Rectangular coffee table made of dark slats, which cross the top and go down both ends to the floor.',
      'Mesa de centro retangular de ripas escuras, que atravessam o tampo e descem até ao chão nas duas pontas.',
    ],
  }),
  lowTable({
    id: 'bari-firepit-coffee-table', name: 'Bari Firepit Coffee Table', ptName: 'Mesa de centro Bari com lareira', collectionName: 'Bari', type: 'coffee-table',
    images: ['bari-firepit-coffee-table-1', 'bari-firepit-coffee-table-2'].map(photo),
    copy: [
      'Low rectangular coffee table with a fire in the middle, behind clear panels. The top is white with grey veins.',
      'Mesa de centro baixa e retangular, com uma lareira ao meio, protegida por painéis transparentes. O tampo é branco com veios cinzentos.',
    ],
  }),
  lowTable({
    id: 'santorini-coffee-table', name: 'Santorini Coffee Table', ptName: 'Mesa de centro Santorini', collectionName: 'Santorini', type: 'coffee-table',
    images: [photo('santorini-coffee-table-1')],
    copy: [
      'White rectangular coffee table with a slatted top inside a wide border and four straight legs.',
      'Mesa de centro branca e retangular, com um tampo de ripas dentro de uma moldura larga e quatro pés direitos.',
    ],
  }),
  lowTable({
    id: 'tahiti-coffee-table', name: 'Tahiti Coffee Table', ptName: 'Mesa de centro Tahiti', collectionName: 'Tahiti', type: 'coffee-table',
    images: [photo('tahiti-coffee-table-1')],
    copy: [
      'Low rectangular coffee table with a slatted teak top on short dark legs.',
      'Mesa de centro baixa e retangular, com um tampo de ripas de teca sobre pés curtos e escuros.',
    ],
  }),
  lowTable({
    id: 'cuba-side-table', name: 'Cuba Side Table', ptName: 'Mesa de apoio Cuba', collectionName: 'Cuba', type: 'side-table',
    images: [photo('cuba-side-table-1')],
    copy: [
      'Square side table with a top of thick grey boards, their grain in view, on an open white frame.',
      'Mesa de apoio quadrada, com um tampo de tábuas grossas cinzentas, de veio à vista, sobre uma estrutura branca aberta.',
    ],
  }),
  lowTable({
    id: 'conrad-side-table', name: 'Conrad Side Table', ptName: 'Mesa de apoio Conrad', collectionName: 'Conrad', type: 'side-table', subcategories: ['aluminium'],
    sampleMaterial: 'base', finishFields: ['colour'], finishes: [
      finish({ colour: 'Charcoal' }, 'conrad-side-table-charcoal'),
      finish({ colour: 'Light Grey' }, 'conrad-side-table-light-grey'),
      finish({ colour: 'White' }, 'conrad-side-table-white'),
    ],
    copy: [
      'Low side table with slanted legs that meet over the edges of the top. The aluminium frame and the top have the same colour.',
      'Mesa de apoio baixa, com pés inclinados que se juntam por cima das bordas do tampo. A estrutura de alumínio e o tampo têm a mesma cor.',
    ],
  }),
  lowTable({
    id: 'u-shaped-side-table', name: 'U-Shaped Side Table', ptName: 'Mesa de apoio em U', type: 'side-table', subcategories: ['aluminium'],
    materialFamilies: ['aluminium', 'ceramic'], sampleMaterial: 'base', finishFields: ['frame', 'top'], finishes: [
      finish({ frame: 'Charcoal', top: 'Grey' }, 'u-shaped-side-table-charcoal'),
      finish({ frame: 'Matte Black', top: 'Grey' }, 'u-shaped-side-table-black'),
      finish({ frame: 'White', top: 'Light Grey' }, 'u-shaped-side-table-white'),
    ],
    copy: [
      'Side table open on one side, so that the top reaches over a seat. It has a slim aluminium frame and a ceramic top.',
      'Mesa de apoio aberta de um lado, para o tampo chegar por cima do assento. Tem uma estrutura fina de alumínio e um tampo cerâmico.',
    ],
  }),
]
