// Build a srcset for catalogue images that have generated -w400/-w800 variants
// (see scripts/generate-image-variants.mjs). Only /product-images/*.webp paths
// have variants; module-imported assets (hashed by Vite) and anything else
// return undefined so the caller renders the plain src unchanged.
export function productSrcSet(src) {
  if (typeof src !== 'string' || !src.startsWith('/product-images/') || !src.endsWith('.webp')) return undefined
  // Already a sized variant: it has no variants of its own.
  if (/-w\d+\.webp$/.test(src)) return undefined
  const base = src.slice(0, -'.webp'.length)
  return `${base}-w400.webp 400w, ${base}-w800.webp 800w, ${src} 1600w`
}

// Supply smaller raster sizes for fine weaves to avoid aliasing on small screens.
export function fabricSrcSet(src) {
  if (src.startsWith('/materials/table/')) return undefined
  const sample = src.endsWith('-rope-sample.webp') || src.endsWith('-rope-6mm.webp')
  const full = sample ? 1360 : src.includes('/divano/') ? 720 : 680
  return [...(sample ? [64, 224, 400, 680] : [64, 224, 400]).map(width => src.replace('.webp','-w'+width+'.webp')+' '+width+'w'), src+' '+full+'w'].join(', ')
}

// public/photography keeps each lifestyle photograph in three widths.
export const photographySrcSet = name => [480, 800, 1440].map(width => `/photography/${name}-${width}.webp ${width}w`).join(', ')
