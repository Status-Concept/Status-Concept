import LocalizedLink from '../LocalizedLink'
import { productSrcSet } from '../../utils/imageVariants'

/** The opening page of the catalogue: one picture for each category. */
export default function CatalogueLanding({ categories, pt }) {
  return (
    <main className="statvs-catalogue">
      <section className="statvs-catalogue-hero statvs-frame" aria-labelledby="catalogue-title">
        <div className="rd-page-head">
          <h1 id="catalogue-title" className="rd-title ff">Products</h1>
          <LocalizedLink to="/products?cat=lounge&browse=collections" className="statvs-text-link">{pt ? 'Ver coleções' : 'Browse collections'}</LocalizedLink>
        </div>
      </section>
      <div className="rd-products-layout">
        <nav className="cat-strip landing" aria-label={pt ? 'Categorias de produtos' : 'Product categories'}>
          {categories.map((category, index) => (
            <LocalizedLink key={category.key} className="cat-chip" to={`/products?cat=${category.key}`}>
              <span className="cat-chip-img"><img src={category.chip} srcSet={category.chipSrcSet || productSrcSet(category.chip)} sizes={category.chipSizes || '(max-width: 760px) calc(75vw - 24px), 38vw'} style={{ objectPosition: category.chipPosition }} alt="" loading={index < 4 ? 'eager' : 'lazy'} /></span>
              <span className="lbl">{category.label}</span>
            </LocalizedLink>
          ))}
        </nav>
      </div>
    </main>
  )
}
