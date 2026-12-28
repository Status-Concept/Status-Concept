import { fabricOptionsByModel, fabrics, finishLibrary } from '../data/fabrics'
import { fixedFrames } from '../data/fixedFrames'
import { colourTargets, fabricStudies, framePreviews, productColourViews } from './targets'

// All previews were remade in December 2026, and these once more. The new name keeps cached copies of earlier ones
// from showing. The same list is in scripts/fabric-previews.py.
const remade = /^study-local-product-26644af809e8-|^study-athens-|^bali-single-|^gibraltar-|^luanda-(?!armchair|lounge)/
// The Antalya and the Oxford daybeds are shown without loose cushions.
const plainBed = /^study-antalya-daybed-|^oxford-daybed-(?!plain)/
// Savane Whisper shows its own weave in every view: docs/photography/fabric-masks/savane-weave.json.
const woven = /-savane-whisper$/
const fileName = text => text.toLowerCase().replaceAll(' ', '-')
const previewImage = (key, fabric) => {
  const name = `${key}-${fileName(fabric)}`
  return `/product-images/studio/${name}-${plainBed.test(name) ? 'v8' : woven.test(name) ? 'v7' : remade.test(name) ? 'v6' : 'v5'}.webp`
}
const modelNames = { berlin: 'Berlin', sicily: 'Sicily', luanda: 'Luanda', antigua: 'Antigua', oxford: 'Oxford', bali: 'Bali', gibraltar: 'Gibraltar', crete: 'Crete Daybed', miami: 'Miami' }
export const colourConfigurations = colourTargets.map(target => ({
  ...target, name: modelNames[target.model],
  colours: fabricOptionsByModel[target.model].map(name => ({
    name, swatch: fabrics.find(fabric => fabric.name === name)?.image,
    // A view pictured in one of the fabrics needs no preview of it.
    image: name === target.shows ? target.original : previewImage(target.key, name),
  })),
}))

const configurationsByKey = new Map(colourConfigurations.map(item => [item.key, item]))

export const baseFrames = finishLibrary.base.map(item => item.name)
/** The frame finish of the address, where the product's page offers a choice of them. */
export const offeredFrame = (productId, frame) =>
  (productColourViews[productId] && !fixedFrames.has(productId) && baseFrames.includes(frame) ? frame : '')

// The versions are also in scripts/frame-previews.py.
const remadeFrames = new Set(['bali-single', 'gibraltar'])
const framedImage = (key, frame, fabric) =>
  `/product-images/studio/${key}-${fileName(frame)}-frame${fabric ? '-' + fileName(fabric) : ''}-${remadeFrames.has(key) ? 'v2' : 'v1'}.webp`

// Fabric photographs belong to a specific view. Never reuse the first
// configuration's photo on another module or on an editorial setting.
// With a frame other than the photographed one, `framed` is the view in that frame and the fabric it opens in.
export function getFabricView(target, name, frame) {
  const model = configurationsByKey.get(target?.key)
  const inFabric = fabric => model?.colours.find(item => item.name === fabric && item.image)
  const colour = inFabric(name) || inFabric(model?.opening)
  const photographedFrame = framePreviews[model?.key]
  if (!photographedFrame || !frame || frame === photographedFrame) return { model, colour }
  return {
    model, framed: framedImage(model.key, frame, model.opening),
    colour: colour && { ...colour, image: framedImage(model.key, frame, colour.name) },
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

// A study belongs to one photograph of one product. Every other gallery view keeps its original.
export function getStudyView(productId, name) {
  const model = studyModels.get(productId)
  return model ? { model, colour: model.colours.find(item => item.name === name) } : null
}

export const colourModels = Object.entries(modelNames).map(([key, name]) => {
  const configurations = colourConfigurations.filter(target => target.model === key)
  return { ...configurations[0], key, name, configurations }
})
