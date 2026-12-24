import { imageWidths } from '../data/imageWidths.generated.js'

const root = '/product-images/'
// These copies are made in the build from the pictures of another folder, at the same size.
const sameAs = { 'catalogue-opaque': 'studio' }
const named = new Map()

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

// Build a srcset for catalogue images that have generated -w400/-w800 variants, and -w1600 when
// they are wider than 1900 px (see scripts/generate-image-variants.mjs). Only /product-images/*.webp
// paths have variants; module-imported assets (hashed by Vite) and anything else
// return undefined so the caller renders the plain src unchanged.
export function productSrcSet(src) {
  if (typeof src !== 'string' || !src.startsWith(root) || !src.endsWith('.webp')) return undefined
  // Already a sized variant: it has no variants of its own.
  if (/-w\d+\.webp$/.test(src)) return undefined
  const base = src.slice(0, -'.webp'.length)
  const width = realWidth(src)
  return [...(width > 1900 ? [400, 800, 1600] : [400, 800]).filter(size => size < width).map(size => `${base}-w${size}.webp ${size}w`), `${src} ${width}w`].join(', ')
}

// Supply smaller raster sizes for fine weaves to avoid aliasing on small screens.
export function fabricSrcSet(src) {
  if (src.startsWith('/materials/table/')) return undefined
  const sample = src.endsWith('-rope-sample.webp') || src.endsWith('-rope-6mm.webp')
  const full = sample ? 1360 : src.includes('/divano/') ? 720 : 680
  return [...(sample ? [64, 224, 400, 680] : [64, 224, 400]).map(width => src.replace('.webp','-w'+width+'.webp')+' '+width+'w'), src+' '+full+'w'].join(', ')
}

// The pickers show a piece of the weave at its real size, and a table finish as a small square
// (see scripts/generate-sample-copies.mjs).
export const fabricChip = src => src.replace('.webp', '-chip.webp')
export const tableSample = src => src.replace('.webp', '-w96.webp')

// public/photography keeps each lifestyle photograph in three widths.
export const photographySrcSet = name => [480, 800, 1440].map(width => `/photography/${name}-${width}.webp ${width}w`).join(', ')
