import LocalizedLink from './LocalizedLink'
import PictureLabel from './PictureLabel'
import StudioImage from './StudioImage'
import { productThumbnail } from '../utils/productThumbnail'
import { productSrcSet } from '../utils/imageVariants'

// Coffee tables that are photographed with a lounge set, each linking to its set.
export default function SetTables({ sets, titleOf, pt }) {
  if (!sets.length) return null
  return <section className="set-tables" aria-labelledby="set-tables-title" data-no-translate>
    <h2 id="set-tables-title" className="ff">{pt ? 'Mesas de centro nos conjuntos' : 'Coffee tables in our sets'}</h2>
    <p className="fs">{pt
      ? 'Estas mesas aparecem com os conjuntos de lounge. Confirme com o showroom o que o conjunto inclui e se a mesa se vende à parte.'
      : 'These tables are shown with our lounge sets. Check with the showroom what the set includes and whether the table is sold on its own.'}</p>
    <ul>
      {sets.map(product => <li key={product.id}>
        <LocalizedLink to={product.route || '/product/' + product.id}>
          <StudioImage src={productThumbnail(product)} srcSet={productSrcSet(productThumbnail(product))} sizes="(max-width: 760px) 46vw, 24vw" alt="" loading="lazy" decoding="async" />
          <span className="fs">{titleOf(product)}</span>
        </LocalizedLink>
        <PictureLabel image={productThumbnail(product)} pt={pt} />
      </li>)}
    </ul>
  </section>
}
