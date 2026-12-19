// Aluminium finishes offered on the Lisbon and Florida tables, in the order confirmed by the user.
// Codes are the original Status Concept swatch codes. Florida requests require showroom confirmation.
export const aluminium = [
  ['PW1','Permateak','Permateak'], ['P1','Charcoal','Antracite'], ['P2','White','Branco'],
  ['P3','Matte Black','Preto mate'], ['P4','Beige','Bege'],
].map(([code,name,pt]) => ({code,name,pt,image:'/materials/table/'+code+'.webp'}))
// Ceramic tops photographed from the showroom samples and confirmed by the user. More will follow.
export const ceramic = [
  ['snow-mountain','Snow Mountain'],['armani-grey','Armani Grey'],
  ['australia-sandstone','Australia Sandstone'],['beige-cement','Beige Cement'],
].map(([code,name,pt=name]) => ({code,name,pt,image:'/materials/table/'+code+'.webp'}))

export const tableModels = new Map([
  ['local-product-2c87b088d9e8',{key:'lisbon', frame:'PW1'}],
  ['florida-dining',{key:'florida', frame:'P1'}],
])

export function tableChoice(id, params) {
  const model = tableModels.get(id)
  if (!model) return null
  // Links saved before the finish was renamed still ask for "Black".
  const requested = params.get('frame') === 'Black' ? 'P3' : params.get('frame')
  const frame = aluminium.find(f => f.code === requested || f.name === requested)
    || aluminium.find(f => f.code === model.frame)
  const top = ceramic.find(f => f.code === params.get('top')) || ceramic[0]
  const image = '/product-images/studio/table-' + model.key + '-' + frame.code + '-' + top.code + '.webp'
  return { model, frame, top, image, original: model.frame === frame.code && top === ceramic[0] }
}
