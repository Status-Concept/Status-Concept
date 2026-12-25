import { Fragment } from 'react'
import { brandText } from '../data/furnitureBrands'

/** The brand, or the brand of each piece of a set, after what the line already says. It breaks between the pieces, never inside one. */
export default function ProductBrand({ product, pt, before }) {
  return <>
    {before}
    {brandText(product, pt).map((text, index) => <Fragment key={text}>
      {(before || index > 0) && ' · '}
      <span className="brand-piece" data-no-translate>{text}</span>
    </Fragment>)}
  </>
}
