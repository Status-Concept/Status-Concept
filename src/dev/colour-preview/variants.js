import { fabricOptionsByModel, fabrics } from '../../data/fabrics'
import { colourTargets, fabricStudies } from './targets'

// All previews were remade in December 2026, and these once more. The new name keeps cached copies of earlier ones
// from showing. The same list is in scripts/fabric-previews.py.
const remade = /-savane-whisper$|^study-crete-sun-lounger-lead-chine$|^study-local-product-26644af809e8-/
const previewImage = (key, fabric) => {
  const name = `${key}-${fabric.toLowerCase().replaceAll(' ', '-')}`
  return `/product-images/studio/${name}-${remade.test(name) ? 'v6' : 'v5'}.webp`
}
const modelNames = { berlin: 'Berlin', sicily: 'Sicily', luanda: 'Luanda', antigua: 'Antigua', oxford: 'Oxford', bali: 'Bali', gibraltar: 'Gibraltar', crete: 'Crete Daybed' }
export const colourConfigurations = colourTargets.map(target => ({
  ...target, name: modelNames[target.model],
  colours: fabricOptionsByModel[target.model].map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    image: previewImage(target.key, name),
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

const studyModels = new Map(Object.entries(fabricStudies).map(([id, study]) => [id, {
  key: study.key, original: study.original,
  colours: study.colours.map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    image: previewImage(study.key, name),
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
