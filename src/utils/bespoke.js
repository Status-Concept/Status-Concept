import { isIllustration } from '../data/illustratedPhotos'
import { catalogueRedirect } from '../data/catalogueAliases'
import { finishName } from '../data/finishNames'
import { sicilyIds, sicilyPartNames, SICILY_PARTS } from '../data/sicilyModules'
import { aluminium, tableChoice } from '../data/tableFinishes'
import { currentFrame } from '../data/replacedFrames'
import { SHOWROOMS } from '../data/showrooms'
import { finishLibrary, finishValue } from '../data/fabrics'
import { publicSearchProducts, routableProducts } from '../data/productCatalog'
import { chosenLook } from '../colour-preview/finishLooks'
import { offeredFrame } from '../colour-preview/variants'
import { getColourTarget, productColourViews } from '../colour-preview/targets'
import { savedView } from '../data/savedViews'
import { siteAddress } from './siteAddress'
import { fabricVariants } from './collectionFabrics'
import { fabricCode } from './terrace'
import { withQuery } from './withQuery'

/** The pieces the form offers: the ones on the lists. */
export const pieces = publicSearchProducts.filter(product => ['lounge', 'sunlounger', 'tables', 'dining'].includes(product.category))

// The page of a Sicily module leads here as well.
const modules = SICILY_PARTS.map(part => ({
  id: sicilyIds[part], parentId: 'sicily-modular-set', part, category: 'lounge', name: sicilyPartNames[part][0], ptName: sicilyPartNames[part][1],
  route: '/product/sicily-modular-set?part=' + part,
}))
// A set of Inspiration may be in a choice kept from before.
const sets = routableProducts.filter(({ onInspiration }) => onInspiration)
const known = new Map([...modules, ...sets, ...pieces].map(piece => [piece.id, piece]))
// An older address may name a piece that has another name now, or the set and the part of it that has a page of its own.
const today = (id, part) => (known.has(id) && !part ? undefined : catalogueRedirect(id, part ? 'part=' + part : '')?.match(/^\/product\/([^/?]+)/)?.[1]) || id
// What the older name said by itself: the double Bali is the Bali with its size chosen.
const finishOf = (id, finish) => finish || (known.has(id) ? null : new URLSearchParams(catalogueRedirect(id, '')?.split('?')[1]).get('finish'))

/** The piece an address or a stored choice names. A Sicily module may come as the set and the part. */
export const pieceOf = (id, part) => (part && modules.find(piece => piece.parentId === id && piece.part === part)) || known.get(today(id, part))

export const labelsFor = pt => pt
  ? { fabric: 'Tecidos', base: 'Alumínio', top: 'Tampos cerâmicos', rope: 'Cordas' }
  : { fabric: 'Fabrics', base: 'Aluminium', top: 'Ceramic tops', rope: 'Rope' }

// The tabs name the families. A message names the one finish of each that was chosen.
const labelsOfOne = pt => pt
  ? { fabric: 'Tecido', base: 'Alumínio', top: 'Tampo cerâmico', rope: 'Corda' }
  : { fabric: 'Fabric', base: 'Aluminium', top: 'Ceramic top', rope: 'Rope' }

export const pieceName = (piece, pt) => (pt && piece.ptName) || piece.name
export { finishName }

/** The table that was chosen, with the finishes it shows while no other is chosen. Nothing for any other piece. */
export function tableOf(choices) {
  const piece = pieceOf(choices.piece, choices.part)
  if (!piece) return null
  const params = new URLSearchParams()
  for (const [key, value] of [['frame', choices.base], ['top', choices.top], ['size', choices.size]]) if (value) params.set(key, value)
  return tableChoice(piece.id, params)
}

// A table comes in one frame more than the samples of the other pieces.
const finishesOf = kind => (kind === 'base' ? [...finishLibrary.base, ...aluminium] : finishLibrary[kind])
const findFinish = (kind, value) => finishesOf(kind).find(f => finishValue(f) === value)

// The arrangement of a piece that is shown in several: the U-shaped Berlin, the armchair of a set. Another angle is not one.
const arrangement = (id, view) => {
  const index = savedView(id, Number(view))
  return index > 0 && index < (productColourViews[id]?.length || 0) ? getColourTarget(id, null, index) : null
}

export function validateSelection(input) {
  const clean = {}
  const piece = pieceOf(input.piece, input.part)
  if (piece) clean.piece = piece.id
  if (piece && arrangement(piece.id, input.view)) clean.view = String(savedView(piece.id, Number(input.view)))
  const finish = finishOf(input.piece, input.finish)
  if (piece?.finishes?.some(f => f.key === finish)) clean.finish = finish
  for (const kind of Object.keys(finishLibrary)) if (findFinish(kind, input[kind])) clean[kind] = input[kind]
  // The page shows a table with its frame, top and length already chosen, so they are a part of the request.
  const table = tableOf(input)
  if (table) Object.assign(clean, { base: table.frame.name, top: table.top.code, ...(table.size && { size: table.size.sku }) })
  return clean
}

/** The choices for another piece. What was chosen for a table stays with it, and so does the rope of a piece. */
export function changePiece({ fabric, rope, ...choices }, id) {
  const { base, top } = tableOf(choices) && !tableOf({ piece: id }) ? {} : choices
  if (tableOf({ piece: id })) return validateSelection({ piece: id, base, top })
  if (!pieceOf(id)) return validateSelection({ fabric, rope, base, top })
  return validateSelection({ piece: id, fabric, base, rope: choices.piece ? undefined : rope })
}

