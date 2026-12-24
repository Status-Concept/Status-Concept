import { useLocation } from "react-router-dom";
import { getLangFromPath } from "../utils/language";
import { useState } from "react";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { glatzProducts } from "../data/glatzProducts";
import catWoodImg from "../assets/images/glatz/type-wood.webp";
import catCentreImg from "../assets/images/glatz/type-centre.webp";
import catSidemastImg from "../assets/images/glatz/type-sidemast.webp";
import catVitaImg from "../assets/images/glatz/type-vita.webp";
import catWindproofImg from "../assets/images/glatz/type-windproof.webp";
import catGiantImg from "../assets/images/glatz/type-giant.webp";
import { limitPageItems } from "../config/contentLimits";
import { withDisplayOverride } from "../data/displayOverrides";
import { routableProducts } from "../data/productCatalog";
import { catalogueName } from "../utils/catalogueName";
import { productSrcSet } from "../utils/imageVariants";

const heroImg = "/product-images/glatz/vita-sfera/02.webp";
const byId = Object.fromEntries(glatzProducts.map((p) => [p.id, withDisplayOverride(p)]));
// Models without a product page keep their card and lead to the showroom.
const publishedIds = new Set(routableProducts.map((p) => p.id));
const publishedFirst = (models) => [...models].sort((a, b) => publishedIds.has(b) - publishedIds.has(a));

const CATEGORIES = [
  { key: "sidemast", label: "Side-Mast Parasols", sub: "Garden parasols", img: catSidemastImg,
    blurb: "Cantilever shade that floats above the furniture: move freely beneath the canopy.",
    models: ["glatz-sunwing-casa", "glatz-sombrano-s-plus", "glatz-pendalex-p-plus", "glatz-ambiente-nova", "glatz-fortano", "glatz-vita-sfera"] },
  { key: "centre", label: "Aluminium Centre-Pole", sub: "Garden parasols", img: catCentreImg,
    blurb: "The everyday classics: precise, convenient and made for dining tables and terraces.",
    models: ["glatz-alu-twist", "glatz-alu-smart", "glatz-vita-torna", "glatz-vita-piana"] },
  { key: "wood", label: "Wood & Wood Look", sub: "Garden parasols", img: catWoodImg,
    blurb: "Warm, natural elegance: from precious timber to wind-resistant wood-look frames.",
    models: ["glatz-piazza", "glatz-teakwood", "glatz-alexo"] },
  { key: "vita", label: "VITA® Line", sub: "Design line", img: catVitaImg,
    blurb: "Glatz's design line: minimalist forms with fully resolved ergonomics.",
    models: ["glatz-vita-torna", "glatz-vita-piana", "glatz-vita-sfera"] },
  { key: "windproof", label: "Windproof Parasols", sub: "Contract line", img: catWindproofImg,
    blurb: "Engineered for exposed coastal terraces, restaurants and beach clubs.",
    models: ["glatz-fortano", "glatz-fortino-pro", "glatz-fortello-led", "glatz-fortello-pro", "glatz-fortero-pro"] },
  { key: "giant", label: "Giant Parasols", sub: "Contract line", img: catGiantImg,
    blurb: "Large-format Swiss shading for hotels, events and grand gatherings.",
    models: ["glatz-castello-pro", "glatz-palazzo-style", "glatz-palazzo-noblesse", "glatz-palazzo-royal"] },
];

const WHY = [
  { n: "1895", l: "Year Glatz was founded in Switzerland" },
  { n: String(glatzProducts.length), l: "Parasol models" },
  { n: "20,000+", l: "Possible combinations" },
  { n: ">98%", l: "UV filtered: SPF 50 equivalent" },
];

const FABRICS = [
  { cls: "Class 5", mat: "100% polyacrylic · 300 g/m²", light: "350–700 sunny days", note: "Glatz recommends" },
  { cls: "Class 4", mat: "100% polyester staple fibre · 250 g/m²", light: "min. 350 days", note: "" },
  { cls: "Class 2", mat: "100% polyester · 220 g/m²", light: "80–160 days", note: "" },
];

