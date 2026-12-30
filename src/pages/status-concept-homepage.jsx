import { newTabNote } from '../utils/newTabNote'
import { heroImages } from "../data/homeHero";
import { homeShowroomPhotos } from "../data/showroomPhotos";
import CollectionFilm from "../components/CollectionFilm";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { getLangFromPath } from "../utils/language";
import { photographySrcSet, productSrcSet } from "../utils/imageVariants";
import { SHOWROOMS } from "../data/showrooms";
import { visitPath } from "../utils/enquiryPath";

// Shade shows a photograph; the others were made for the categories: scripts/import-category-photography.mjs.
const picture = name => ({ image: `/photography/${name}-1440.webp`, photo: { srcSet: photographySrcSet(name) } });

const categories = [
  { key: "lounge", title: "Lounge", ...picture("category-lounge-v1") },
  { key: "dining", title: "Dining", ...picture("category-dining-v1") },
  { key: "sunlounger", title: "Sun loungers", ...picture("category-sunloungers-v2") },
  { key: "tables", title: "Coffee & side tables", ...picture("category-coffee-tables-v1") },
  { key: "shade", title: "Shade solutions", image: "/product-images/glatz/sombrano-s-plus/08.webp" },
  { key: "kitchen", title: "Outdoor kitchens", ...picture("category-kitchens-v1") },
];

function observeCatalogue(section) {
  const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (motion?.matches || !window.IntersectionObserver || !window.ResizeObserver) return;

  const notice = document.querySelector(".cookie-banner");
  const tile = section.querySelector(".home-category");
  const pending = new Set(section.querySelectorAll(".home-section-heading, .home-category"));
  let observer;
  const sizes = new ResizeObserver(measure);

  function reveal(item) {
    if (!pending.delete(item)) return;
    observer?.unobserve(item);
    item.removeAttribute("data-entering");
    if (!pending.size) finish();
  }

  function measure() {
    observer?.disconnect();
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
    const bottom = notice?.offsetHeight || 0;
    const available = window.innerHeight - header - bottom;
    // Wait for 60% of the photograph, or 60% of the usable screen in short landscape views.
    const threshold = 0.6 * Math.min(1, available / tile.offsetHeight);
    if (!(threshold > 0)) return finish();
    observer = new IntersectionObserver((entries, current) => {
      if (current !== observer) return;
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio >= threshold) reveal(target);
        else if (pending.has(target)) target.setAttribute("data-entering", "");
      }
    }, { threshold, rootMargin: `-${header}px 0px -${bottom}px 0px` });
    pending.forEach(item => observer.observe(item));
  }

  function onFocus(event) {
    reveal(event.target.closest(".home-section-heading, .home-category"));
  }

  function finish() {
    observer?.disconnect();
    sizes.disconnect();
    window.removeEventListener("resize", measure);
    section.removeEventListener("focusin", onFocus);
    motion?.removeEventListener("change", finish);
    pending.forEach(item => item.removeAttribute("data-entering"));
    pending.clear();
  }

  sizes.observe(tile);
  if (notice) sizes.observe(notice);
  window.addEventListener("resize", measure);
  section.addEventListener("focusin", onFocus);
  motion?.addEventListener("change", finish);
  return finish;
}

