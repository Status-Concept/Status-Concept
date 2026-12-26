// What the furniture is made of, as the previous website stated it for the same product.
// Approved by the owner on 25-12-2026: Sunbrella where the old page named two fabrics.
// Left out: whatever the photographs contradict, and pieces the old page says nothing about. Never fill one in by estimate.
const frame = 'Powder-coated aluminium frame, 2 mm'
const sunbrella = 'Sunbrella fabric'
const cushions = 'Removable cushions with quick-dry foam'
const coffeeTable = 'Coffee table: aluminium frame, 5 mm ceramic top on 5 mm tempered glass'

const sofa = [frame, sunbrella, cushions]
const fixedSeats = [frame, sunbrella]
const sunLounger = ['Aluminium frame', sunbrella]
const antigua = ['Powder-coated aluminium frame', sunbrella, 'Quick-dry foam cushions']

export const furnitureMaterials = {
  // As its page has always said, not from the previous website.
  'sicily-modular-set': [sunbrella, 'Interpon powder coated aluminium', 'Quick-dry foam cushions', 'Weather resistant outdoor construction'],
  berlin: [...sofa, coffeeTable],
  'berlin-nature-grey-set': sofa,
  'berlin-three-seater': sofa,
  'berlin-armchair': sofa,
  'antigua-sofa-pair': antigua,
  'antigua-two-seater': antigua,
  'antigua-three-seater': antigua,
  'antigua-xl-lounge': antigua,
  'armona-lounge': [...sofa, coffeeTable],
  'aruba-s-lounge': sofa,
  luanda: sofa,
  'dunbar-lounge': fixedSeats,
  'santorini-lounge': fixedSeats,
  'versailles-lounge': fixedSeats,
  'tokyo-lounge': [frame, 'Olefin fabric', cushions],
  'bali-lounge-2': [frame, 'Olefin or Sunbrella fabric, depending on the colour', cushions],
  // The Lisbon table, alone and with its armchairs.
  'local-product-2c87b088d9e8': [frame, '8 mm ceramic top on tempered glass'],
  'lisbon-dining-table-lisbon-armchair': ['Table: powder-coated aluminium frame, 2 mm', 'Table: 8 mm ceramic top on tempered glass'],
  // The wood look of the table is a finish on aluminium.
  'bora-bora-slim': ['Table: powder-coated aluminium frame, 2 mm'],
  bali: sunLounger,
  athens: sunLounger,
  gibraltar: sunLounger,
  'crete-sun-lounger': sunLounger,
  corsica: [frame, 'Textilene seat and back, padded with quick-dry foam'],
}
