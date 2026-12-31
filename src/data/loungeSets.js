// Original STATVS galleries. Numbers are the source image slots, in display
// order. Skip diagrams, unrelated accessories and unverified colour studies.
// A '-v2' photograph is the maker's own, with the marks on its paper backdrop taken out or its fabric changed.
function lounge(id, name, ptName, views, en, pt, extra = {}) {
  const images = views.map(view => {
    if (String(view).startsWith('/')) return view
    return '/product-images/catalog/' + id + '/' + String(view).padStart(2, '0') + '.webp'
  })
  return [id, name, ptName, images, en, pt, {
    standalone: true, sampleOnly: true, productType: ['sofa'],
    materialFamilies: ['upholstered'], desc: en, tagline: en, ...extra,
  }]
}

// Bella comes in beige or dark, with the cushions and the ceramic top always in the same colour.
// One colour per set is a photograph: dark for the reclining sofa set, beige for the two-seater and
// the dining set. The other one is an edit of it (Higgsfield, December 2026) with colours matched to
// the supplier's photos.
// revision: added to the names of previews that were made again, so cached copies are not shown.
const bellaColours = {
  beige: ['Beige', 'Beige cushions with a beige ceramic top', 'Almofadas bege com tampo bege em cerâmica'],
  dark: ['Dark', 'Dark cushions with a dark ceramic top', 'Almofadas escuras com tampo escuro em cerâmica'],
}
const bellaOptions = (id, photos, base = 'dark', revision = '') => [base, base === 'dark' ? 'beige' : 'dark'].map(key => {
  const [colour, en, pt] = bellaColours[key]
  const photographed = key === base
  return {
    // The key names the cushions and the top, as in links saved while they were separate choices.
    key: key + '-' + key, colour,
    captions: photographed ? [en, pt] : [en + ' · colour preview', pt + ' · pré-visualização de cor'],
    images: photographed ? photos : ['/product-images/studio/' + id + '-' + key + '-' + key + revision + '.webp'],
  }
})
export const bella = (...set) => ({ finishes: bellaOptions(...set), finishFields: ['colour'], fixedFinishes: true, sampleOnly: false })

// The dark set's own terrace photograph follows its white cover.
const reclining = ['bella-reclining-sofa-set', ['/product-images/catalogue-white/L05-v2.webp', '/product-images/catalog/bella-reclining-sofa-set/01.webp'], 'dark', '-v2']
// The maker's photograph of this set with its height-adjustable table.
const twoSeater = ['bella-reclining-sofa-set-dining-set', ['/product-images/catalogue-white/L06-v2.webp'], 'beige', '-v2']

