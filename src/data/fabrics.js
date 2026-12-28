import { traySideTable } from './traySideTable.js'
import { aluminium, ceramic } from './tableFinishes.js'

export const fabricLabel = name => name.replace('Lead Chine', 'Lead Chiné')

// Some catalogue names end with the fabric shown in the original photograph.
// Leave frame and size suffixes alone, but don't label a new fabric with the old one.
export function fabricTitle(title, name) {
  return name ? title.replace(/ · (?:Lead Chiné|Nature Grey|Sooty)$/, ' · ' + fabricLabel(name)) : title
}

// Model finishes confirmed by the user; stock is checked by the showroom team.
// Cannes, Fiji and Ibiza are excluded from this revision at the user's request.
export const fabricOptionsByModel = Object.fromEntries(Object.entries({
  berlin: ['Lead Chine', 'Sooty', 'Nature Grey'],
  sicily: ['Savane Whisper', 'Lungo 002'],
  luanda: ['Lead Chine', 'Nature Grey', 'Sooty'],
  antigua: ['Lead Chine', 'Nature Grey'],
  oxford: ['Savane Whisper'],
  bali: ['Lead Chine', 'Nature Grey', 'Sooty'],
  gibraltar: ['Lead Chine', 'Nature Grey', 'Sooty'],
  crete: ['Lead Chine'],
  miami: ['Lead Chine', 'Nature Grey', 'Sooty'],
}).map(([model, colours]) => [model, [...new Set([...colours, 'Lead Chine'])]]))

export const fabrics = [...new Set(Object.values(fabricOptionsByModel).flat())].map(name => ({
  name, kind: 'fabric', manufacturer: 'Sunbrella',
  ...(name === 'Lead Chine' ? {
    range: 'Solids', code: '3756',
    image: '/materials/sunbrella/lead-chine-3756.webp',
    source: 'https://sunbrella.dickson-constant.com/en/solids-lead-chine-3756.html',
  } : {}),
  ...(name === 'Sooty' ? {
    range: 'Solids', code: '3758',
    image: '/materials/sunbrella/sooty-3758.webp',
    source: 'https://sunbrella.dickson-constant.com/en/solids-sooty-3758.html',
  } : {}),
  ...(name === 'Savane Whisper' ? {
    range: 'Savane', code: 'J349',
    image: '/materials/sunbrella/savane-whisper-j349.webp',
    source: 'https://sunbrella.dickson-constant.com/es/savane-whisper-j349.html',
  } : {}),
  ...(name === 'Nature Grey' ? {
    range: 'Natté', code: '10040',
    image: '/materials/sunbrella/nature-grey-10040.webp',
    source: 'https://sunbrella.dickson-constant.com/en/natte-nature-grey-10040.html',
  } : {}),
  ...(name === 'Lungo 002' ? {
    // Its maker is still to be confirmed, so the page names none.
    manufacturer: undefined,
    image: '/materials/fabric/lungo-002.webp',
  } : {}),
}))
// Rope colours confirmed by the user. The swatches are digital colour studies, one weave per
// size; check the physical rope. `sample` marks the ones drawn from photographs of the showroom
// samples: they carry a thickness (mm) and material only where the sample label shows it.
const ropeSwatch = (name, size) => `/materials/rope/${name.toLowerCase().replaceAll(' ', '-')}-rope-${size}.webp`
const ropeSizes = (name, sizes) => ({
  name, kind: 'rope', image: ropeSwatch(name, sizes[0] + 'mm'),
  sizes: sizes.map(mm => ({ mm, image: ropeSwatch(name, mm + 'mm') })),
})
const ropeSample = (name, label = {}) => ({ name, kind: 'rope', sample: true, image: ropeSwatch(name, 'sample'), ...label })
export const ropes = [
  ropeSizes('Ivory White', [10, 30]),
  ropeSizes('Cookie', [10, 30]),
  ropeSizes('Light Grey', [6, 10, 30]),
  ropeSizes('Sooty', [10, 30]),
  ropeSample('Ivory'),
  ropeSample('Biscuit', { askReference: true }),
  // The labels hide the names of these two: "Brown" and "Olive Green" only describe the colour, so the page asks for the reference.
  ropeSample('Brown', { material: 'Polyester', mm: 6, unnamed: true }),
  ropeSample('Olive Green', { material: 'Olefin', mm: 6, unnamed: true }),
  ropeSample('Orange Sunset', { material: 'Olefin', mm: 6 }),
  ropeSample('Blue Grey'),
  ropeSample('Mid Grey', { material: 'Olefin' }),
  ropeSample('Carbon', { material: 'Olefin', mm: 6 }),
  { name: 'Carbon Grey', kind: 'rope', askReference: true },
]
// Ceramic table tops photographed from the showroom samples. A palette keeps the code
// (the same value the table pages use in ?top=), so `key` is what a selection stores.
const topTables = [
  { id: 'local-product-2c87b088d9e8', name: 'Lisbon' },
  { id: 'florida-dining', name: 'Florida' },
]
export const finishLibrary = {
  fabric: fabrics, rope: ropes,
  base: Object.keys(traySideTable.photosByFrame).map(name => ({
    example: traySideTable.photosByFrame[name][0],
    name, kind: 'base', material: 'Aluminium',
    // Beige is a base finish like the others, but has no photograph of its own: its pictures are colour studies.
    ...(traySideTable.studyFrames.includes(name) ? { study: true } : {}),
  })),
  top: ceramic.map(({ code, name, image }) => ({
    name, key: code, image, kind: 'top', material: 'Ceramic', tables: topTables,
  })),
}
// The value a palette stores for a finish.
export const finishValue = finish => finish.key || finish.name

// A frame may also have an example product photograph. Only the matching
// manufacturer's finish is a swatch, including the colour-corrected Beige.
export const finishSample = finish => finish?.kind === 'base'
  ? aluminium.find(item => item.name === finish.name)?.image
  : finish?.image
