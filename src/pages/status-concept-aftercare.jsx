import TerraceGuide from '../components/TerraceGuide'
import { productSrcSet } from '../utils/imageVariants'
import { careSteps } from '../data/careSteps'

// The Tahiti sun loungers.
const photograph = '/product-images/catalog/tahiti/01-v2.webp'

export default function Care() {
  return <TerraceGuide care titles={['Furniture care','Cuidados com o mobiliário']} photo={{ src: photograph, srcSet: productSrcSet(photograph), position: '30% 50%' }} steps={careSteps} />
}