export const loungeSets = [
  lounge('aruba-s-lounge', 'Aruba S Corner Sofa', 'Sofá de canto Aruba S', [1],
    'Six loose back cushions follow the corner of the Aruba S. Broad upholstered arms frame the seats above slim white supports.',
    'Seis almofadas soltas acompanham o canto do Aruba S. Os braços largos estofados enquadram os assentos sobre apoios brancos estreitos.'),
  lounge('armona-lounge', 'Armona Corner Sofa', 'Sofá de canto Armona', [5, 2, 3, 4, 1],
    'A fine horizontal detail runs across each back cushion. The long seats meet at the corner, with angled dark feet visible beneath the arms.',
    'Um detalhe horizontal marca cada almofada de encosto. Os assentos compridos encontram-se no canto e os pés escuros inclinados ficam à vista sob os braços.'),
  lounge('bella-reclining-sofa-set', 'Bella Reclining Sofa Set', 'Conjunto Bella com sofá reclinável',
    bellaOptions(...reclining).flatMap(f => f.images),
    'The three backrests recline independently. Two matching armchairs face the sofa across a low table.',
    'Os três encostos reclinam de forma independente. Duas poltronas a condizer ficam de frente para o sofá, em redor de uma mesa baixa.',
    bella(...reclining)),
  lounge('bella-reclining-sofa-set-dining-set', 'Bella Two-Seater Set with Adjustable Table', 'Conjunto Bella de dois lugares com mesa regulável',
    bellaOptions(...twoSeater).flatMap(f => f.images),
    'Two reclining armchairs flank the compact two-seat sofa. The table has a rectangular ceramic top, and its two columns adjust in height.',
    'Duas poltronas reclináveis ladeiam o sofá compacto de dois lugares. A mesa tem um tampo retangular em cerâmica e duas colunas reguláveis em altura.',
    bella(...twoSeater)),
  lounge('cairo-sofa-set', 'Cairo Sofa Set', 'Conjunto de sofás Cairo', ['01-v2'],
    'Rounded seats face a central ottoman, and low cylindrical backrests follow the curves of the sofas. The photograph shows ivory, cinnamon and ochre.',
    'Assentos arredondados rodeiam um pufe central e encostos cilíndricos baixos acompanham as curvas dos sofás. Na fotografia, em marfim, canela e ocre.'),
  lounge('dakkar', 'Dakkar Lounge Set', 'Conjunto Dakkar', ['01-v2'],
    'The deep seats wrap around a low table on three sides. Two alternating colours pick out each section of the sofa: chestnut and ivory in the photograph.',
    'Os assentos fundos rodeiam uma mesa baixa em três lados. Duas cores alternadas distinguem as secções do sofá: castanho e marfim, na fotografia.'),
  // Match each Luanda colour selector to its existing studio view. The
  // following photographs show the setting and stay in the original colours.
  lounge('luanda', 'Luanda Corner Sofa & Table', 'Sofá de canto Luanda com mesa', ['/product-images/corrections/270-luanda.webp', 1, 4],
    'Long seat cushions meet at a right angle above a slim raised base. A narrow border frames the dark slats of the coffee table.',
    'Os assentos compridos formam um ângulo reto sobre uma base fina e elevada. Uma moldura estreita contorna as ripas escuras da mesa de centro.',
    { standalone: false, sampleOnly: false, collection: 'luanda', collectionName: 'Luanda' }),
  lounge('luanda-2', 'Luanda Lounge with Daybed', 'Conjunto Luanda com cama de exterior', ['/product-images/corrections/264-luanda-2.webp'],
    'A corner sofa, an open-frame armchair and a low daybed stand around a slatted table.',
    'Um sofá de canto, uma poltrona de estrutura aberta e uma cama baixa de exterior, em torno de uma mesa de ripas.',
    { standalone: false, sampleOnly: false }),
  lounge('manila', 'Manila Lounge Set', 'Conjunto Manila', ['01-v2'],
    'The sofa and two armchairs pair rounded upholstery with straight, flat armrests. The open sides reveal the angled supports beneath the seats.',
    'O sofá e as duas poltronas combinam estofos arredondados com braços retos e planos. As laterais abertas deixam ver os apoios inclinados sob os assentos.'),
  lounge('tokyo-lounge', 'Tokyo Lounge Set', 'Conjunto Tokyo', [1, 2, 3, 4, 5],
    'A slim frame follows the arms and back of the sofa. It comes with two or three seats, matching armchairs and a low table.',
    'Uma estrutura fina acompanha os braços e as costas do sofá. Há versões de dois e de três lugares, com poltronas a condizer e uma mesa baixa.'),
  // The maker's photograph, with its sofa and sun loungers shown in Lead Chiné.
  lounge('tahiti-2', 'Tahiti Corner Sofa', 'Sofá de canto Tahiti', ['01-v2'],
    'A slatted platform extends past the upholstered arms to form a shelf at each end. The low square table repeats the line of the slats.',
    'A plataforma de ripas prolonga-se para além dos braços estofados e forma uma superfície de apoio em cada ponta. A mesa baixa quadrada repete o desenho das ripas.'),
  lounge('versailles-lounge', 'Versailles Lounge Set', 'Conjunto Versailles', [1, 2, 3, 4],
    'A low three-seat sofa, two individual seats and a rectangular ottoman. They can be arranged around an open centre.',
    'Um sofá baixo de três lugares, dois assentos individuais e um pufe retangular. Podem ficar à volta de um centro livre.'),
]
