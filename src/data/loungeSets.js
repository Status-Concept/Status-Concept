// Original STATVS galleries. Numbers are the source image slots, in display
// order. Skip diagrams, unrelated accessories and unverified colour studies.
function lounge(id, name, ptName, views, en, pt, extra = {}) {
  const images = views.map(view => {
    if (typeof view === 'string') return view
    return '/product-images/catalog/' + id + '/' + String(view).padStart(2, '0') + '.webp'
  })
  return [id, name, ptName, images, en, pt, {
    standalone: true, sampleOnly: true, productType: ['sofa'],
    materialFamilies: ['upholstered'], desc: en, tagline: en, ...extra,
  }]
}

// Bella comes with dark or beige cushions and a dark or beige ceramic top, chosen
// separately. Dark with dark is the photograph; the other three are edits of that
// photograph (Higgsfield, 21 December 2026) coloured from the supplier's photos of
// the beige set, with the cushion tone matched to them.
const bellaOptions = (id, cover) => [['dark', 'dark'], ['dark', 'beige'], ['beige', 'dark'], ['beige', 'beige']]
  .map(([cushion, top]) => {
    const words = { dark: ['Dark', 'Escuro', 'dark', 'escuras', 'escuro'], beige: ['Beige', 'Bege', 'beige', 'bege', 'bege'] }
    const photographed = cushion === 'dark' && top === 'dark'
    const en = words[cushion][0] + ' cushions with a ' + words[top][2] + ' ceramic top' + (photographed ? '' : ' · digital preview')
    const pt = 'Almofadas ' + words[cushion][3] + ' com tampo cerâmico ' + words[top][4] + (photographed ? '' : ' · pré-visualização digital')
    return {
      key: cushion + '-' + top, cushion: words[cushion][0], top: words[top][0], captions: [en, pt],
      // The dark set's own terrace photograph follows its white cover.
      images: photographed ? [cover, '/product-images/catalog/' + id + '/01.webp'] : ['/product-images/studio/' + id + '-' + cushion + '-' + top + '.webp'],
    }
  })
const bella = (id, cover) => {
  const finishes = bellaOptions(id, cover)
  return { finishes, finishFields: ['cushion', 'top'], fixedFinishes: true, sampleOnly: false }
}

