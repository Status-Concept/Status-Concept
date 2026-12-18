// Product-specific references verified against the supplied STATVS selection.
const root = '/product-images/catalogue-white'
const coverCodes = {
  "local-product-2c87b088d9e8": "lisbon-dining-table-white",
  "antigua-lounge": "L01",
  "antigua-xl-lounge": "L02",
  "armona-lounge": "L03",
  "aruba-s-lounge": "L04",
  "bella-reclining-sofa-set": "L05",
  "bella-reclining-sofa-set-dining-set": "L06",
  "berlin": "L07",
  "cairo-sofa-set": "L09",
  "dakkar": "L10",
  "dijon": "L11",
  "dunbar-lounge": "L12",
  "luanda-2": "L14",
  "luanda": "L15",
  "manila": "L17",
  "oxford-2": "L20",
  "oxford-modular-sofa": "L21",
  "santorini-lounge": "L24",
  "tahiti-2": "L26",
  "tokyo-lounge": "L27",
  "versailles-lounge": "L28",
  "bella-reclining-dining-set": "D01",
  "bern": "D02",
  "orland-dining-set": "D06",
  "laguna-dining-set": "D07",
  "lisbon-dining-table-lisbon-armchair": "D10",
  "zanzibar-2": "D15",
  "zanzibar-dinning": "D16",
  "bali-lounge-2": "B01",
  "bora-bora-slim": "B03",
  "oporto-bar": "B04",
  "seville": "B07",
  "zagreb": "B08",
  "antalya-daybed": "P01",
  "bali-double-sun-lounger": "P02",
  "crete-lounger": "P03",
  "gibraltar": "P04",
  "maui": "P05",
  "oxford": "P06",
  "panama-sun-lounger": "P07",
  "athens": "S01",
  "bali": "S02",
  "corsica": "S04",
  "crete-sun-lounger": "S05",
  "tahiti": "S08"
}
const alternateCodes = {
  "berlin-modular-sofa": "L08"
}

export const selectedCatalogueIds = new Set([
  "armona-lounge",
  "aruba-s-lounge",
  "bella-reclining-sofa-set",
  "bella-reclining-sofa-set-dining-set",
  "cairo-sofa-set",
  "dakkar",
  "dijon",
  "dunbar-lounge",
  "santorini-lounge",
  "tahiti-2",
  "tokyo-lounge",
  "versailles-lounge",
  "bella-reclining-dining-set",
  "bern",
  "orland-dining-set",
  "laguna-dining-set",
  "lisbon-dining-table-lisbon-armchair",
  "zanzibar-2",
  "zanzibar-dinning",
  "bora-bora-slim",
  "oporto-bar",
  "seville",
  "zagreb",
  "antalya-daybed",
  "maui",
  "athens",
  "corsica",
  "crete-sun-lounger",
  "tahiti"
])

const photo = code => code ? root + '/' + code + '.webp' : undefined
export const approvedWhitePhoto = id => Object.hasOwn(coverCodes, id) ? photo(coverCodes[id]) : undefined
export const approvedExtraPhoto = id => Object.hasOwn(alternateCodes, id) ? photo(alternateCodes[id]) : undefined
export const isApprovedWhitePhoto = src => typeof src === 'string' && src.startsWith(root + '/')
