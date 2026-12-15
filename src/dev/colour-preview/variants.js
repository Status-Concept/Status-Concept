import { fabricOptionsByModel, fabrics } from '../../data/fabrics'
import { colourTargets } from './targets'

const images = import.meta.glob('./images/*.webp', { eager: true, query: '?url', import: 'default' })
const revisedConfigurations = new Set(['antigua', 'antigua-xl', 'oxford', 'oxford-modular', 'oxford-daybed', 'gibraltar', 'crete', 'luanda', 'luanda-lounge', 'sicily', 'sicily-centre'])
const modelNames = { berlin: 'Berlin', sicily: 'Sicily', luanda: 'Luanda', antigua: 'Antigua', oxford: 'Oxford', bali: 'Bali', gibraltar: 'Gibraltar', crete: 'Crete Daybed' }
export const colourConfigurations = colourTargets.map(target => ({
  ...target, name: modelNames[target.model],
  colours: fabricOptionsByModel[target.model].map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    image: images[`./images/${target.key}-${(name === 'Savane Whisper' ? 'Savanna Whisper' : name).toLowerCase().replaceAll(' ', '-')}${target.key === 'luanda-armchair' ? '-v1' : target.key === 'gibraltar' ? '-v4' : revisedConfigurations.has(target.key) ? '-v3' : ''}.webp`],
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