export const loungeSets = [
  lounge('aruba-s-lounge', 'Aruba S Corner Sofa', 'Sofá de canto Aruba S', [1],
    'Six loose back cushions follow the corner of the Aruba S. Broad upholstered arms frame the seats above slim white supports.',
    'Seis almofadas soltas acompanham o canto do Aruba S. Os braços largos estofados enquadram os assentos sobre apoios brancos estreitos.'),
  lounge('armona-lounge', 'Armona Corner Sofa', 'Sofá de canto Armona', [5, 2, 3, 4, 1],
    'A fine horizontal detail runs across each back cushion. The long seats meet at the corner, with angled dark feet visible beneath the arms.',
    'Um detalhe horizontal marca cada almofada de encosto. Os assentos compridos encontram-se no canto e os pés escuros inclinados ficam à vista sob os braços.'),
  lounge('bella-reclining-sofa-set', 'Bella Reclining Sofa Set', 'Conjunto de sofás reclináveis Bella',
    bellaOptions('bella-reclining-sofa-set', '/product-images/catalogue-white/L05.webp').flatMap(f => f.images),
    'The three backrests recline independently. Two matching armchairs face the sofa across a low table with a dark top.',
    'Os três encostos reclinam de forma independente. Duas poltronas a condizer ficam de frente para o sofá, em redor de uma mesa baixa de tampo escuro.',
    bella('bella-reclining-sofa-set', '/product-images/catalogue-white/L05.webp')),
  lounge('bella-reclining-sofa-set-dining-set', 'Bella Two-Seater Set with Adjustable Table', 'Conjunto Bella de dois lugares com mesa regulável',
    bellaOptions('bella-reclining-sofa-set-dining-set', '/product-images/catalogue-white/L06.webp').flatMap(f => f.images),
    'Two reclining armchairs flank the compact two-seat sofa. The adjustable table has a dark rectangular top with rounded corners.',
    'Duas poltronas reclináveis ladeiam o sofá compacto de dois lugares. A mesa regulável tem um tampo escuro retangular com cantos arredondados.',
    bella('bella-reclining-sofa-set-dining-set', '/product-images/catalogue-white/L06.webp')),
  lounge('cairo-sofa-set', 'Cairo Sofa Set', 'Conjunto de sofás Cairo', [1],
    'Rounded seats in ivory, cinnamon and ochre face a central ottoman. Low cylindrical backrests follow the curves of the sofas.',
    'Assentos arredondados em marfim, canela e ocre rodeiam um pufe central. Os encostos cilíndricos baixos acompanham as curvas dos sofás.'),
  lounge('dakkar', 'Dakkar Lounge', 'Conjunto Dakkar', [1],
    'The deep seats wrap around a low table on three sides. Alternating chestnut and ivory upholstery picks out each section of the sofa.',
    'Os assentos fundos rodeiam uma mesa baixa em três lados. Os estofos em tons de castanho e marfim distinguem as diferentes secções do sofá.'),
  // Match each Luanda colour selector to its existing studio view. The
  // following photographs show the setting and stay in the original colours.
  lounge('luanda', 'Luanda Corner Sofa & Table', 'Sofá de canto Luanda com mesa', ['/product-images/corrections/270-luanda.webp', 1, 4],
    'Long seat cushions meet at a right angle above a slim raised base. A narrow border frames the dark slats of the coffee table.',
    'Os assentos compridos formam um ângulo reto sobre uma base fina e elevada. Uma moldura estreita contorna as ripas escuras da mesa de centro.',
    { standalone: false, sampleOnly: false, collection: 'luanda', collectionName: 'Luanda' }),
  lounge('luanda-2', 'Luanda Lounge with Daybed', 'Conjunto Luanda com cama de exterior', ['/product-images/corrections/264-luanda-2.webp', 1],
    'The corner sofa faces an open-frame armchair and a low daybed. The overhead view shows the spacing between the seats and the slatted table.',
    'Em frente ao sofá de canto, uma poltrona de estrutura aberta e uma cama baixa de exterior completam o conjunto. A vista de cima mostra a disposição das peças em torno da mesa de ripas.',
    { standalone: false, sampleOnly: false }),
  lounge('manila', 'Manila Lounge', 'Conjunto Manila', [1],
    'The sofa and two armchairs pair rounded upholstery with straight, flat armrests. The open sides reveal the angled supports beneath the seats.',
    'O sofá e as duas poltronas combinam estofos arredondados com braços retos e planos. As laterais abertas deixam ver os apoios inclinados sob os assentos.'),
  lounge('tokyo-lounge', 'Tokyo Lounge', 'Conjunto Tokyo', [1, 2, 3, 4, 5],
    'A slim frame follows the arms and back of the sofa. Compare the two-seat and three-seat layouts with matching armchairs and a low table.',
    'Uma estrutura fina acompanha os braços e as costas do sofá. Compare as versões de dois e três lugares com poltronas a condizer e uma mesa baixa.'),
  lounge('tahiti-2', 'Tahiti Corner Sofa', 'Sofá de canto Tahiti', [1],
    'A slatted platform extends past the upholstered arms to form a shelf at each end. The low square table repeats the line of the slats.',
    'A plataforma de ripas prolonga-se para além dos braços estofados e forma uma superfície de apoio em cada ponta. A mesa baixa quadrada repete o desenho das ripas.'),
  lounge('versailles-lounge', 'Versailles Lounge', 'Conjunto Versailles', [1, 2, 3, 4],
    'A low three-seat sofa, two individual seats and a rectangular ottoman can be arranged around an open centre. The gallery shows several layouts.',
    'Um sofá baixo de três lugares, dois assentos individuais e um pufe retangular permitem deixar o centro livre. A galeria mostra várias disposições.'),
]
