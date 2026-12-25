import { finishName } from '../data/finishNames'
import { tableChoice, tableModels, aluminium, ceramic } from '../data/tableFinishes'
import { currentFrame } from '../data/replacedFrames'
import { SHOWROOMS } from '../data/showrooms'
import { finishLibrary, finishValue } from '../data/fabrics'
import { publicSearchProducts } from '../data/productCatalog'

export const pieces = publicSearchProducts.filter(product =>
  ['lounge', 'sunlounger', 'tables', 'dining'].includes(product.category)
).sort((a, b) => a.name.localeCompare(b.name))

export const labelsFor = pt => pt
  ? { fabric: 'Tecidos', base: 'Alumínio', top: 'Tampos cerâmicos', rope: 'Cordas' }
  : { fabric: 'Fabrics', base: 'Aluminium', top: 'Ceramic tops', rope: 'Rope' }

export const pieceName = (piece, pt) => (pt && piece.ptName) || piece.name
export { finishName }

export function validateSelection(input) {
  const clean = {}
  const piece = pieces.find(p => p.id === input.piece)
  if (piece) clean.piece = piece.id
  if (piece?.finishes?.some(f => f.key === input.finish)) clean.finish = input.finish
  for (const [kind, finishes] of Object.entries(finishLibrary)) {
    if (finishes.some(f => finishValue(f) === input[kind])) clean[kind] = input[kind]
  }
  if (tableModels.has(clean.piece)) {
    const { part } = tableModels.get(clean.piece)
    if (part && part === input.part) clean.part = part
    if (aluminium.some(f => f.name === input.base)) clean.base = input.base
    if (ceramic.some(t => t.code === input.top)) clean.top = input.top
    if (tableModels.get(clean.piece).sizes?.some(s => s.sku === input.size)) clean.size = input.size
  }
  return clean
}

export function selectionFromProduct(params, saved) {
  const piece = pieces.find(p => p.id === params.get('piece'))
  if (!piece) return validateSelection(saved)
  const table = tableChoice(piece.id, params)
  if (table?.model.part && table.chosen) return { piece: piece.id, part: table.model.part, base: table.frame.name, top: table.top.code }
  if (table && !table.model.part) return { piece: piece.id, base: table.frame.name, top: table.top.code, ...(table.size && { size: table.size.sku }) }
  if (piece.finishes) return validateSelection({ piece: piece.id, finish: params.get('finish') })
  const fabric = params.get('sample') || piece.photographedFabric
  // What was chosen for another piece stays with it: a sofa takes no ceramic top or rope from the last table.
  const own = saved.piece === piece.id ? saved : saved.piece ? {} : { base: saved.base }
  return validateSelection({ ...own, piece: piece.id, fabric, base: currentFrame(piece.id, params.get('frame')) || piece.photographedFrame || own.base })
}

export function bespokeMessage(params, pt) {
  if (params.get('bespoke') !== '1') return ''
  const choices = validateSelection(Object.fromEntries(params))
  const piece = pieces.find(p => p.id === choices.piece)
  const subject = piece ? pieceName(piece, pt) : (pt ? 'um projeto totalmente à medida' : 'a fully bespoke project')
  const showroom = params.get('intent') === 'samples' && SHOWROOMS.find(s => s.key === params.get('showroom'))
  const lines = showroom
    ? [pt ? 'Gostaria de ver as amostras no showroom de ' + showroom.name + '. Podem confirmar a disponibilidade antes da visita?'
      : 'I would like to see physical samples at the ' + showroom.name + ' showroom. Could you confirm availability before I visit?']
    : [(pt ? 'Gostaria de uma proposta para ' : 'Please send me a proposal for ') + subject + '.']
  if (showroom && piece) lines.push(subject)
  const finish = piece?.finishes?.find(f => f.key === choices.finish)
  if (finish) {
    lines.push((pt ? 'Referência fotografada · ' : 'Photographed reference · ') + finish.captions[pt ? 1 : 0])
    if (choices.base || choices.fabric || choices.rope) lines.push(pt ? 'Alterações a confirmar' : 'Requested changes to confirm')
  }
  const table = tableChoice(choices.piece, new URLSearchParams({frame: choices.base, top: choices.top, ...(choices.part && { part: choices.part }), ...(choices.size && { size: choices.size })}))
  if (table) {
    if (choices.size) lines.push((pt ? 'Comprimento · ' : 'Length · ') + table.size.label + ' · ' + table.size.sku)
    if (choices.base) lines.push((pt ? 'Alumínio · ' + table.frame.pt : 'Aluminium · ' + table.frame.name) + ' · ' + table.frame.code)
    if (choices.top) lines.push(pt ? 'Tampo cerâmico · ' + table.top.pt : 'Ceramic top · ' + table.top.name)
  }
  for (const [kind, label] of Object.entries(labelsFor(pt))) {
    if ((kind === 'base' || kind === 'top') && table) continue
    const sample = finishLibrary[kind].find(f => finishValue(f) === choices[kind])
    if (sample) lines.push([label, finishName(sample.name, pt), sample.code, sample.manufacturer].filter(Boolean).join(' · '))
  }
  if (!showroom && lines.length > 1) lines.push(pt ? 'Podem confirmar a compatibilidade e a disponibilidade das amostras?' : 'Could you confirm compatibility and sample availability?')
  return lines.join('\n')
}
