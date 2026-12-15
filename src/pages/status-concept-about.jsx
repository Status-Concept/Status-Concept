import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { useLocation } from "react-router-dom";
import { SHOWROOMS, HOURS } from "../data/showrooms";
import { getLangFromPath } from "../utils/language";
const showroomQuintaImg = "/photography/showroom-quinta-1440.webp";
import whyStatusImg from "../assets/images/why-status.jpg";

const ABOUT_PAGE = () => {
  const pt = getLangFromPath(useLocation().pathname) === "pt";

  const timeline = [
    { year: "2013", title: "The first outdoor vision", desc: "Statvs begins with a focused idea: bring high-quality outdoor furniture to the Algarve with proper guidance, materials and service." },
    { year: "2016", title: "A stronger supplier network", desc: "Partnerships expand across premium European manufacturers, giving clients more choice in finishes, fabrics and modular systems." },
    { year: "2019", title: "Showroom experience", desc: "The showroom model becomes central, allowing clients to see scale, comfort and material quality before choosing their outdoor setting." },
    { year: "2022", title: "After care becomes essential", desc: "Seasonal valet and furniture care services are formalised to protect pieces from coastal sun, humidity and winter storage cycles." },
    { year: "Present", title: "Complete outdoor living", desc: "The offer now covers furniture, shade, kitchens, decor and project support for the Algarve's most demanding homes." },
  ];

  const stats = [
    { value: "10+", label: "Years of outdoor experience" },
    { value: "2", label: "Algarve showrooms" },
    { value: "76+", label: "Furniture pieces" },
    { value: "5", label: "Core service areas" },
  ];

  const values = [
    { num: "01", title: "Material honesty", desc: "Every fabric, frame and finish is chosen because it performs outdoors, not because it photographs well for one season." },
    { num: "02", title: "Showroom-led decisions", desc: "Clients can test proportions, comfort and finishes in person before committing to a complete outdoor setting." },
    { num: "03", title: "Design without excess", desc: "The aim is quiet luxury: pieces that feel composed, durable and natural within Algarve architecture." },
    { num: "04", title: "Care after delivery", desc: "Maintenance, valet care and practical guidance help the furniture keep its value over years of use." },
  ];

  const partners = ["Sunbrella", "Glatz", "Interpon", "Premium Aluminium", "Outdoor Kitchens", "Custom Upholstery"];

  return (
    <Layout>
      <section className="statvs-showrooms statvs-frame" aria-labelledby="statvs-showrooms-title" data-no-translate>
        <div className="statvs-section-heading">
          <div>
            <h1 id="statvs-showrooms-title">{pt ? "Showrooms no Algarve" : "Algarve showrooms"}</h1>
            <p>{pt ? "Traga as medidas do terraço, experimente os sofás e compare tecidos à luz natural." : "Take a seat, compare fabrics in daylight and bring your terrace measurements."}</p>
          </div>
          <LocalizedLink to="/contact" className="statvs-text-link">{pt ? "Falar com a equipa" : "Talk to our team"}</LocalizedLink>
        </div>
        <div className="statvs-showroom-grid">
          {SHOWROOMS.map((showroom, index) => (
            <article key={showroom.key}>
              <img src={index ? "/photography/showroom-almancil-original-clean-1440.webp" : showroomQuintaImg} alt={`Showroom ${showroom.name}`} loading={index ? "lazy" : "eager"} decoding="async" />
              <h2>{showroom.name}</h2>
              <address>{showroom.address}</address>
              <a href={`tel:${showroom.phone.replaceAll(" ", "")}`}>{showroom.phone}</a>
              <LocalizedLink className="statvs-text-link" to={'/contact?showroom=' + showroom.key}>{pt ? "Planear visita" : "Plan a visit"} ↗</LocalizedLink>
              <a href={showroom.maps} target="_blank" rel="noopener noreferrer">{pt ? "Obter direções" : "Get directions"}</a>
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
          <img src={whyStatusImg} alt="Statvs outdoor lounge furniture on an Algarve terrace" style={{ width: "100%", borderRadius: 2 }} />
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

      <section className="rd-partner-marquee" aria-label="Partners">
        <div className="rd-partner-track">
          {partners.map((partner) => (
            <span key={partner} className="fs">{partner}</span>
          ))}
        </div>
      </section>
      </details>

      <section className="rd-section" style={{ textAlign: "center" }}>
        <span className="rd-kicker fs">Visit us</span>
        <h2 className="ff" style={{ fontSize: "clamp(30px, 4vw, 44px)", fontWeight: 300, margin: "10px 0 18px" }}>Experience the materials in person</h2>
        <p className="rd-lede fs" style={{ margin: "0 auto 30px" }}>The easiest way to choose outdoor furniture well is to sit in it, touch the materials and see the scale beside real settings.</p>
        <LocalizedLink className="cb cg" to="/contact">Plan showroom visit</LocalizedLink>
      </section>
    </Layout>
  );
};

export default ABOUT_PAGE;
