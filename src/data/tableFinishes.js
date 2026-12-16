// Original Status Concept Lisbon swatch codes. Florida requests require showroom confirmation.
export const aluminium = [
  ['P2','White','Branco'], ['P1','Charcoal','Antracite'], ['PW1','Permateak','Permateak'],
  ['PW2','Old Grey','Old Grey'], ['P3','Black','Preto'], ['P4','Beige','Bege'],
  ['P6','Light Grey','Cinzento-claro'], ['P7','Coffee','Café'], ['P8','Taupe','Taupe'],
  ['P9','Cold Grey','Cinzento frio'], ['P10','Baby Blue','Azul bebé'],
].map(([code,name,pt]) => ({code,name,pt,image:'/materials/table/'+code+'.webp'}))
export const ceramic = [
  ['white','White','Branco'],['dark','Dark','Escuro'],['brown','Brown','Castanho'],
].map(([code,name,pt]) => ({code,name,pt,image:'/materials/table/'+code+'.webp'}))

export const tableModels = new Map([
  ['local-product-2c87b088d9e8',{key:'lisbon', frame:'PW1'}],
  ['florida-dining',{key:'florida', frame:'P1'}],
])

export function tableChoice(id, params) {
  const model = tableModels.get(id)
  if (!model) return null
  const frame = aluminium.find(f => f.code === params.get('frame') || f.name === params.get('frame'))
    || aluminium.find(f => f.code === model.frame)
  const top = ceramic.find(f => f.code === params.get('top')) || ceramic[0]
  const image = '/product-images/studio/table-' + model.key + '-' + frame.code + '-' + top.code + '.webp'
  return { model, frame, top, image, original: model.frame === frame.code && top === ceramic[0] }
}
