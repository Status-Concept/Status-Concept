// Aluminium finishes offered on the Lisbon, Florida and Laguna tables, in the order confirmed by the user.
// Codes are the original Status Concept swatch codes. Florida requests require showroom confirmation.
export const aluminium = [
  ['PW1','Permateak','Permateak'], ['P1','Charcoal','Antracite'], ['P2','White','Branco'],
  // Beige is the light warm beige of the tables: its sample is toned to match (scripts/studio-tables.mjs).
  ['P3','Matte Black','Preto mate'], ['P4','Beige','Bege','P4-v2'],
].map(([code,name,pt,sample=code]) => ({code,name,pt,image:'/materials/table/'+sample+'.webp'}))
// Ceramic tops photographed from the showroom samples and confirmed by the user. More will follow.
export const ceramic = [
  ['snow-mountain','Snow Mountain'],['armani-grey','Armani Grey'],
  ['australia-sandstone','Australia Sandstone'],['beige-cement','Beige Cement'],
].map(([code,name,pt=name]) => ({code,name,pt,image:'/materials/table/'+code+'.webp'}))

// Lengths and SKUs from the supplier's list. Widths are not given there: the showroom confirms them,
// except for the models marked `measured`, whose page lists every size (furnitureSizes.js).
const lengths = (...sizes) => sizes.map(([sku, cm]) => ({ sku, cm, label: cm + ' cm' }))

// bespoke: the showroom confirms whether a combination is made for this model.

// size: the length selected until another is chosen.
// view: the length every preview shows. The picture stays the same whatever length is chosen
// (owner, 21-12-2026), so changing the size never moves or rescales the table.
// The third versions are turned to the same side as the other tables of the list. In the fourth, the Lisbon frame has the
// real section, measured on its photographs: legs and rails wide along the length and thin across the ends.
export const tableModels = new Map([
  ['local-product-2c87b088d9e8',{key:'lisbon', version:'v4', versions:{'australia-sandstone':'v5'}, measured:true, frame:'PW1', size:'ABA09.0003', view:226,
    sizes: lengths(['ABA09.0002',166], ['ABA09.0003',226], ['ABA09.0004',284])}],
  ['florida-dining',{key:'florida', version:'v3', frame:'P1', bespoke:true, size:'ABA21.0003', view:240,
    sizes: lengths(['ABA21.0003',240], ['ABA21.0004',300])}],
  ['laguna-dining-table',{key:'laguna', frame:'P1', bespoke:true}],
])

/** What a finished table is, in both languages. */
export const tableCaption = ({ top }) => ['Ceramic top · ' + top.name, 'Tampo cerâmico · ' + top.pt]

export function tableChoice(id, params) {
  const model = tableModels.get(id)
  if (!model) return null
  // Links saved before the finish was renamed still ask for "Black".
  const requested = params.get('frame') === 'Black' ? 'P3' : params.get('frame')
  const frame = aluminium.find(f => f.code === requested || f.name === requested)
    || aluminium.find(f => f.code === model.frame)
  const top = ceramic.find(f => f.code === params.get('top')) || ceramic[0]
  const size = model.sizes && (model.sizes.find(s => s.sku === params.get('size') || String(s.cm) === params.get('size'))
    || model.sizes.find(s => s.sku === model.size))
  // -v2: frame and top colours matched again to the samples in December 2026.
  const image = '/product-images/studio/table-' + model.key + (model.view ? '-' + model.view : '') + '-' + frame.code + '-' + top.code + '-' + (model.versions?.[top.code] || model.version || 'v2') + '.webp'
  const chosen = params.has('frame') || params.has('top') || Boolean(size && params.has('size'))
  const photographed = !size || size.sku === model.size
  return { model, frame, top, size, image, chosen, photographed,
    original: model.frame === frame.code && top === ceramic[0] && photographed }
}
