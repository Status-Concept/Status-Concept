import { fabricOptionsByModel, fabrics } from '../../data/fabrics'
import { colourTargets, fabricStudies } from './targets'

const revisedConfigurations = new Set(['antigua-xl', 'oxford', 'oxford-modular', 'oxford-daybed', 'gibraltar', 'crete', 'luanda', 'luanda-lounge', 'sicily', 'sicily-centre'])
const modelNames = { berlin: 'Berlin', sicily: 'Sicily', luanda: 'Luanda', antigua: 'Antigua', oxford: 'Oxford', bali: 'Bali', gibraltar: 'Gibraltar', crete: 'Crete Daybed' }
export const colourConfigurations = colourTargets.map(target => ({
  ...target, name: modelNames[target.model],
  colours: fabricOptionsByModel[target.model].map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    image: `/product-images/studio/${target.key}-${(name === 'Savane Whisper' ? 'Savanna Whisper' : name).toLowerCase().replaceAll(' ', '-')}${target.key === 'gibraltar' ? '-v4' : revisedConfigurations.has(target.key) ? '-v3' : ''}.webp`,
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

// Redone with cushions in the sofa's own fabric. The new name keeps cached copies from showing.
const revisedStudies = new Set(['tahiti-2', 'sicily-chaise'])
const studyModels = new Map(Object.entries(fabricStudies).map(([id, study]) => [id, {
  key: study.key, original: study.original,
  colours: study.colours.map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    image: `/product-images/studio/${study.key}-${name.toLowerCase().replaceAll(' ', '-')}${revisedStudies.has(id) ? '-v2' : ''}.webp`,
  })),
}]))

// A study belongs to one photograph of one product. Every other gallery view keeps its original.
export function getStudyView(productId, name) {
  const model = studyModels.get(productId)
  return model ? { model, colour: model.colours.find(item => item.name === name) } : null
}

export const colourModels = Object.entries(modelNames).map(([key, name]) => {
  const configurations = colourConfigurations.filter(target => target.model === key)
  return { ...configurations[0], key, name, configurations }
})
