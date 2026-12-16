import { fabricOptionsByModel, fabrics } from '../../data/fabrics'
import { colourTargets } from './targets'

const revisedConfigurations = new Set(['antigua', 'antigua-xl', 'oxford', 'oxford-modular', 'oxford-daybed', 'gibraltar', 'crete', 'luanda', 'luanda-lounge', 'sicily', 'sicily-centre'])
const modelNames = { berlin: 'Berlin', sicily: 'Sicily', luanda: 'Luanda', antigua: 'Antigua', oxford: 'Oxford', bali: 'Bali', gibraltar: 'Gibraltar', crete: 'Crete Daybed' }
export const colourConfigurations = colourTargets.map(target => ({
  ...target, sampleOnly: target.model === 'berlin' || target.key === 'luanda-armchair', name: modelNames[target.model],
  colours: fabricOptionsByModel[target.model].map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    image: target.model === 'berlin' || target.key === 'luanda-armchair' ? target.original : `/product-images/studio/${target.key}-${(name === 'Savane Whisper' ? 'Savanna Whisper' : name).toLowerCase().replaceAll(' ', '-')}${target.key === 'gibraltar' ? '-v4' : revisedConfigurations.has(target.key) ? '-v3' : ''}.webp`,
  })),
}))

const configurationsByKey = new Map(colourConfigurations.map(item => [item.key, item]))

// Fabric photographs belong to a specific view. Never reuse the first
// configuration's photo on another module or on an editorial setting.
export function getFabricView(target, name) {
  const model = configurationsByKey.get(target?.key)
  const colour = model?.colours.find(item => item.name === name && item.image)
  return { model, colour }
}

export const colourModels = Object.entries(modelNames).map(([key, name]) => {
  const configurations = colourConfigurations.filter(target => target.model === key)
  return { ...configurations[0], key, name, configurations }
})
