import { lisbonDining } from './lisbonDining'
import { traySideTable } from './traySideTable'

// The photo counts and finish names come from STATVS-Furniture-Assets/inventory.csv.
// Angles within each gallery show the same piece. No inferred stock, pricing or dimensions.
const records = [
  ["antigua-sofa-pair","Antigua Sofa Pair","Antigua · Par de sofás","sofa","Lead Chine",5,"A three-seater and a two-seater on white frames. Select a fabric to see the original photographs for that finish.","Um sofá de três lugares e outro de dois, com estruturas brancas. Escolha um tecido para ver as fotografias originais desse acabamento."],
  ["berlin-nature-grey-set","Berlin Lounge Set · Nature Grey","Conjunto Berlin · Nature Grey","sofa","Nature Grey",3,"A three-seater and two armchairs on dark legs, shown with two low tables with black frames.","Um sofá de três lugares e duas poltronas com pés escuros, acompanhados por duas mesas baixas com estrutura preta."],
  ["antigua-two-seater","Antigua Two-Seater","Antigua · Dois lugares","sofa","Lead Chine",2,"Two separate seat cushions sit between the low upholstered arms.","Dois assentos independentes entre braços baixos estofados."],
  ["antigua-three-seater","Antigua Three-Seater","Antigua · Três lugares","sofa","Lead Chine",3,"Three individual seat cushions sit above a dark frame in Lead Chiné or a white frame in Nature Grey.","Três assentos independentes sobre estrutura escura com tecido Lead Chiné ou branca com tecido Nature Grey."],
  ["antigua-open-frame","Antigua Open-Frame Corner Sofa","Antigua · Sofá de canto com estrutura aberta","modular","Nature Grey",1,"Open white side rails frame the corner seating.","As laterais brancas abertas emolduram os assentos de canto."],
  ["antigua-canvas","Antigua Modular Sofa · Canvas","Antigua · Sofá modular em Canvas","modular","",1,"Two facing ends form a U around an open centre.","As extremidades frente a frente formam um U com o centro aberto."],
  ["antigua-lisbon","Antigua Sofa with Lisbon Tables","Sofá Antigua com mesas Lisbon","sofa","",1,"A three-seat sofa shown with two low, square Lisbon tables.","Sofá de três lugares com duas mesas baixas quadradas Lisbon."],
  ["berlin-three-seater","Berlin Three-Seater","Berlin · Três lugares","sofa","Lead Chine",3,"Three separate back cushions sit between the padded inner arms.","Três almofadas de encosto entre os apoios de braço interiores acolchoados."],
  ["berlin-armchair","Berlin Armchair · White Frame","Poltrona Berlin · Estrutura branca","armchair","Lead Chine",3,"A padded inner arm sits inside each slim outer panel, above the white frame.","Um apoio acolchoado no interior de cada painel lateral fino, sobre uma estrutura branca."],
  ["berlin-coffee-table","Berlin Coffee Table","Mesa de centro Berlin","coffee-table","",3,"A dark rectangular top with two white supports. This standalone finish differs from the table in the Berlin lounge set.","Tampo retangular escuro sobre dois apoios brancos. O acabamento desta mesa difere do modelo do conjunto Berlin."],
  ["berlin-side-table","Berlin Side Table","Mesa de apoio Berlin","side-table","",3,"A square top with pale veining, set on four straight white legs.","Tampo quadrado com veios claros sobre quatro pés retos brancos."],
  ["berlin-sun-lounger","Berlin Sun Lounger","Espreguiçadeira Berlin","sun-lounger","",3,"A slim white frame supports a dark seat and a raised back.","Uma estrutura branca fina suporta o assento escuro e o encosto elevado."],
  ["sicily-chaise","Sicily Modular Sofa with Ottoman","Sofá modular Sicily com pufe","modular","",1,"A chaise at one end and a separate ottoman give the seating two places to stretch out.","Uma chaise longue numa extremidade e um pufe independente criam dois lugares para estender as pernas."]
]

const firstViews = {
  'berlin-three-seater': '/product-images/berlin-catalogue/three-seat-studio.webp',
  'berlin-armchair': '/product-images/berlin-catalogue/armchair-studio.webp',
}

const studioPieces = records.map(([id, name, ptName, type, fabric, count, en, pt]) => {
  const collection = id.split('-')[0]
  const collectionName = collection[0].toUpperCase() + collection.slice(1)
  const category = type.endsWith('-table') ? 'tables' : type === 'sun-lounger' ? 'sunlounger' : 'lounge'
  const images = Array.from({ length: count }, (_, index) =>
    (index === 0 && firstViews[id]) || '/product-images/collection-originals/' + id + '-' + (index + 1) + '.webp')
  if (id === 'antigua-three-seater') {
    for (const n of [1, 2, 3]) images.push('/product-images/collection-originals/antigua-white-frame-sofa-' + n + '.webp')
  }
  const photosByFabric = ['antigua-sofa-pair', 'antigua-three-seater'].includes(id)
    ? { 'Lead Chine': images.slice(0, 3), 'Nature Grey': images.slice(3) }
    : undefined
  return {
    id, name, ptName, collection, collectionName, category,
    categoryLabel: { lounge: 'Lounge', tables: 'Coffee & Side Tables', sunlounger: 'Sun Loungers' }[category],
    productType: [type], subcategories: category === 'lounge' ? ['upholstered'] : [],
    photographedFabric: fabric, photosByFabric,
    // These fabric sets show different camera angles and ottoman positions.
    keepViewOnFabricChange: id === 'antigua-sofa-pair',
    copy: [en, pt], images, img: images[0],
    curatedImages: true, originalPhotos: true, fit: 'contain',
  }
})

export const collectionOriginals = [...studioPieces, traySideTable, lisbonDining]
export const originalById = new Map(collectionOriginals.map(item => [item.id, item]))
