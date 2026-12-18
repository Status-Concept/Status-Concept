import { useContext } from 'react'
import { CatalogueWhitePhotos } from '../utils/catalogueWhitePhotos'
import { studioPhotos } from '../data/studioPhotos.generated'
import { productSrcSet } from '../utils/imageVariants'
import './studio.css'

// Vite hashes module assets on production builds. Resolve those URLs through its own imports.
const modules = import.meta.glob(['/src/assets/images/sicily-*.jpg','/src/dev/colour-preview/images/*-original-*.webp'], {eager:true,query:'?url',import:'default'})
const layers = new Map(Object.entries(studioPhotos).map(([path, name]) =>
  [modules[path] || path, '/product-images/studio/' + name + '.webp']))

export default function StudioImage({ src, srcSet, sizes, whiteCanvas = false, ...props }) {
  const useWhite = useContext(CatalogueWhitePhotos) || whiteCanvas
  // These Berlin cut-outs have patches in their furniture gaps. The opaque
  // catalogue build uses the original color-correct images for these views.
  const berlinOriginal = /^\/product-images\/collection-originals\/berlin-nature-grey-set-[123]\.webp$/.test(src)
  // Use the reviewed opaque product cut-outs for the five current Glatz
  // listings; their official, contextual photos remain separate gallery views.
  if (useWhite && /^\/product-images\/cards-white-v1\/glatz-(?:sombrano-s-plus|alu-smart|alu-twist|castello-pro|palazzo-noblesse)\.webp$/.test(src)) {
    return <img {...props} data-product-white-reference="" src={src} srcSet={srcSet} sizes={sizes} />
  }
  const layer = layers.get(src) || (src?.startsWith('/product-images/studio/') && src)
  if (useWhite && (layer || berlinOriginal)) {
    // The development server serves the source layers. Pages bakes them onto white at build time.
    const opaque = import.meta.env.DEV && !import.meta.env.TEST
      ? (berlinOriginal ? src : layer)
      : '/product-images/catalogue-opaque/' + (berlinOriginal ? src : layer).split('/').pop()
    return <img {...props} data-product-white-reference="" src={src} srcSet={sizes ? productSrcSet(opaque) : opaque} sizes={sizes} />
  }
  if (berlinOriginal) return <img {...props} src={src} srcSet={srcSet} sizes={sizes} />
  if (!layer) return <img {...props} src={src} srcSet={srcSet} sizes={sizes} />
  // Keep the original file as a fallback for clients without responsive image support.
  return <img {...props} data-studio="" src={src} srcSet={sizes ? productSrcSet(layer) : layer} sizes={sizes} />
}
