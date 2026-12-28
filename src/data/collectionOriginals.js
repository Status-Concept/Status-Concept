import { diningPieces } from './diningPieces'
import { lisbonDining } from './lisbonDining'
import { lowTables } from './lowTables'
import { traySideTable } from './traySideTable'

// The photo counts and finish names come from STATVS-Furniture-Assets/inventory.csv.
// Angles within each gallery show the same piece. No inferred stock, pricing or dimensions.
const records = [
  ["antigua-sofa-pair","Antigua Sofa Set","Conjunto de sofás Antigua","sofa","Lead Chine",5,"A three-seater and a two-seater on white frames, with the same cushions.","Um sofá de três lugares e outro de dois, com estruturas brancas e as mesmas almofadas."],
  ["berlin-nature-grey-set","Berlin Lounge Set · Nature Grey","Conjunto Berlin · Nature Grey","sofa","Nature Grey",3,"A three-seater and two armchairs on dark legs, together with two low tables with black frames.","Um sofá de três lugares e duas poltronas com pés escuros, acompanhados por duas mesas baixas com estrutura preta."],
  ["antigua-three-seater","Antigua Three-Seater Sofa","Sofá de três lugares Antigua","sofa","Lead Chine",3,"Three separate seat cushions sit between the low upholstered arms. Photographed with a dark frame in Lead Chiné and with a white frame in Nature Grey.","Três assentos independentes entre braços baixos estofados. Fotografado com estrutura escura em Lead Chiné e com estrutura branca em Nature Grey."],
  ["antigua-two-seater","Antigua Two-Seater Sofa","Sofá de dois lugares Antigua","sofa","Lead Chine",2,"Two-seat sofa with two separate seat cushions between low upholstered arms.","Sofá de dois lugares, com dois assentos independentes entre braços baixos estofados."],
  ["antigua-open-frame","Antigua Open-Frame Corner Sofa","Sofá de canto Antigua de estrutura aberta","modular","Nature Grey",1,"Corner sofa with open white side rails framing the seats and quilted back cushions.","Sofá de canto, com laterais brancas abertas a emoldurar os assentos e almofadas de encosto acolchoadas."],
  ["antigua-canvas","Antigua Modular Sofa · Canvas","Sofá modular Antigua · Canvas","modular","",1,"Modular sofa in a U shape: the two ends face each other around an open centre.","Sofá modular em U: as duas extremidades ficam frente a frente, com o centro aberto."],
  ["berlin-three-seater","Berlin Three-Seater Sofa","Sofá de três lugares Berlin","sofa","Lead Chine",3,"Three-seat sofa with three separate back cushions between the padded inner arms.","Sofá de três lugares, com três almofadas de encosto entre os apoios de braço interiores acolchoados."],
  ["berlin-armchair","Berlin Armchair · White Frame","Poltrona Berlin · Estrutura branca","armchair","Lead Chine",3,"A padded inner arm sits inside each slim outer panel, above the white frame.","Um apoio acolchoado no interior de cada painel lateral fino, sobre uma estrutura branca."],
  ["berlin-coffee-table","Berlin Coffee Table","Mesa de centro Berlin","coffee-table","",3,"A dark rectangular top with two white supports. The table of the Berlin lounge set has another finish.","Tampo retangular escuro sobre dois apoios brancos. A mesa do conjunto Berlin tem outro acabamento."],
  ["berlin-side-table","Berlin Side Table","Mesa de apoio Berlin","side-table","",3,"A square top of weathered wood-look boards, set on four straight white legs.","Tampo quadrado de tábuas com aspeto de madeira envelhecida, sobre quatro pés retos brancos."],
  ["berlin-sun-lounger","Berlin Sun Lounger","Espreguiçadeira Berlin","sun-lounger","",3,"A slim white frame supports a dark seat and a raised back.","Uma estrutura branca fina suporta o assento escuro e o encosto elevado."],
  ["sicily-chaise","Sicily Modular Sofa with Ottoman","Sofá modular Sicily com pufe","modular","",1,"A chaise at one end and a separate ottoman give the seating two places to stretch out.","Uma chaise longue numa extremidade e um pufe independente criam dois lugares para estender as pernas."]
]

// Photographs that take the place of the numbered original.
const replacedViews = {
  'berlin-three-seater': { 1: '/product-images/berlin-catalogue/three-seat-studio.webp' },
  'berlin-armchair': { 1: '/product-images/berlin-catalogue/armchair-v2-studio.webp' },
  'sicily-chaise': { 1: '/product-images/catalogue-white/sicily-chaise-v2.webp' },
  // The armchairs stand on separate legs, as in the first photograph, without a rail between them.
  'berlin-nature-grey-set': { 2: '/product-images/collection-originals/berlin-nature-grey-set-2-v2.webp' },
}

// Views that repeat the first photograph, or show the piece with other legs or cushions than it has.
const leftOut = {
  'berlin-coffee-table': [3], 'berlin-side-table': [3], 'berlin-sun-lounger': [3],
  'berlin-nature-grey-set': [3], 'antigua-two-seater': [2],
  'antigua-sofa-pair': [2, 3], 'berlin-three-seater': [3], 'berlin-armchair': [3],
}

// The same sofa on its white frame, photographed in the other fabric.
const otherFabric = {
  'antigua-three-seater': [1, 2, 3].map(n => `/product-images/collection-originals/antigua-white-frame-sofa-${n}.webp`),
}
// Pieces photographed in both fabrics: how many of the photographs come before the ones in Nature Grey.
const natureGreyFrom = { 'antigua-sofa-pair': 1, 'antigua-three-seater': 3 }

const studioPieces = records.map(([id, name, ptName, type, fabric, count, en, pt]) => {
  const collection = id.split('-')[0]
  const collectionName = collection[0].toUpperCase() + collection.slice(1)
  const category = type.endsWith('-table') ? 'tables' : type === 'sun-lounger' ? 'sunlounger' : 'lounge'
  const images = Array.from({ length: count }, (_, index) =>
    replacedViews[id]?.[index + 1] || '/product-images/collection-originals/' + id + '-' + (index + 1) + '.webp')
    .filter((_, index) => !leftOut[id]?.includes(index + 1))
    .concat(otherFabric[id] || [])
  const inNatureGrey = natureGreyFrom[id]
  const photosByFabric = inNatureGrey && { 'Lead Chine': images.slice(0, inNatureGrey), 'Nature Grey': images.slice(inNatureGrey) }
  return {
    id, name, ptName, collection, collectionName, category,
    categoryLabel: { lounge: 'Lounge', tables: 'Coffee & side tables', sunlounger: 'Sun loungers' }[category],
    productType: [type], subcategories: category === 'lounge' ? ['upholstered'] : [],
    photographedFabric: fabric, photosByFabric,
    // These fabric sets show different camera angles and ottoman positions.
    keepViewOnFabricChange: id === 'antigua-sofa-pair',
    copy: [en, pt], images, img: images[0],
    curatedImages: true, originalPhotos: true, fit: 'contain',
  }
})

export const collectionOriginals = [...studioPieces, traySideTable, lisbonDining, ...diningPieces, ...lowTables]
export const originalById = new Map(collectionOriginals.map(item => [item.id, item]))
