import { cataloguePreview, productSrcSet } from '../utils/imageVariants'
import LocalizedLink from './LocalizedLink'

// Use the same white-background files as the catalogue, without loading
// the full studio layer map in the header of every page.
export default function ProductMenuItems({ category, pt, close }) {
  return <div className="menu-subcategories" data-category={category.key} data-no-translate>
    {category.items.map(({ name, ptName, to, image, model }) => {
      const src = cataloguePreview(image)
      return <LocalizedLink key={to} to={to} onClick={close} title={model}>
        <img src={src} srcSet={productSrcSet(src)} alt="" decoding="async"
          sizes="(max-width: 760px) 40vw, (max-width: 1180px) 160px, (max-width: 1920px) 21vw, 400px" />
        <span>{pt ? ptName : name}</span>
      </LocalizedLink>
    })}
  </div>
}