const STATUS_CONCEPT_GLATZ = () => {
  const pt = getLangFromPath(useLocation().pathname) === "pt";
  const { S } = useScrollAnimation();
  const [activeCat, setActiveCat] = useState("sidemast");
  const current = CATEGORIES.find((c) => c.key === activeCat);
  const visibleModels = limitPageItems(publishedFirst(current.models));

  return (
    <Layout>
      <main>
      {/* HERO */}
      <section className="rd-page-hero">
        <img
          className="rd-hero-img"
          src={heroImg}
          srcSet={productSrcSet(heroImg)}
          sizes="(max-width: 760px) 150vw, 100vw"
          alt={pt ? "Chapéu de sol Glatz num terraço" : "Glatz parasol on a terrace"}
          style={{ objectPosition: "center 57%" }}
        />
      </section>
      <div className="rd-page-head">
        <span className="rd-kicker fs">Official Glatz partner · Swiss made since 1895</span>
        <h1 className="rd-title ff">Glatz Parasols</h1>
        <LocalizedLink className="statvs-text-link" to="/products?cat=shade">{pt ? 'Todas as soluções de sombra' : 'All shade solutions'} ↗</LocalizedLink>
        <p className="rd-lede fs">{pt ? 'Compare formatos, dimensões e posições do mastro para dar sombra à mesa ou à zona de estar.' : 'Compare canopy sizes, shapes and mast positions for shade over a dining table or seating area.'}</p>
      </div>

      {/* INTRO STATEMENT */}
      <section id="glatz-intro" data-animate style={{ padding: "clamp(48px, 5vw, 68px) clamp(20px, 4vw, 48px)", textAlign: "center", ...S("glatz-intro") }}>
        <div className="la" style={{ margin: "0 auto 18px" }} />
        <p className="ff" style={{ fontSize: "clamp(18px, 2vw, 25px)", fontWeight: 300, lineHeight: 1.4, maxWidth: 680, margin: "0 auto", color: "var(--stone-l)" }}>
          Every Glatz parasol is designed and engineered in Switzerland. Production and assembly under one roof, every detail optimised for ergonomics, every model proven in the wind tunnel.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 24, flexWrap: "wrap" }}>
          <span className="mb">SWISSMADE</span><span className="mb">Wind-Tunnel Tested</span><span className="mb">UV Protection SPF 50</span><span className="mb">PFAS-Free Fabrics</span>
        </div>
      </section>

      {/* CATEGORY TILES — Glatz's flyout method */}
      <section id="glatz-cats" data-animate style={{ padding: "0 clamp(20px, 4vw, 48px) 28px", ...S("glatz-cats") }}>
        <div className="glatz-category-rail">
          {CATEGORIES.map((c) => (
            <button className="glatz-category-tile" key={c.key} type="button" aria-pressed={activeCat === c.key} onClick={() => setActiveCat(c.key)}>
              <img src={c.img} alt="" width="720" height="540" />
              <span className="fs glatz-category-line">{c.sub}</span>
              <span className="ff glatz-category-name">{c.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ACTIVE CATEGORY — MODEL SHOWCASE */}
      <section style={{ padding: "clamp(44px, 5vw, 64px) clamp(20px, 4vw, 48px) var(--section-padding)", background: "var(--cream-w)", borderTop: "1px solid var(--sand-l)", borderBottom: "1px solid var(--sand-l)" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <span className="fs sl">{current.sub}</span>
            <h2 className="ff" style={{ fontSize: "clamp(28px,3.6vw,44px)", fontWeight: 300, marginTop: 12, letterSpacing: "-0.01em" }}>{current.label}</h2>
            <p className="fs" style={{ fontSize: 14, color: "var(--sand-d)", maxWidth: 520, margin: "16px auto 0", lineHeight: 1.7, fontWeight: 300 }}>{current.blurb}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 20 }}>
            {visibleModels.map((id) => {
              const p = byId[id];
              if (!p) return null;
              const name = catalogueName(p.name);
              return (
                <article key={id} className="rd-product-card" style={{ background: "#fff", borderRadius: 4, overflow: "hidden", border: "1px solid var(--sand-l)" }}>
                  <div className="glatz-model-media">
                    {p.tag && <span className={`tag ${p.tag === "New" ? "tag-new" : "tag-popular"}`} style={{ position: "absolute", top: 12, left: 12 }}>{p.tag}</span>}
                    <img className="glatz-model-image" src={p.img} srcSet={productSrcSet(p.img)} sizes="(max-width: 600px) 92vw, 420px" loading="lazy" decoding="async" alt={name} />
                  </div>
                  <div style={{ padding: "18px 20px 20px", borderTop: "1px solid var(--sand-l)" }}>
                    <h3 className="ff" style={{ fontSize: 19, fontWeight: 400, marginBottom: 6 }}>{publishedIds.has(id)
                      ? <LocalizedLink className="rd-card-link" data-no-translate to={`/product/${id}`}>{name}</LocalizedLink>
                      : <span data-no-translate>{name}</span>}</h3>
                    <p className="fs" style={{ fontSize: 12.5, color: "var(--sand-d)", lineHeight: 1.6, fontWeight: 300, marginBottom: 12 }}>{p.desc}</p>
                    <span className="fs" style={{ fontSize: 12, letterSpacing: 2.5, textTransform: "uppercase", color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: 8 }}>
                      {publishedIds.has(id) ? "Discover" : (
                        <LocalizedLink className="rd-card-link" data-no-translate to={"/contact?enquiry=1&product=" + encodeURIComponent(name)}>
                          {pt ? "Perguntar ao showroom" : "Ask the showroom"}
                        </LocalizedLink>
                      )} <span style={{ display: "inline-block", width: 18, height: 1, background: "var(--gold)" }} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY GLATZ */}
      <section id="glatz-why" data-animate style={{ padding: "var(--section-padding) 48px", textAlign: "center", ...S("glatz-why") }}>
        <span className="fs sl">Why Glatz</span>
        <h2 className="ff" style={{ fontSize: "clamp(28px,3.6vw,44px)", fontWeight: 300, marginTop: 12, marginBottom: 48, letterSpacing: "-0.01em" }}>Swiss shade engineering</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 32, maxWidth: 1100, margin: "0 auto" }}>
          {WHY.map((s) => (
            <div key={s.l}>
              <div className="ff" style={{ fontSize: "clamp(34px,4vw,52px)", fontWeight: 300, color: "var(--gold)" }}>{s.n}</div>
              <div className="fs" style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: "var(--sand-d)", marginTop: 10 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FABRICS */}
      <section id="glatz-fabrics" data-animate style={{ padding: "var(--section-padding) 48px", background: "var(--stone)", color: "#fff", ...S("glatz-fabrics") }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center" }}>
          <span className="fs sl" style={{ color: "var(--gold-l)" }}>Made to measure</span>
          <h2 className="ff" style={{ fontSize: "clamp(28px,3.6vw,44px)", fontWeight: 300, marginTop: 12, marginBottom: 18, letterSpacing: "-0.01em" }}>70 colours. Three fabric qualities.</h2>
          <p className="fs" style={{ fontSize: 14, color: "rgba(255,255,255,.65)", maxWidth: 620, margin: "0 auto 44px", lineHeight: 1.8, fontWeight: 300 }}>
            From the "Morning Light" and "Sunset Glow" ranges. Every canopy filters more than 98% of UV rays, in every class. Choose your size, shape, frame finish and colour: over 20,000 combinations, configured with our team in the showroom.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            {FABRICS.map((f) => (
              <div key={f.cls} style={{ border: "1px solid rgba(255,255,255,.14)", borderRadius: 4, padding: "26px 22px", textAlign: "left", background: "rgba(255,255,255,.03)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
                  <span className="ff" style={{ fontSize: 21, fontWeight: 400 }}>{f.cls}</span>
                  {f.note && <span className="fs" style={{ fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--gold-l)" }}>{f.note}</span>}
                </div>
                <div className="fs" style={{ fontSize: 12.5, color: "rgba(255,255,255,.6)", lineHeight: 1.8, fontWeight: 300 }}>
                  {f.mat}<br />Colour-fast for {f.light}<br />UV protection &gt;98%
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "var(--section-padding) 48px", textAlign: "center" }}>
        <span className="fs sl">See them in the Algarve sun</span>
        <h2 className="ff" style={{ fontSize: "clamp(28px,3.6vw,44px)", fontWeight: 300, marginTop: 12, marginBottom: 20, letterSpacing: "-0.01em" }}>Configure your Glatz with us</h2>
        <p className="fs" style={{ fontSize: 14, color: "var(--sand-d)", maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.7, fontWeight: 300 }}>
          As a direct Glatz supplier we help you choose, deliver and install your parasol.
        </p>
        <p className="fs" style={{ fontSize: 14, margin: "-18px auto 36px" }}>
          <LocalizedLink to="/after-care" className="statvs-text-link">See our care advice</LocalizedLink>
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <LocalizedLink className="cb cg" to="/contact">Request a proposal</LocalizedLink>
          <LocalizedLink className="cb cd" to="/products?cat=shade">Browse all shade</LocalizedLink>
        </div>
      </section>
      </main>
    </Layout>
  );
};

export default STATUS_CONCEPT_GLATZ;
