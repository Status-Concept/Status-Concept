// Colour names of frames, ropes, cushions and tops in Portuguese. Names of a finish,
// such as Permateak, Old Grey or Taupe, stay as the maker writes them.
const portuguese = {
  White: 'Branco', Charcoal: 'Antracite', Beige: 'Bege', 'Matte Black': 'Preto mate',
  Brown: 'Castanho', Grey: 'Cinzento', Dark: 'Escuro',
  'Light Grey': 'Cinzento-claro', 'Ivory White': 'Branco-marfim', Ivory: 'Marfim', 'Olive Green': 'Verde-azeitona',
}

export const finishName = (name, pt) => (pt && portuguese[name]) || (name === 'Lead Chine' ? 'Lead Chiné' : name)
