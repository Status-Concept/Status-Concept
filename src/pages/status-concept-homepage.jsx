import CollectionFilm from "../components/CollectionFilm";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { getLangFromPath } from "../utils/language";
import { fabricSrcSet, productSrcSet } from "../utils/imageVariants";
import { SHOWROOMS } from "../data/showrooms";
import { fabricOptionsByModel, fabrics } from "../data/fabrics";
import photography from "../data/homepagePhotography.json";
import { kitchenHero } from "../data/kitchenHero";

function photograph(name) {
  const photo = photography.find((entry) => entry.name === name);
  return {
    src: photo.variants.at(-1).src,
    srcSet: photo.variants.map((variant) => `${variant.src} ${variant.width}w`).join(", "),
    thumbnail: photo.variants[0].src,
    width: photo.width,
    height: photo.height,
  };
}
const berlin = photograph("berlin");
const dining = photograph("florida-orlando");
const showroom = photograph("showroom-quinta");
const almancil = {
  src: "/photography/showroom-almancil-original-clean-1440.webp",
  srcSet: "/photography/showroom-almancil-original-clean-800.webp 800w, /photography/showroom-almancil-original-clean-1440.webp 1440w",
};


const categories = [
  { key: "lounge", title: "Lounge", image: berlin.src, photo: berlin },
  { key: "dining", title: "Dining", image: dining.src, photo: dining },
  { key: "shade", title: "Shade Solutions", image: "/product-images/glatz/sombrano-s-plus/08.webp" },
  { key: "kitchen", title: "Outdoor Kitchens", image: kitchenHero.src, photo: kitchenHero },
];

// Each scene was made from the product's own photograph and checked against it.
const heroPhoto = (name) => ({
  src: `/photography/hero-${name}-1920.webp`,
  srcSet: [480, 800, 1440, 1920, 2560].map((width) => `/photography/hero-${name}-${width}.webp ${width}w`).join(", "),
  // A tall phone screen crops the sides, so the photograph is drawn wider than the screen.
  sizes: "(max-width: 760px) and (max-resolution: 2.5dppx) 150vw, 100vw",
  width: 1920,
  height: 1080,
});

const heroImages = [
  ["terrace-lisbon-miami", "Outdoor living", "Miami rope lounge set with a Lisbon dining table on a sunny terrace", "Conjunto de estar Miami em corda com uma mesa de jantar Lisbon num terraço ao sol", "/products"],
  ["sicily-golden-hour", "Sicily", "Sicily modular sofa on a terrace at golden hour", "Sofá modular Sicily num terraço ao fim da tarde", "/product/sicily-modular-set"],
  ["laguna-reno-rope", "Laguna & Reno", "Round Laguna table with Reno rope armchairs beside a pool", "Mesa redonda Laguna com cadeiras Reno em corda junto à piscina", "/product/local-product-7bd1a805d19d"],
  ["antalya-daybed", "Antalya", "Antalya daybed with white curtains beside a pool", "Cama de exterior Antalya com cortinas brancas junto à piscina", "/product/antalya-daybed"],
  ["tahiti-cream", "Tahiti", "Tahiti corner sofa and teak coffee table on a terrace", "Sofá de canto Tahiti e mesa de centro em teca num terraço", "/product/tahiti-2"],
].map(([name, label, alt, altPt, to]) => ({ ...heroPhoto(name), label, alt, altPt, to }));

