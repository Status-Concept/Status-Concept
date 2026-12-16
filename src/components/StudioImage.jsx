import { studioPhotos } from '../data/studioPhotos.generated'
import { productSrcSet } from '../utils/imageVariants'
import './studio.css'

// Vite hashes module assets on production builds. Resolve those URLs through its own imports.
const modules = import.meta.glob(['/src/assets/images/sicily-*.jpg','/src/dev/colour-preview/images/*-original-*.webp'], {eager:true,query:'?url',import:'default'})
const layers = new Map(Object.entries(studioPhotos).map(([path, name]) =>
  [modules[path] || path, '/product-images/studio/' + name + '.webp']))

export default function StudioImage({ src, srcSet, sizes, ...props }) {
  const layer = layers.get(src) || (src?.startsWith('/product-images/studio/') && src)
  if (!layer) return <img {...props} src={src} srcSet={srcSet} sizes={sizes} />
  // Keep the original file as a fallback for clients without responsive image support.
  const elevated = /studio\/(?:base-)?(?:luanda(?!-lounge)|photo-berlin-modular|photo-berlin-1|photo-local-product-(?:0b480|951bb|26644|2c87b)|photo-antigua-sofa-pair|photo-sicily-chaise)/.test(layer)
  return <img {...props} data-studio={elevated ? 'elevated' : ''} src={src} srcSet={sizes ? productSrcSet(layer) : layer} sizes={sizes} />
}
