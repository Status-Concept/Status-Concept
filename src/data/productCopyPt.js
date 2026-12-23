import { specText } from '../utils/specText.js'
import { kitchenCopy } from './kitchenCopy.js'
// European Portuguese copy for products whose catalogue data is generated in English
// (Draco Grills outdoor kitchens and Glatz parasols). Keyed by product id; the
// specification values are keyed by their exact English text. Brand, model names,
// codes and measurements stay as supplied.
export const ptTaglines = {
  ...Object.fromEntries(Object.entries(kitchenCopy).map(([id, [, pt]]) => [id, pt])),
  "santorini-lounge": "Um sofá de canto modular estofado em tecido Sunbrella, com assentos e encostos de firmeza média. O conjunto tem um módulo com braço esquerdo, um com braço direito, um de canto e três assentos individuais. O pufe, aqui usado como mesa de centro, e as almofadas decorativas estão disponíveis em separado.",
  "snooze-emu": "Uma cadeira baixa de exterior com encosto reclinado, assento em tecido de malha aberta, braços finos e pernas cruzadas, mostrada em várias cores.",
  "glatz-alu-smart": "O chapéu de sol pequeno e flexível. Este chapéu de sol prova que o ajuste perfeito depende da capacidade de adaptação ao que o rodeia. O Alu-Smart faz, sem dúvida, jus ao nome. Adapta-se na perfeição a varandas estreitas ou de ângulos irregulares; a cobertura do chapéu de sol abre e fecha sem esforço graças à corrediça ergonómica e esguia. O seu design, com uma orla de tecido elegantemente curva, complementa tanto edifícios antigos como modernos e tem um toque harmonioso. A estrutura estável em alumínio anodizado tem um acabamento mate discreto e harmoniza-se suavemente com a envolvente. O Alu-Smart é também ideal para terraços e como complemento de todos os chapéus de sol gigantes da Glatz.",
  "glatz-alu-twist": "O chapéu de sol inteligente e prático para o dia a dia. Forma e função em perfeita harmonia – o Alu-Twist é uma combinação hábil de estética e comodidade. A cobertura do chapéu de sol abre-se facilmente rodando a manivela e inclina-se com o mecanismo basculante de regulação contínua. Para garantir que desfruta do seu chapéu de sol vezes sem conta, utilizamos apenas os melhores materiais. A estrutura e as varetas são em alumínio anodizado natural. Este chapéu de sol de mastro central é perfeito para espaços exteriores de ângulos irregulares, para a sua varanda ou como complemento de um chapéu de sol gigante Glatz. Onde quer que o coloque, estão garantidos sombra suficiente e um toque de modernidade intemporal.",
  "glatz-castello-pro": "A solução versátil para cafés e restaurantes. O chapéu de sol gigante Castello Pro é ideal para as zonas exteriores de restaurantes, para parques e parques infantis. Elegância simples e elevada estabilidade ao vento, até 100 km/h. Utilização rápida e fácil. Personalizável, incluindo execuções por medida. Extras opcionais, como um sistema de iluminação LED integrado e aquecedor. Quer se trate de dimensões especiais da cobertura, de ajustes na estrutura ou de um sistema opcional de iluminação LED e aquecedor – o Castello Pro pode ser personalizado como desejar. A elevada estabilidade ao vento, os materiais resistentes à corrosão, a facilidade de utilização graças ao princípio de abertura mais simples possível e as opções de personalização fazem do Castello Pro o aliado da restauração no que toca à proteção solar.",
  "glatz-palazzo-noblesse": "O chapéu de sol gigante para os ambiciosos. Com 450 a 700 centímetros, protege sem esforço do sol e da chuva e – apesar do seu enorme tamanho – abre-se com apenas 7 a 17 voltas de manivela. O princípio patenteado de abertura em sentidos opostos torna a sua utilização rápida e fácil. É resistente ao vento e está disponível em 16 variantes de série com muitos extras opcionais, ou em execução por medida. Típico Palazzo Noblesse. Materiais de qualidade superior, fabrico de alta qualidade e design elegante. A cobertura plana abre-se num piscar de olhos, e o mastro em alumínio, com o seu tubo de suporte interno, cria um espaço seguro sob o Palazzo Noblesse. A genuína qualidade suíça e extras opcionais como aquecimento e iluminação mostram por que razão este chapéu de sol se encontra em todos os grandes terraços onde as pessoas gostam de conviver.",
  "glatz-sombrano-s-plus": "O chapéu de sol topo de gama. Basta uma volta de manivela para desfrutar de uma proteção solar a 360 graus, elegante e com classe. O Sombrano S+ é o primeiro chapéu de sol de mastro lateral que, como que por magia, se abre de forma síncrona e pode também ser colocado na horizontal. Isto representa a facilidade de utilização levada à perfeição e a máxima proteção solar, aliadas a uma elegância intemporal, sem qualquer sensação de limitação. Incida a luz do sol onde incidir – com o nosso campeão de vendas, tem sempre um lugar relaxante à sombra. O robusto mastro lateral garante que se pode movimentar livremente à sombra. A cobertura de alta qualidade filtra mais de 98% dos raios UV e pode ser inclinada por fases até 54 graus com a haste de inclinação. E, graças à base rotativa acionada por pedal, é também muito fácil rodá-lo 360 graus sobre o seu próprio eixo. A proteção solar a toda a volta nunca foi tão fácil.",
}

