import { fabricOptionsByModel, fabrics, finishLibrary } from '../data/fabrics'
import { fixedFrames } from '../data/fixedFrames'
import { colourTargets, fabricStudies, framePreviews, frameStudies, productColourViews } from './targets'

// All previews were remade in December 2026, and these once more. The new name keeps cached copies of earlier ones
// from showing. The same list is in scripts/fabric-previews.py.
const remade = /-savane-whisper$|^study-crete-sun-lounger-lead-chine$|^study-local-product-26644af809e8-/
const fileName = text => text.toLowerCase().replaceAll(' ', '-')
const previewImage = (key, fabric) => {
  const name = `${key}-${fileName(fabric)}`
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

export const baseFrames = finishLibrary.base.map(item => item.name)
/** The frame finish of the address, where the product's page offers a choice of them. */
export const offeredFrame = (productId, frame) =>
  (productColourViews[productId] && !fixedFrames.has(productId) && baseFrames.includes(frame) ? frame : '')

// The version is also in scripts/frame-previews.py.
const framedImage = (key, frame, fabric) =>
  `/product-images/studio/${key}-${fileName(frame)}-frame${fabric ? '-' + fileName(fabric) : ''}-v1.webp`

// Fabric photographs belong to a specific view. Never reuse the first
// configuration's photo on another module or on an editorial setting.
// With a frame other than the photographed one, `framed` is the view in that frame and its original fabric.
export function getFabricView(target, name, frame) {
  const model = configurationsByKey.get(target?.key)
  const colour = model?.colours.find(item => item.name === name && item.image)
  const photographedFrame = framePreviews[model?.key]
  if (!photographedFrame || !frame || frame === photographedFrame) return { model, colour }
  return {
    model, framed: framedImage(model.key, frame),
    colour: colour && { ...colour, image: framedImage(model.key, frame, name) },
  }
}

const studyModel = ({ key, original, colours }) => ({
  key, original,
  colours: colours.map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    image: previewImage(key, name),
  })),
})
const studyModels = new Map(Object.entries(fabricStudies).map(([id, study]) => [id, studyModel(study)]))
const frameModels = new Map(Object.entries(frameStudies).flatMap(([id, frames]) =>
  Object.entries(frames).map(([frame, study]) => [id + ' ' + frame, studyModel(study)])))

// A study belongs to one photograph of one product. Every other gallery view keeps its original.
// With another frame finish it belongs to the picture of that finish.
export function getStudyView(productId, name, frame) {
  const model = frameModels.get(productId + ' ' + frame) || studyModels.get(productId)
  return model ? { model, colour: model.colours.find(item => item.name === name) } : null
}

export const colourModels = Object.entries(modelNames).map(([key, name]) => {
  const configurations = colourConfigurations.filter(target => target.model === key)
  return { ...configurations[0], key, name, configurations }
})
