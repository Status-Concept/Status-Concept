import LocalizedLink from '../LocalizedLink'

/** The whole kitchen a module belongs to. */
export default function KitchenBanner({ photo, name, range, pt }) {
  return <section className="rd-kitchen-hero" aria-label={pt ? `Cozinha de exterior ${name} completa` : `${name} complete outdoor kitchen`}>
    {/* The band is tall for its width, above all on phones: the photograph fills the height and is cropped at the sides.
        There 480px asks for the 1440 px copy at most, enough for what shows, and never for the whole file. */}
    <img {...photo} sizes="(max-width: 760px) 480px, max(100vw, 1140px)" loading="lazy" decoding="async" alt={pt ? `Cozinha modular de exterior ${name}, montada por completo` : `${name} modular outdoor kitchen, fully assembled`} />
    <div className="rd-kitchen-hero-content">
      <span className="rd-kicker fs" data-no-translate>{name} · {pt ? 'Cozinha modular de exterior' : 'Modular outdoor kitchen'}</span>
      <h2 className="ff" data-no-translate>{pt ? `A cozinha ${name} completa` : `The complete ${name} kitchen`}</h2>
      <p className="rd-lede fs"><LocalizedLink to={'/products?cat=kitchen&collection=' + encodeURIComponent(range)}>{pt ? 'Ver módulos' : 'View modules'}</LocalizedLink></p>
    </div>
  </section>
}
