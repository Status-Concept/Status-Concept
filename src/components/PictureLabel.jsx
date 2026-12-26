import { isIllustration } from '../data/illustratedPhotos'

/** Beside a picture made with AI: says so. Beside a photograph: nothing. */
export default function PictureLabel({ image, pt, as: Tag = 'span', className = 'rd-product-cat fs' }) {
  return isIllustration(image) ? <Tag className={className} data-no-translate>{pt ? 'Ilustração IA' : 'AI illustration'}</Tag> : null
}
