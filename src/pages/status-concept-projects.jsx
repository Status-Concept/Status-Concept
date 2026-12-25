import TerraceGuide from '../components/TerraceGuide'
import { photographySrcSet } from '../utils/imageVariants'

const steps = [
  [['Start with a plan', 'Bring a sketch with measurements, doorways and the path to the pool. Leave space to walk behind chairs when they are pulled out.'], ['Comece pela planta', 'Traga um esboço com medidas, portas e acessos à piscina. Reserve espaço para passar atrás das cadeiras afastadas da mesa.'], '/products?cat=dining'],
  [['Arrange the seating', 'Decide where you want to sit together. Compare a corner sofa with a smaller sofa and a pair of armchairs.'], ['Organize os lugares', 'Escolha o ponto de encontro. Compare um sofá de canto com um sofá mais pequeno e duas poltronas.'], '/products?cat=lounge'],
  [['Follow the sun', 'Note where the afternoon sun falls. Bring photographs to the showroom to discuss the position of a parasol.'], ['Observe o sol', 'Repare onde incide o sol à tarde. Traga fotografias ao showroom para escolher a posição de um chapéu de sol.'], '/products?cat=shade']
]

const checklist = [
  ['Length and width of the terrace', 'Comprimento e largura do terraço'],
  ['Doors: how wide they are and which way they open', 'Portas: a largura e para que lado abrem'],
  ['Steps, changes of level and low walls', 'Degraus, desníveis e muretes'],
  ['Where the sun falls in the afternoon', 'Onde bate o sol à tarde'],
  ['The sides that catch the wind', 'Os lados que apanham vento'],
  ['How many people sit at the table and in the lounge', 'Quantas pessoas se sentam à mesa e na zona de estar'],
  ['For a kitchen: water, gas and power points', 'Para uma cozinha: pontos de água, de gás e de eletricidade'],
  ['The way in: gates, stairs and lift', 'O acesso: portões, escadas e elevador'],
]

export default function Projects() {
  return <TerraceGuide titles={['Plan your terrace','Planear o terraço']} photo={{ src: '/photography/florida-orlando-v2-1440.webp', srcSet: photographySrcSet('florida-orlando-v2') }} steps={steps} checklist={checklist} />
}
