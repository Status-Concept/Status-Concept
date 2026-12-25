import TerraceGuide from '../components/TerraceGuide'
import { productSrcSet } from '../utils/imageVariants'

// The Tahiti sun loungers.
const photograph = '/product-images/catalog/tahiti/01-v2.webp'
import { CARE_PATH } from '../utils/enquiryPath'

const steps = [
  [['Identify your finish', 'Check the label and fabric reference. Care instructions vary by textile, frame and surface treatment.'], ['Identifique o acabamento', 'Consulte a etiqueta e a referência do tecido. Os cuidados variam consoante o tecido, a estrutura e o tratamento da superfície.'], '/fabric-library'],
  [['Ask about maintenance', 'Share the collection name and describe the area that needs attention. Our team can help you find the care instructions for your piece.'], ['Peça orientação', 'Indique a coleção e descreva a zona que necessita de atenção. A equipa pode ajudar a encontrar as instruções de manutenção da sua peça.'], CARE_PATH],
  [['Plan for winter', 'Tell us where your furniture spends the winter and ask the showroom about covers or storage options for your space.'], ['Prepare o inverno', 'Indique onde fica o mobiliário durante o inverno e informe-se no showroom sobre capas e opções de arrumação.'], '/about']
]

export default function Care() {
  return <TerraceGuide care titles={['Furniture care','Cuidados com o mobiliário']} photo={{ src: photograph, srcSet: productSrcSet(photograph), position: '30% 50%' }} steps={steps} />
}
