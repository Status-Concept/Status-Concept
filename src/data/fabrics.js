import { traySideTable } from './traySideTable.js'

// Model finishes confirmed by the user; stock is checked by the showroom team.
// Cannes, Fiji and Ibiza are excluded from this revision at the user's request.
export const fabricOptionsByModel = Object.fromEntries(Object.entries({
  berlin: ['Lead Chine', 'Sooty', 'Nature Grey'],
  sicily: ['Savane Whisper', 'Lungo 002'],
  luanda: ['Lead Chine', 'Nature Grey'],
  antigua: ['Lead Chine', 'Nature Grey'],
  oxford: ['Savane Whisper'],
  bali: ['Lead Chine', 'Nature Grey', 'Sooty'],
  gibraltar: ['Lead Chine', 'Nature Grey', 'Sooty'],
  crete: ['Lead Chine'],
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
    image: '/materials/divano/lungo-002.webp', grade: 4,
    source: 'https://divanolounge.online/', supplier: 'Divano',
  } : {}),
}))
// Rope colours confirmed by the user. Every colour is made in 10 mm and 30 mm rope.
// The swatches are digital colour studies, one weave per size; check the physical rope.
const ropeSwatch = (name, mm) => `/materials/rope/${name.toLowerCase().replaceAll(' ', '-')}-rope-${mm}mm.webp`
export const ropes = [
  ...['Biscuit', 'Carbon Grey'].map(name => ({ name, kind: 'rope', supplier: 'Able' })),
  ...['Ivory White', 'Cookie', 'Light Grey', 'Sooty'].map(name => ({
    name, kind: 'rope', image: ropeSwatch(name, 10),
    sizes: [10, 30].map(mm => ({ mm, image: ropeSwatch(name, mm) })),
  })),
]
export const finishLibrary = {
  fabric: fabrics, rope: ropes,
  base: Object.keys(traySideTable.photosByFrame).map(name => ({
    example: traySideTable.photosByFrame[name][0],
    name, kind: 'base', supplier: 'Divano', material: 'Aluminium', availableOn: 'All Divano models',
  })),
}