export function selectionFromProduct(params, saved) {
  const piece = pieceOf(params.get('piece'), params.get('part'))
  if (!piece) return validateSelection(saved)
  const table = { piece: piece.id, base: params.get('frame'), top: params.get('top'), size: params.get('size') }
  if (tableOf(table)) return validateSelection(table)
  const view = params.get('view')
  if (piece.finishes) return validateSelection({
    piece: piece.id, view, finish: finishOf(params.get('piece'), params.get('finish')),
    fabric: params.get('sample'), base: currentFrame(piece.id, params.get('frame')),
  })
  const fabric = params.get('sample') || piece.photographedFabric
  // What was chosen for another piece stays with it: a sofa takes no ceramic top or rope from the last table.
  const own = saved.piece === piece.id ? saved : saved.piece ? {} : { base: saved.base }
  return validateSelection({ ...own, rope: params.get('rope') || own.rope, piece: piece.id, view, fabric, base: currentFrame(piece.id, params.get('frame')) || piece.photographedFrame || own.base })
}

/** The page of the chosen piece, on the finishes that were chosen when the piece is photographed in them. */
export function pieceRoute(choices) {
  const piece = pieceOf(choices.piece)
  if (!piece) return ''
  const [page, query] = (piece.route || '/product/' + piece.id).split('?')
  const params = new URLSearchParams(query)
  if (choices.view) params.set('view', choices.view)
  const table = tableOf(choices)
  if (table) for (const [key, value] of [['frame', table.frame.name], ['top', table.top.code], ['size', table.size?.sku]]) if (value) params.set(key, value)
  if (choices.finish) {
    params.set('finish', choices.finish)
    // A piece with sizes can be seen in its fabrics and frames too.
    const frame = offeredFrame(piece.id, choices.base)
    if (frame) params.set('frame', frame)
    if (choices.fabric) params.set('fabric', fabricCode(choices.fabric))
  } else if (!table) {
    // The frame and the fabric the page can show. The fabric it opens with needs no saying.
    const look = chosenLook(piece.id, choices.base, choices.rope)
    const frame = Object.hasOwn(piece.photosByFrame || {}, choices.base) ? choices.base : look.frame || offeredFrame(piece.id, choices.base)
    if (frame) params.set('frame', frame)
    if (look.rope) params.set('rope', look.rope)
    if (choices.fabric !== piece.photographedFabric && fabricVariants(piece).some(({ name }) => name === choices.fabric)) params.set('fabric', fabricCode(choices.fabric))
  }
  return withQuery(page, params)
}

const sampleLine = (kind, choices, pt) => {
  const sample = findFinish(kind, choices[kind])
  return sample && [labelsOfOne(pt)[kind], finishName(sample.name, pt), sample.code, sample.manufacturer].filter(Boolean).join(' · ')
}

// "Ask about this finish": a question about one sample, with the name the page shows.
function finishQuestion(choices, pt) {
  const kind = Object.keys(finishLibrary).find(key => choices[key])
  const finish = kind && sampleLine(kind, choices, pt)
  return finish ? (pt ? 'Gostaria de saber mais sobre este acabamento: ' : 'I would like to know more about this finish: ') + finish + '.' : ''
}

function samplesRequest(params, pt) {
  const showroom = SHOWROOMS.find(s => s.key === params.get('showroom'))
  if (pt) return 'Gostaria de ver as amostras ' + (showroom ? 'no showroom ' + showroom.ofPt : 'num dos showrooms') + '. Podem confirmar a disponibilidade antes da visita?'
  return 'I would like to see physical samples at ' + (showroom ? 'the ' + showroom.name + ' showroom' : 'one of the showrooms') + '. Could you confirm availability before I visit?'
}

export function bespokeMessage(params, pt) {
  if (params.get('bespoke') !== '1') return ''
  const choices = validateSelection(Object.fromEntries(params))
  if (params.get('intent') === 'finish') return finishQuestion(choices, pt)
  const piece = pieceOf(choices.piece)
  const shape = piece && arrangement(piece.id, choices.view)
  const subject = piece ? [pieceName(piece, pt), shape && (pt ? shape.ptLabel : shape.label)].filter(Boolean).join(' · ') : (pt ? 'um projeto totalmente à medida' : 'a fully bespoke project')
  const samples = params.get('intent') === 'samples'
  const lines = [samples ? samplesRequest(params, pt) : (pt ? 'Gostaria de uma proposta para ' : 'Please send me a proposal for ') + subject + '.']
  if (samples && piece) lines.push(subject)
  const finish = piece?.finishes?.find(f => f.key === choices.finish)
  if (finish) {
    const photographed = !isIllustration(finish.images[0]) && (pt ? 'Referência fotografada · ' : 'Photographed reference · ')
    lines.push((photographed || '') + finish.captions[pt ? 1 : 0])
    if (choices.base || choices.fabric || choices.rope) lines.push(pt ? 'Alterações a confirmar' : 'Requested changes to confirm')
  }
  const table = tableOf(choices)
  if (table) {
    if (table.size) lines.push((pt ? 'Comprimento · ' : 'Length · ') + table.size.label + ' · ' + table.size.sku)
    lines.push((pt ? 'Alumínio · ' + table.frame.pt : 'Aluminium · ' + table.frame.name) + ' · ' + table.frame.code)
    lines.push(pt ? 'Tampo cerâmico · ' + table.top.pt : 'Ceramic top · ' + table.top.name)
  }
  for (const kind of Object.keys(labelsFor(pt))) {
    if ((kind === 'base' || kind === 'top') && table) continue
    const line = sampleLine(kind, choices, pt)
    if (line) lines.push(line)
  }
  const chosen = lines.length > 1
  if (piece) lines.push(siteAddress(pieceRoute(choices), pt))
  if (!samples && chosen) lines.push(pt ? 'Podem confirmar a compatibilidade e a disponibilidade das amostras?' : 'Could you confirm compatibility and sample availability?')
  return lines.join('\n')
}