export const ptSpecValues = {
  "1 Fabric quality": "1 qualidade de tecido",
  "3 different fabric qualities": "3 qualidades de tecido diferentes",
  "304-grade black stainless steel": "Aço inoxidável preto de grau 304",
  "304-grade black stainless steel, granite top": "Aço inoxidável preto de grau 304, tampo em granito",
  "6 or 8 ribs. Aluminium. Profiled upper pole 38.4 x 1.2 mm. Profiled lower pole 35 x 1.5 mm": "6 ou 8 varetas. Alumínio. Mastro superior perfilado 38,4 × 1,2 mm. Mastro inferior perfilado 35 × 1,5 mm",
  "6 or 8 ribs. Aluminium. Profiled upper pole 38.4 x 1.2 mm. Profiled lower pole 39 x 1.5mm": "6 ou 8 varetas. Alumínio. Mastro superior perfilado 38,4 × 1,2 mm. Mastro inferior perfilado 39 × 1,5 mm",
  "8 ribs. Aluminium. Mast profile oval 66 x 95 x 3 mm. Crank housing, trolley, support arm guide and head made from die-cast aluminium. Screws and rivets made from stainless steel": "8 varetas. Alumínio. Perfil de mastro oval 66 × 95 × 3 mm. Caixa da manivela, carro, guia do braço de suporte e cabeça em alumínio fundido sob pressão. Parafusos e rebites em aço inoxidável",
  "8 ribs. Aluminium. Profiled, non-rotatable mast, ∅ 90 mm, wall thickness 3.2 mm. Runner and crown made from fibreglass-reinforced plastic parts. Screws and rivets made from stainless steel": "8 varetas. Alumínio. Mastro perfilado, não rotativo, ∅ 90 mm, espessura de parede 3,2 mm. Corrediça e coroa em peças de plástico reforçado com fibra de vidro. Parafusos e rebites em aço inoxidável",
  "8, 10 or 12 ribs. Aluminium. Profiled, non-rotatable mast, ∅ 105 mm, with reinforcing ribs, wall thickness 4.5 mm. Roof ribs 50 x 23 mm": "8, 10 ou 12 varetas. Alumínio. Mastro perfilado, não rotativo, ∅ 105 mm, com nervuras de reforço, espessura de parede 4,5 mm. Varetas da cobertura 50 × 23 mm",
  "Base, Ground socket": "Base, manga de solo",
  "Base, Ground socket, Wall console": "Base, manga de solo, suporte de parede",
  "Base, Ground socket, Wall console, Grass spike, Balcony bracket": "Base, manga de solo, suporte de parede, espigão para relva, suporte de varanda",
  "Available on request": "Disponível a pedido",
  "Through the showroom team": "Através da equipa do showroom",
  "Dining": "Refeições",
  "Sun Loungers": "Espreguiçadeiras",
  "Sun Loungers & Day Beds": "Espreguiçadeiras e camas de exterior",
  "Sun Loungers & Daybeds": "Espreguiçadeiras e camas de exterior",
  "Shade": "Sombra",
  "Coffee & Side Tables": "Mesas de centro e de apoio",
  "Modular Sofa Set": "Conjunto de sofá modular",
  "Premium Aluminium": "Alumínio premium",
  "Interpon Powder Coated": "Lacado a pó Interpon",
  "Sunbrella Acrylic Fabric": "Tecido acrílico Sunbrella",
  "Quick-dry Foam Core": "Interior em espuma de secagem rápida",
  "Outdoor Lounge": "Lounge de exterior",
  "Corner Module": "Módulo de canto",
  "Centre Module": "Módulo central",
  "Ottoman": "Pufe",
  "Sunbrella fabric": "Tecido Sunbrella",
  "Interpon powder coated aluminium": "Alumínio lacado a pó Interpon",
  "Quick-dry foam cushions": "Almofadas em espuma de secagem rápida",
  "Weather resistant outdoor construction": "Construção resistente às condições exteriores",
  "See product specification": "Ver especificações do produto",
  "Black reclaimed teak and ceramic top": "Teca recuperada preta e tampo em cerâmica",
  "Crank drive for opening and closing. Tilt to 32 degrees using a rotary handle": "Acionamento por manivela para abrir e fechar. Inclinação até 32 graus através de um punho rotativo",
  "Crank drive for synchronous opening. Roof pitch in both directions up to 54 degrees using a comfort crank. 360 degrees rotation thanks to the turnable base with pedal": "Acionamento por manivela para abertura síncrona. Inclinação da cobertura em ambos os sentidos até 54 graus através de uma manivela de conforto. Rotação de 360 graus graças à base rotativa com pedal",
  "Natural anodised": "Anodizado natural",
  "Natural anodised aluminium": "Alumínio anodizado natural",
  "Natural anodised aluminium or powder-coated anthracite matt. Available in any RAL colour for a surcharge": "Alumínio anodizado natural ou lacado a pó em antracite mate. Disponível em qualquer cor RAL mediante custo adicional",
  "Natural anodised aluminium, powder-coated anthracite matt. Available in any RAL colour for a surcharge": "Alumínio anodizado natural, lacado a pó em antracite mate. Disponível em qualquer cor RAL mediante custo adicional",
  "Natural anodised or anthracite powder-coated aluminium": "Alumínio anodizado natural ou lacado a pó em antracite",
  "Opened by pushing up the runner. Stepless height adjustment 40-60 cm. Tilting thanks to the tilt joint. Tilting in both directions to 32 degrees": "Abertura empurrando a corrediça para cima. Regulação contínua da altura 40-60 cm. Inclinação graças à articulação basculante. Inclinação em ambos os sentidos até 32 graus",
  "Opposite opening principle for high closing height. Patented opening with 7-17 turns of the crank": "Princípio de abertura em sentidos opostos para uma elevada altura de fecho. Abertura patenteada com 7-17 voltas de manivela",
  "Quick opening and closing with the tensioning lever. Opposing opening principle for easy opening and high closing height. Lockable tensioning lever": "Abertura e fecho rápidos com a alavanca de tensão. Princípio de abertura em sentidos opostos para uma abertura fácil e uma elevada altura de fecho. Alavanca de tensão bloqueável",
  "Reclaimed teak and ceramic top": "Teca recuperada e tampo em cerâmica",
  "Reclaimed teak and dark stone ceramic worktop": "Teca recuperada e bancada em cerâmica cor de pedra escura",
}

// The modules of the Sicily set, in English and Portuguese.
export const sicilyPartNames = {
  corner: ["Sicily Corner Module", "Módulo de canto Sicily"],
  centre: ["Sicily Centre Module", "Módulo central Sicily"],
  ottoman: ["Sicily Ottoman", "Pufe Sicily"],
};

/** A supplier value in Portuguese. Measurements, power and types are written by specText. */
export const ptSpecValue = value => ptSpecValues[value] || specText(value, true)
