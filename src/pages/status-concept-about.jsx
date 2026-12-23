import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { useLocation } from "react-router-dom";
import { SHOWROOMS, HOURS } from "../data/showrooms";
import { FURNITURE_PIECES } from "../data/catalogueFacts";
import { getLangFromPath } from "../utils/language";
const showroomQuintaImg = "/photography/showroom-quinta-1440.webp";
import whyStatusImg from "../assets/images/why-status.jpg";

const ABOUT_PAGE = () => {
  const pt = getLangFromPath(useLocation().pathname) === "pt";

  const timeline = [
    { year: "2013", title: "The first outdoor vision", desc: "STATVS begins with a focused idea: bring high-quality outdoor furniture to the Algarve with proper guidance, materials and service." },
    { year: "2016", title: "A stronger supplier network", desc: "Partnerships expand across premium European manufacturers, giving clients more choice in finishes, fabrics and modular systems." },
    { year: "2019", title: "Showroom experience", desc: "The showroom model becomes central, allowing clients to see scale, comfort and material quality before choosing their outdoor setting." },
    { year: "2022", title: "Advice on care", desc: "We begin to advise customers on caring for furniture near the sea." },
    { year: "Present", title: "Complete outdoor living", desc: "The offer now covers furniture, shade, kitchens, decor and project support for the Algarve's most demanding homes." },
  ];

  const stats = [
    { value: pt ? "Desde 2013" : "Since 2013", label: "Outdoor furniture in the Algarve" },
    { value: String(SHOWROOMS.length), label: "Algarve showrooms" },
    { value: String(FURNITURE_PIECES), label: "Furniture pieces in the catalogue" },
  ];

  const values = [
    { num: "01", title: "Material honesty", desc: "Every fabric, frame and finish is chosen because it performs outdoors, not because it photographs well for one season." },
    { num: "02", title: "Showroom-led decisions", desc: "Clients can test proportions, comfort and finishes in person before committing to a complete outdoor setting." },
    { num: "03", title: "Design without excess", desc: "The aim is quiet luxury: pieces that feel composed, durable and natural within Algarve architecture." },
    { num: "04", title: "Care after delivery", desc: "Our team advises you on cleaning, maintenance and winter storage for each material." },
  ];

  const partners = ["Glatz", "Draco Grills", "Sunbrella", "Interpon"];

  return (
    <Layout>
      <main>
      <section className="statvs-showrooms statvs-frame" aria-labelledby="statvs-showrooms-title" data-no-translate>
        <div className="statvs-section-heading">
          <div>
            <h1 id="statvs-showrooms-title">{pt ? "Showrooms no Algarve" : "Algarve showrooms"}</h1>
          </div>
          <LocalizedLink to="/contact" className="statvs-text-link">{pt ? "Falar com a equipa" : "Talk to our team"}</LocalizedLink>
        </div>
        <div className="statvs-showroom-grid">
          {SHOWROOMS.map((showroom, index) => (
            <article key={showroom.key}>
              <img src={index ? "/photography/showroom-almancil-original-clean-1440.webp" : showroomQuintaImg} alt={`Showroom ${showroom.name}`} loading={index ? "lazy" : "eager"} decoding="async"
                style={index ? { objectPosition: "82% 50%" } : undefined} />
              <h2>{showroom.name}</h2>
              <address>{showroom.address}</address>
              <a href={`tel:${showroom.phone.replaceAll(" ", "")}`}>{showroom.phone}</a>
              <LocalizedLink className="statvs-text-link" to={'/contact?showroom=' + showroom.key}>{pt ? "Visitar um showroom" : "Visit a showroom"} ↗</LocalizedLink>
              <a href={showroom.maps} target="_blank" rel="noopener noreferrer">{pt ? "Como chegar" : "Get directions"}</a>
            </article>
          ))}
        </div>
        <p className="statvs-showroom-hours">{pt ? "Segunda a sábado" : HOURS[0].label} · {HOURS[0].value} <span>{pt ? "Domingo: encerrado" : `${HOURS[1].label}: ${HOURS[1].value}`}</span></p>
      </section>

      <details className="statvs-showroom-story">
        <summary className="statvs-frame">{pt ? "Conhecer a história da STATVS" : "Explore the STATVS story"}</summary>
      <section className="rd-section">
        <div className="rd-section-head">
          <div>
            <span className="rd-kicker fs">Our story</span>
            <h2 className="ff">{pt ? "Desde 2013 no Algarve" : "In the Algarve since 2013"}</h2>
          </div>
        </div>
        <div className="rd-story-grid">
          <p className="rd-lede fs">
            {pt ? "Na Quinta do Lago e em Almancil, ajudamos a escolher mobiliário, sombra e cozinhas para o exterior. Comece por uma planta ou uma fotografia do espaço." : "In Quinta do Lago and Almancil, we help you choose furniture, shade and kitchens for outdoor spaces. A floor plan or a photograph of your terrace is a good starting point."}
          </p>
          <img src={whyStatusImg} alt={pt ? "Mobiliário lounge STATVS num terraço do Algarve" : "STATVS outdoor lounge furniture on an Algarve terrace"} style={{ width: "100%", borderRadius: 2 }} />
        </div>
      </section>

      <section className="rd-section alt">
        <div className="rd-section-head">
          <div>
            <span className="rd-kicker fs">Timeline</span>
            <h2 className="ff">From one idea to complete outdoor living</h2>
          </div>
        </div>
        <div className="rd-about-timeline">
          {timeline.map((item) => (
            <article key={item.year} className="rd-timeline-row">
              <strong className="rd-timeline-year ff">{item.year}</strong>
              <div>
                <h3 className="ff" style={{ fontSize: 25, fontWeight: 400, marginBottom: 8 }}>{item.title}</h3>
                <p className="fs rd-lede" style={{ fontSize: 14 }}>{item.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rd-section">
        <div className="rd-stats-grid">
          {stats.map((stat) => (
            <article key={stat.label} className="rd-stat-card">
              <strong className="ff">{stat.value}</strong>
              <span className="fs rd-kicker">{stat.label}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="rd-section alt">
        <div className="rd-section-head">
          <div>
            <span className="rd-kicker fs">Values</span>
            <h2 className="ff">How we choose and deliver</h2>
          </div>
        </div>
        <div className="rd-values-list">
          {values.map((value) => (
            <article key={value.num} className="rd-value-row">
              <b className="ff">{value.num}</b>
              <div>
                <h3 className="ff" style={{ fontSize: 24, fontWeight: 400, marginBottom: 8 }}>{value.title}</h3>
                <p className="fs rd-lede" style={{ fontSize: 13 }}>{value.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rd-partner-marquee" data-no-translate aria-labelledby="partners-title">
        <h2 id="partners-title" className="rd-kicker fs">{pt ? "Marcas e materiais com que trabalhamos" : "Brands and materials we work with"}</h2>
        <div className="rd-partner-track">
          {partners.map((partner) => (
            <span key={partner} className="fs">{partner}</span>
          ))}
        </div>
      </section>
      </details>
      </main>
    </Layout>
  );
};

export default ABOUT_PAGE;