export default function Homepage() {
  const heroRef = useRef(null);
  const touch = useRef(null);
  const categoriesRef = useRef(null);
  const pt = getLangFromPath(useLocation().pathname) === "pt";
  const [heroSlide, setHeroSlide] = useState(0);
  // The neighbouring photographs wait until the first one is on screen, or the visitor moves on.
  const [neighboursReady, setNeighboursReady] = useState(false);
  const showsNeighbours = neighboursReady || heroSlide !== 0;
  const [playing, setPlaying] = useState(() => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const stopForReducedMotion = (event) => { if (event.matches) setPlaying(false); };
    preference?.addEventListener?.("change", stopForReducedMotion);
    return () => preference?.removeEventListener?.("change", stopForReducedMotion);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      // Nor behind the menu, the search or the privacy choices.
      if (!document.hidden && !document.querySelector('[aria-modal="true"], dialog[open]') && heroRef.current?.getBoundingClientRect().bottom >= 0) {
        setHeroSlide((current) => (current + 1) % heroImages.length);
      }
    }, 6500);
    return () => window.clearInterval(timer);
  }, [playing]);

  function swipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) < 52 || Math.abs(distance) < 1.5 * Math.abs(end.clientY - start.clientY)) return;
    setPlaying(false);
    setHeroSlide(current => (current + (distance < 0 ? 1 : -1) + heroImages.length) % heroImages.length);
  }

  return (
    <Layout>
      <main className="terrace-home home-minimal home-authentic-photography">
        <section ref={heroRef} className="home-hero"
          onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
          onTouchCancel={() => { touch.current = null; }}
          onTouchEnd={swipe}
          aria-labelledby="home-title" aria-roledescription={pt ? "carrossel" : "carousel"} onFocus={(event) => {
          if (!event.target.matches(".home-hero-play") && event.target.matches(":focus-visible")) setPlaying(false);
        }}>
          <div className="home-hero-slides" aria-live={playing ? "off" : "polite"}>
            {heroImages.map((image, index) => (heroSlide === index || (showsNeighbours && (index === (heroSlide + 1) % heroImages.length || index === (heroSlide + heroImages.length - 1) % heroImages.length))) && (
              <img
                key={image.src}
                className={`home-hero-slide${heroSlide === index ? " is-active" : ""}`}
                src={image.src}
                srcSet={image.srcSet}
                sizes={image.sizes || "100vw"}
                width={image.width}
                height={image.height}
                fetchPriority={index === 0 ? "high" : "low"}
                loading="eager"
                onLoad={() => setNeighboursReady(true)}
                onError={() => setNeighboursReady(true)}
                alt={pt ? image.altPt : image.alt}
                aria-hidden={heroSlide === index ? undefined : true}
              />
            ))}
          </div>
          <div className="home-hero-overlay" />
          <div className="home-hero-copy">
            <span className="terrace-eyebrow">{pt ? "Mobiliário de exterior  /  Algarve" : "Outdoor furniture  /  Algarve"}</span>
            <h1 id="home-title" data-no-translate>{pt ? <>Viver <em>ao ar livre.</em></> : <>Life <em>outdoors.</em></>}</h1>
            <LocalizedLink className="terrace-cta" to="/products">{pt ? "Explorar mobiliário" : "Explore furniture"} <span aria-hidden="true">→</span></LocalizedLink>
            <LocalizedLink className="terrace-visit" to="/products?cat=lounge&browse=collections">{pt ? "Ver conjuntos" : "View collections"}</LocalizedLink>
          </div>
          <div className="home-hero-gallery" data-playing={playing} role="group" aria-label={pt ? "Controlos da galeria" : "Slideshow controls"}>
            {heroSlide > 0 && <LocalizedLink className="scene-title" data-no-translate to={heroImages[heroSlide].to}>{heroImages[heroSlide].label} ↗</LocalizedLink>}
            <span className="scene-count" aria-hidden="true">0{heroSlide + 1}</span>
            <button type="button" className="home-hero-play" onClick={() => setPlaying(!playing)} aria-label={playing ? (pt ? "Pausar apresentação" : "Pause slideshow") : (pt ? "Retomar apresentação" : "Resume slideshow")}>
              <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d={playing ? "M5.5 3.5v9m5-9v9" : "m6 3.5 6 4.5-6 4.5z"} />
              </svg>
            </button>
            {heroImages.map((image, index) => (
              <button
                key={image.src}
                type="button"
                className={`home-hero-thumbnail${heroSlide === index ? " is-active" : ""}`}
                aria-label={pt ? `Ver foto ${index + 1}` : `Go to slide ${index + 1}`}
                aria-pressed={heroSlide === index}
                onClick={() => { setPlaying(false); setHeroSlide(index); }}
              >
                <span aria-hidden="true" />
              </button>
            ))}
            <span className="scene-count" aria-hidden="true">0{heroImages.length}</span>
          </div>
          <a className="home-scroll-cue" href="#home-categories" aria-label={pt ? "Desça para ver mais" : "Scroll to see more"} onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            categoriesRef.current?.focus({ preventScroll: true });
            categoriesRef.current?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
          }}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 3v17m-7-7 7 7 7-7" /></svg>
          </a>
        </section>

        <section ref={categoriesRef} id="home-categories" className="home-categories" aria-labelledby="category-title" tabIndex={-1}>
          <div className="home-section-heading">
            <h2 id="category-title" className="ff">{pt ? "Explore o catálogo" : "Explore the catalogue"}</h2>
            <LocalizedLink className="home-text-link fs" to="/products">View all products <span aria-hidden="true">↗</span></LocalizedLink>
          </div>
          <div className="home-category-grid">
            {categories.map((category) => (
              <LocalizedLink key={category.key} className="home-category" to={`/products?cat=${category.key}`}>
                <span className="home-category-image"><img src={category.image} srcSet={category.photo?.srcSet || productSrcSet(category.image)} sizes="(max-width: 700px) 100vw, 56vw" alt="" loading="lazy" decoding="async" /></span>
                <span className="home-category-name">{category.title}<span aria-hidden="true">↗</span></span>
              </LocalizedLink>
            ))}
          </div>
        </section>

        <section className="terrace-feature" aria-labelledby="materials-title" data-no-translate>
          <CollectionFilm pt={pt} />
          <div>
            <h2 id="materials-title">{pt ? "Tecidos para o Oxford" : "Fabrics for Oxford"}</h2>
            <div className="terrace-samples">{fabrics.filter(f => fabricOptionsByModel.oxford.includes(f.name)).map(f => <LocalizedLink key={f.code} to={'/product/oxford-modular-sofa?fabric='+f.code}><img loading="lazy" width="70" height="48" src={f.image} srcSet={fabricSrcSet(f.image)} sizes="70px" alt="" />{f.name.replace('Lead Chine','Lead Chiné')}</LocalizedLink>)}</div>
            <LocalizedLink className="home-text-link" to="/fabric-library">{pt ? "Explorar materiais" : "Explore materials"} ↗</LocalizedLink>
          </div>
        </section>

        <section className="home-categories showroom-pair" aria-labelledby="visit-title">
          <div className="home-section-heading">
            <h2 id="visit-title" className="ff">Showrooms</h2>
            <LocalizedLink className="home-text-link fs" to="/about">{pt ? "Moradas e horários" : "Locations and hours"} <span aria-hidden="true">↗</span></LocalizedLink>
          </div>
          <div className="home-category-grid">
            {SHOWROOMS.map(room => {
              const quinta = room.key === "quinta-do-lago";
              return (
                <a className="home-category" key={room.key} href={room.maps} target="_blank" rel="noopener noreferrer"
                  aria-label={(pt ? "Obter direções para " : "Directions to ") + room.name}>
                  <span className="home-category-image">
                    <img className={quinta ? undefined : "almancil-front"} src={(quinta ? showroom : almancil).src}
                      srcSet={(quinta ? showroom : almancil).srcSet} sizes="(max-width: 700px) 100vw, 48vw" alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="home-category-name">{room.name}<span aria-hidden="true">↗</span></span>
                </a>
              );
            })}
          </div>
        </section>
      </main>
    </Layout>
  );
}