export default function Homepage() {
  const heroRef = useRef(null);
  const catalogueRef = useRef(null);
  const touch = useRef(null);
  const pt = getLangFromPath(useLocation().pathname) === "pt";
  const [heroSlide, setHeroSlide] = useState(0);
  // The neighbouring photographs wait until the first one is on screen, or the visitor moves on.
  const [neighboursReady, setNeighboursReady] = useState(false);
  // Whoever asked their device for less movement starts it with the button.
  const [playing, setPlaying] = useState(() => !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const showsNeighbours = (playing && neighboursReady) || heroSlide !== 0;

  useEffect(() => observeCatalogue(catalogueRef.current), []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const hero = heroRef.current;
      if (!hero || document.hidden || hero.getBoundingClientRect().bottom < 0) return;
      // Keep the link under the pointer stable while the visitor chooses a piece.
      if (hero.querySelector(".scene-title:hover") || document.querySelector('[aria-modal="true"], dialog[open]')) return;
      setHeroSlide((current) => (current + 1) % heroImages.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [playing]);

  function step(direction) {
    setPlaying(false);
    setHeroSlide(current => (current + direction + heroImages.length) % heroImages.length);
  }

  function swipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) < 52 || Math.abs(distance) < 1.5 * Math.abs(end.clientY - start.clientY)) return;
    step(distance < 0 ? 1 : -1);
  }

  return (
    <Layout>
      <main className="terrace-home home-minimal home-authentic-photography">
        <section ref={heroRef} className="home-hero"
          onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
          onTouchCancel={() => { touch.current = null; }}
          onTouchEnd={swipe}
          onKeyDown={event => {
            if (event.altKey || event.metaKey || event.ctrlKey || !event.target.matches("button")) return;
            if (event.key === "ArrowLeft") step(-1);
            if (event.key === "ArrowRight") step(1);
          }}
          aria-labelledby="home-title" aria-roledescription={pt ? "carrossel" : "carousel"} onFocus={(event) => {
          if (!event.target.matches(".home-hero-play") && event.target.matches(":focus-visible")) setPlaying(false);
        }}>
          <div className="home-hero-slides" aria-live={playing ? "off" : "polite"}>
            {heroImages.map((image, index) => (heroSlide === index || (showsNeighbours && (index === (heroSlide + 1) % heroImages.length || index === (heroSlide + heroImages.length - 1) % heroImages.length))) && (
              <img
                key={image.src}
                className={`home-hero-slide${heroSlide === index ? " is-active" : ""}`}
                style={{ "--portrait-position": image.portraitPosition, "--floor": image.floor, "--span": image.span, "--photo-ratio": image.width / image.height }}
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
          <div className="home-hero-copy">
            <h1 id="home-title" data-no-translate>{pt ? "Viver ao ar livre" : "Life outdoors"}</h1>
            <LocalizedLink className="terrace-cta" to="/products">{pt ? "Explorar mobiliário" : "Explore furniture"}</LocalizedLink>
            <div className="home-hero-gallery" role="group" aria-label={pt ? "Mobiliário na fotografia" : "Furniture in this photo"}>
              {heroImages[heroSlide].pieces.map(([name, address]) => (
                <LocalizedLink key={address} className="scene-title home-text-link" data-no-translate to={address}>
                  {pt ? "Ver " : "View "}{name}
                </LocalizedLink>
              ))}
            </div>
            <div className="home-hero-arrows">
              <button type="button" onClick={() => step(-1)} aria-label={pt ? "Fotografia anterior" : "Previous photo"}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15.5 4-8 8 8 8" /></svg>
              </button>
              <button type="button" className="home-hero-play"
                aria-keyshortcuts="ArrowLeft ArrowRight"
                onClick={() => setPlaying(current => !current)}
                aria-label={playing ? (pt ? "Pausar apresentação" : "Pause slideshow") : (pt ? "Retomar apresentação" : "Resume slideshow")}>
                <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d={playing ? "M5.5 3.5v9m5-9v9" : "m6 3.5 6 4.5-6 4.5z"} />
                </svg>
              </button>
              <button type="button" onClick={() => step(1)} aria-label={pt ? "Fotografia seguinte" : "Next photo"}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m8.5 4 8 8-8 8" /></svg>
              </button>
            </div>
          </div>
        </section>

        <section ref={catalogueRef} id="home-categories" className="home-categories" aria-labelledby="category-title">
          <div className="home-section-heading">
            <div className="catalogue-intro">
              <h2 id="category-title" className="ff" data-no-translate>{pt ? "Mobiliário de exterior" : "Outdoor furniture"}</h2>
            </div>
            <LocalizedLink className="home-text-link fs" data-no-translate to="/products">{pt ? "Ver catálogo" : "View catalogue"}</LocalizedLink>
          </div>
          <div className="home-category-grid">
            {categories.map((category) => (
              <LocalizedLink key={category.key} className="home-category" to={`/products?cat=${category.key}`}>
                <span className="home-category-image"><img src={category.image} srcSet={category.photo?.srcSet || productSrcSet(category.image)} sizes="(max-width: 700px) calc(100vw - 40px), 56vw" style={category.position && { objectPosition: category.position }} alt="" loading="lazy" decoding="async" /></span>
                <span className="home-category-name"><span>{category.title}</span><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 12h16m-7-7 7 7-7 7" /></svg></span>
              </LocalizedLink>
            ))}
          </div>
        </section>

        <section className="home-film" aria-labelledby="film-title" data-no-translate>
          <CollectionFilm pt={pt}>
            <h2 id="film-title" className="ff">{pt ? "Oxford em destaque" : "Oxford Showcase"}</h2>
          </CollectionFilm>
        </section>

        <section className="home-categories showroom-pair" aria-labelledby="visit-title">
          <div className="home-section-heading">
            <div>
              <h2 id="visit-title" className="ff">Showrooms</h2>
              <p className="home-since fs" data-no-translate>{pt ? "No Algarve desde 2013, com dois showrooms" : "In Algarve since 2013 with two showrooms"}</p>
            </div>
            <div className="visit-links">
              <LocalizedLink className="home-text-link fs terrace-visit" to={visitPath()}>{pt ? "Visitar um showroom" : "Visit a showroom"}</LocalizedLink>
              <LocalizedLink className="home-text-link fs" to="/about">{pt ? "Moradas e horários" : "Locations and hours"}</LocalizedLink>
            </div>
          </div>
          <div className="home-category-grid">
            {SHOWROOMS.map(room => {
              const quinta = room.key === "quinta-do-lago";
              return (
                <a className="home-category" key={room.key} href={room.maps} target="_blank" rel="noopener noreferrer"
                  aria-label={(pt ? `Como chegar ${room.toPt} ` : `Directions to ${room.name} `) + newTabNote(pt)}>
                  <span className="home-category-image">
                    <img className={quinta ? undefined : "almancil-display"} {...homeShowroomPhotos[room.key]}
                      sizes={quinta ? "(max-width: 700px) calc(100vw - 40px), 60vw" : "(max-width: 700px) 90vw, 45vw"} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="home-category-name">{room.name}</span>
                </a>
              );
            })}
          </div>
        </section>
      </main>
    </Layout>
  );
}
