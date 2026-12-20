// Material samples (frame finishes, fabrics, table tops) that the catalogue import
// copied into product galleries as 473 px squares. They are not photographs of the
// product, so product pages leave them out of the gallery.
const samples = {
  'antigua-lounge': ['03', '04', '05', '06', '07', '08'],
  'antigua-xl-lounge': ['04', '05', '06', '07', '08'],
  'armona-lounge': ['06', '07'],
  'aruba-s-lounge': ['02', '03'],
  athens: ['04', '05', '06', '07'],
  'bali-lounge-2': ['04', '05', '06', '07', '08'],
  bali: ['06', '07', '08'],
  berlin: ['07', '08'],
  'bora-bora-slim': ['04', '05', '06'],
  'crete-sun-lounger': ['03', '04', '05'],
  'dunbar-lounge': ['04', '05'],
  gibraltar: ['03', '04'],
  'lisbon-dining': ['04', '05', '06', '07', '08'],
  luanda: ['05', '06', '07'],
  'macau-lounge': ['05', '06', '07', '08'],
  'munich-table': ['03', '04'],
  'oporto-bar': ['05', '06', '07', '08'],
  'santorini-lounge': ['05', '06', '07', '08'],
  seville: ['03', '04', '05', '06'],
  'versailles-lounge': ['05'],
  zagreb: ['04', '05', '06'],
}

export const materialSwatchImages = new Set(Object.entries(samples).flatMap(([id, slots]) =>
  slots.map(slot => `/product-images/catalog/${id}/${slot}.webp`)))

export const withoutMaterialSwatches = images =>
  (Array.isArray(images) ? images : []).filter(image => !materialSwatchImages.has(image))
