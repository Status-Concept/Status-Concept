import { imageWidths, tallPictures } from '../data/imageWidths.generated.js'

const root = '/product-images/'
// These copies are made in the build from the pictures of another folder, at the same size.
const sameAs = { 'catalogue-opaque': 'studio' }
const named = new Map()

// The build lays these cut-outs on white. Small editorial previews and the
// menu can use them without importing the catalogue and its studio layer map.
export const cataloguePreview = src => import.meta.env?.PROD ? src.replace('/studio/', '/catalogue-opaque/') : src

function realWidth(src) {
  const [folder, ...rest] = src.slice(root.length, -'.webp'.length).split('/')
  const key = sameAs[folder] || folder
  const entry = Object.hasOwn(imageWidths, key) ? imageWidths[key] : undefined
  if (!entry) return 1600
  if (!named.has(key)) {
    named.set(key, new Map(Object.entries(entry[1]).flatMap(([width, names]) => names.split(' ').map(name => [name, Number(width)]))))
  }
  return named.get(key).get(rest.join('/')) || entry[0]
}

// The wide illustrations of the dining pieces, with the 800 px copy that generate-image-variants.mjs makes.
export const diningWidths = { 'bella-table-v2': 864, 'bella-chair-v2': 864 }

/** A picture clearly taller than wide. In a frame that shows it whole it takes only part of the width. */
export function isTall(src) {
  if (typeof src !== 'string' || !src.startsWith(root)) return false
  const [folder, ...rest] = src.slice(root.length, -'.webp'.length).split('/')
  const names = tallPictures[sameAs[folder] || folder]
  return Boolean(names) && names.split(' ').includes(rest.join('/'))
}

/**
 * The widths of the smaller copies kept of a picture. The scripts that make them read this same list.
 * A phone with a dense screen needs about 1100 px across the page, 1200 spares it the whole file, and about 510 px in a card, 600.
 * `studio` only feeds the copies on white made in the build, and those have all of them.
 */
export const copyWidths = (folder, width) => [400, ...(width > 800 && folder !== 'studio' ? [600] : []), 800, ...(width > 1300 && folder !== 'studio' ? [1200] : []), ...(width > 1900 ? [1600] : [])]

// Build a srcset for catalogue images that have generated -w copies
// (see scripts/generate-image-variants.mjs). Only /product-images/*.webp
// paths have variants; module-imported assets (hashed by Vite) and anything else
// return undefined so the caller renders the plain src unchanged.
export function productSrcSet(src) {
  const dining = typeof src === 'string' && src.match(/^\/photography\/dining\/([\w-]+)\.webp$/)?.[1]
  if (dining && Object.hasOwn(diningWidths, dining)) return `/photography/dining/${dining}-w800.webp 800w, ${src} ${diningWidths[dining]}w`
  if (typeof src !== 'string' || !src.startsWith(root) || !src.endsWith('.webp')) return undefined
  // Already a sized variant: it has no variants of its own.
  if (/-w\d+\.webp$/.test(src)) return undefined
  const base = src.slice(0, -'.webp'.length)
  const width = realWidth(src)
  return [...copyWidths(src.split('/')[2], width).filter(size => size < width).map(size => `${base}-w${size}.webp ${size}w`), `${src} ${width}w`].join(', ')
}

// The original sample is the key for every view, and is what the viewer opens. Strips contain the centre band at the same scale.
// The copies are made by scripts/generate-sample-copies.mjs.
const detail = (src, suffix) => src.replace('/materials/', '/materials/detail/').replace('.webp', '-' + suffix + '.webp')
export const materialStripSrcSet = src => [680, 1020, 1360, 2448]
  .map(width => detail(src, 'strip-' + width) + ' ' + width + 'w').join(', ')

// How wide the photographs of the samples are. A new one goes here when it is not as wide as the others of its folder.
const sampleWidths = { table: 473, fabric: 720, sunbrella: 680, rope: 680 }
const wideSample = /-rope-sample\.webp$|\/light-grey-rope-6mm\.webp$/

export function fabricSrcSet(src) {
  const folder = src.split('/')[2]
  const own = wideSample.test(src) ? 1360 : sampleWidths[folder]
  return [...(folder === 'table' ? [96, 144] : [64, 224, 400, 680]).filter(width => width < own)
    .map(width => `${detail(src, 'w' + width)} ${width}w`), `${src} ${own}w`].join(', ')
}

// Density descriptors preserve the exact 264 × 120 crop with object-fit: none.
export const fabricChip = src => detail(src, 'chip-1x')
// Two dots for each pixel are enough for a circle of cloth, also on a denser screen.
export const fabricChipSrcSet = src => detail(src, 'chip-2x') + ' 2x'
export const tableSample = src => detail(src, 'w96')
export const tableSampleSrcSet = src => tableSample(src) + ' 96w, ' + detail(src, 'w144') + ' 144w'

// public/photography keeps each lifestyle photograph in four widths.
export const photographySrcSet = name => [480, 800, 1200, 1440].map(width => `/photography/${name}-${width}.webp ${width}w`).join(', ')
