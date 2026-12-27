// Product-specific references verified against the supplied STATVS selection. A repaired picture takes a new
// name (-v2) so cached copies are not shown.
const root = '/product-images/catalogue-white'
const coverCodes = {
  "armona-lounge": "L03",
  "aruba-s-lounge": "L04-v2",
  "bella-reclining-sofa-set": "L05-v2",
  "bella-reclining-sofa-set-dining-set": "L06-v2",
  "cairo-sofa-set": "L09-v2",
  "dakkar": "L10-v2",
  "dijon": "L11-v2",
  "dunbar-lounge": "L12-v2",
  "manila": "L17-v2",
  "santorini-lounge": "L24",
  "tahiti-2": "L26-v2",
  "tokyo-lounge": "L27-v2",
  "versailles-lounge": "L28-v2",
  "bella-reclining-dining-set": "D01-v2",
  "bern": "D02",
  "orland-dining-set": "D06-v2",
  "laguna-dining-set": "D07",
  "lisbon-dining-table-lisbon-armchair": "D10-v2",

  "zanzibar-dinning": "D16",
  "bora-bora-slim": "B03-v2",
  "seville": "B07-v2",
  "zagreb": "B08",
  "antalya-daybed": "P01-v2",
  "crete-lounger": "P03-v2",
  "maui": "P05-v2",
  "panama-sun-lounger": "P07-v3",
  "athens": "S01-v2",
  "bali": "S02-v2",
  "tahiti": "S08-v2"
}
const alternateCodes = {
  "seville": "seville-lead-chine"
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
  // Not sold any more: its record stays for the pages that were saved.
  "zanzibar-2",
  "zanzibar-dinning",
  "bora-bora-slim",
  "seville",
  "zagreb",
  "antalya-daybed",
  "maui",
  "athens",
  "conrad",
  "corsica",
  "crete-sun-lounger",
  "tahiti",
  // Dining chairs that are sold on their own.
  "orlando-dining-armchair",
  "zanzibar-dining-armchair",
  "bern-dining-armchair",
  "miami-dining-chair",
  "laguna-dining-chair",
  "reno-dining-chair"
])

// White pictures of the exact Glatz model. The product page opens on them, before the maker's own
// photographs, unless a size was asked for: they show no particular size, frame or fabric.
const parasols = {
  'glatz-sombrano-s-plus': 'cards-white-v1', 'glatz-alu-smart': 'cards-white-v1', 'glatz-castello-pro': 'cards-white-v1',
  'glatz-alu-twist': 'catalogue-white', 'glatz-palazzo-noblesse': 'catalogue-white',
}
// These were drawn from the maker's photographs of the model. The Fortello Pro has none yet, and no page.
export const drawnParasols = new Set([
  'alexo', 'ambiente-nova', 'fortano', 'fortello-led', 'fortino-pro', 'palazzo-style',
  'pendalex-p-plus', 'piazza', 'sunwing-casa', 'teakwood', 'vita-piana', 'vita-sfera',
].map(model => 'glatz-' + model))
// Models with a page of their own. The last three open on a photograph of the maker: what was drawn of them did not match the real parasol.
export const parasolsWithPage = new Set([...drawnParasols, 'glatz-fortero-pro', 'glatz-palazzo-royal', 'glatz-vita-torna'])

const photo = code => code ? root + '/' + code + '.webp' : undefined
// Chairs whose set is on Inspiration. Their page keeps the photograph of the set, which is the one that shows the fabrics.
export const chairSets = {
  'orlando-dining-armchair': 'orland-dining-set',
  'laguna-dining-chair': 'laguna-dining-set',
  'zanzibar-dining-armchair': 'zanzibar-dinning',
}

export const approvedWhitePhoto = id => Object.hasOwn(coverCodes, id) ? photo(coverCodes[id]) : undefined
export const parasolPhoto = id => drawnParasols.has(id) ? `/product-images/catalogue-white/${id}-v1.webp` : Object.hasOwn(parasols, id) ? `/product-images/${parasols[id]}/${id}.webp` : undefined
export const approvedExtraPhoto = id => Object.hasOwn(alternateCodes, id) ? photo(alternateCodes[id]) : undefined
export const isApprovedWhitePhoto = src => typeof src === 'string' && src.startsWith(root + '/')
