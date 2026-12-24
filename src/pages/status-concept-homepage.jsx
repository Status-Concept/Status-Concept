import { newTabNote } from '../utils/newTabNote'
import { heroImages } from "../data/homeHero";
import { showroomPhotos } from "../data/showroomPhotos";
import CollectionFilm from "../components/CollectionFilm";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { getLangFromPath } from "../utils/language";
import { fabricSrcSet, productSrcSet } from "../utils/imageVariants";
import { SHOWROOMS } from "../data/showrooms";
import { visitPath } from "../utils/enquiryPath";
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
const bella = photograph("bella");
const { 'quinta-do-lago': showroom, almancil } = showroomPhotos;

const categories = [
  { key: "lounge", title: "Lounge", image: berlin.src, photo: berlin },
  { key: "dining", title: "Dining", image: dining.src, photo: dining },
  { key: "sunlounger", title: "Sun loungers", image: "/product-images/catalog/gibraltar/01.webp", position: "42% center" },
  { key: "tables", title: "Coffee & side tables", image: bella.src, photo: bella, position: "62% center" },
  { key: "shade", title: "Shade solutions", image: "/product-images/glatz/sombrano-s-plus/08.webp" },
  { key: "kitchen", title: "Outdoor kitchens", image: kitchenHero.src, photo: kitchenHero },
];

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
                style={{ "--portrait-position": image.portraitPosition }}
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
            <LocalizedLink className="terrace-visit" to={visitPath()}>{pt ? "Visitar um showroom" : "Visit a showroom"}</LocalizedLink>
          </div>
          <div className="home-hero-gallery" data-playing={playing} role="group" aria-label={pt ? "Controlos da galeria" : "Slideshow controls"}>
            {heroImages[heroSlide].pieces.map(([name, address]) => <LocalizedLink key={address} className="scene-title" data-no-translate to={address}>{name} <span aria-hidden="true">→</span></LocalizedLink>)}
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
                aria-label={pt ? `Ver fotografia ${index + 1}` : `View photo ${index + 1}`}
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
            <LocalizedLink className="home-text-link fs" to="/products">View all products <span aria-hidden="true">→</span></LocalizedLink>
          </div>
          <div className="home-category-grid">
            {categories.map((category) => (
              <LocalizedLink key={category.key} className="home-category" to={`/products?cat=${category.key}`}>
                <span className="home-category-image"><img src={category.image} srcSet={category.photo?.srcSet || productSrcSet(category.image)} sizes="(max-width: 700px) 100vw, 56vw" style={category.position && { objectPosition: category.position }} alt="" loading="lazy" decoding="async" /></span>
                <span className="home-category-name">{category.title}<span aria-hidden="true">→</span></span>
              </LocalizedLink>
            ))}
          </div>
        </section>

        <section className="terrace-feature" aria-labelledby="materials-title" data-no-translate>
          <CollectionFilm pt={pt} />
          <div>
            <h2 id="materials-title">{pt ? "Tecidos para o Oxford" : "Fabrics for Oxford"}</h2>
            <div className="terrace-samples">{fabrics.filter(f => fabricOptionsByModel.oxford.includes(f.name)).map(f => <LocalizedLink key={f.code} to={'/product/oxford-modular-sofa?fabric='+f.code}><img loading="lazy" width="70" height="48" src={f.image} srcSet={fabricSrcSet(f.image)} sizes="70px" alt="" />{f.name.replace('Lead Chine','Lead Chiné')}</LocalizedLink>)}</div>
            <LocalizedLink className="home-text-link" to="/fabric-library">{pt ? "Explorar materiais" : "Explore materials"} <span aria-hidden="true">→</span></LocalizedLink>
          </div>
        </section>

        <section className="home-categories showroom-pair" aria-labelledby="visit-title">
          <div className="home-section-heading">
            <h2 id="visit-title" className="ff">Showrooms</h2>
            <LocalizedLink className="home-text-link fs" to="/about">{pt ? "Moradas e horários" : "Locations and hours"} <span aria-hidden="true">→</span></LocalizedLink>
          </div>
          <p className="home-since fs" data-no-translate>{pt ? "No Algarve desde 2013, com dois showrooms." : "In the Algarve since 2013, with two showrooms."}</p>
          <div className="home-category-grid">
            {SHOWROOMS.map(room => {
              const quinta = room.key === "quinta-do-lago";
              return (
                <a className="home-category" key={room.key} href={room.maps} target="_blank" rel="noopener noreferrer"
                  aria-label={(pt ? `Como chegar ${room.toPt} ` : `Directions to ${room.name} `) + newTabNote(pt)}>
                  <span className="home-category-image">
                    <img className={quinta ? undefined : "almancil-front"} src={(quinta ? showroom : almancil).src}
                      srcSet={(quinta ? showroom : almancil).srcSet} sizes={quinta ? "(max-width: 700px) 100vw, 60vw" : "(max-width: 700px) 190vw, (max-width: 919px) 100vw, 80vw"} alt="" loading="lazy" decoding="async" />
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
