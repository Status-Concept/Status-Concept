import StreetAddress from '../components/StreetAddress'
import NewTab from '../components/NewTab'
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { useLocation } from "react-router-dom";
import { SHOWROOMS, HOURS } from "../data/showrooms";
import { FURNITURE_PIECES } from "../data/catalogueFacts";
import { DeliveryAndCare, ShowroomInside } from "../components/ShowroomFacts";
import { SHOWROOM_FACTS } from "../data/showroomFacts";
import { projectPath, visitPath } from "../utils/enquiryPath";
import { getLangFromPath } from "../utils/language";
import { quintaFromAbove, showroomPhotos } from "../data/showroomPhotos";

const ABOUT_PAGE = () => {
  const pt = getLangFromPath(useLocation().pathname) === "pt";

  const timeline = [
    { year: "2013", title: "The beginning", desc: "STATVS starts in the Algarve with one idea: good outdoor furniture, and help in choosing it." },
    { year: "2016", title: "More makers", desc: "We start working with more European makers, so there are more finishes, fabrics and modular sofas to choose from." },
    { year: "2019", title: "The showroom comes first", desc: "Clients can try the furniture in the showroom before they choose." },
    { year: "2022", title: "Advice on care", desc: "We begin to advise customers on caring for furniture near the sea." },
    { year: "Today", title: "Six categories, two showrooms", desc: "In Quinta do Lago and Almancil you will find lounge and dining furniture, coffee and side tables, sun loungers, parasols and outdoor kitchens." },
  ];

  const stats = [
    { value: pt ? "Desde 2013" : "Since 2013", label: "Outdoor furniture in the Algarve" },
    { value: String(SHOWROOMS.length), label: "Algarve showrooms" },
    { value: String(FURNITURE_PIECES), label: "Furniture pieces in the catalogue" },
  ];

  const values = [
    { num: "01", title: "Made for outdoors", desc: "We choose each fabric, frame and finish for outdoor use." },
    { num: "02", title: "Try before you choose", desc: "Sit down, compare sizes and see the finishes in person before you decide." },
    { num: "03", title: "Simple design", desc: "We look for pieces with clean lines that sit well in the houses of the Algarve." },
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
              <img {...showroomPhotos[showroom.key]} sizes={showroom.key === "almancil" ? "(max-width: 760px) 150vw, 75vw" : "(max-width: 760px) 100vw, 48vw"} alt={`Showroom ${showroom.name}`} loading={index ? "lazy" : "eager"} decoding="async"
                style={index ? { objectPosition: "82% 50%" } : undefined} />
              <h2>{showroom.name}</h2>
              <address><StreetAddress>{showroom.address}</StreetAddress></address>
              <a href={`tel:${showroom.phone.replaceAll(" ", "")}`}>{showroom.phone}</a>
              <LocalizedLink className="statvs-text-link" to={visitPath({ showroom: showroom.key })}>{pt ? "Visitar um showroom" : "Visit a showroom"}<span className="sr-only">: {showroom.name}</span> <span aria-hidden="true">→</span></LocalizedLink>
              <a href={showroom.maps} target="_blank" rel="noopener noreferrer">{pt ? "Como chegar" : "Get directions"}<span className="sr-only">: {showroom.name}</span> <NewTab /></a>
              <ShowroomInside inside={SHOWROOM_FACTS.showrooms[showroom.key]} name={showroom.name} pt={pt} />
            </article>
          ))}
        </div>
        <p className="statvs-showroom-hours">{pt ? "Segunda a sábado" : HOURS[0].label} · {HOURS[0].value} <span>{pt ? "Domingo: encerrado" : `${HOURS[1].label}: ${HOURS[1].value}`}</span></p>
      </section>

      <section className="statvs-frame statvs-showroom-since" aria-labelledby="since-title" data-no-translate>
        <div>
          <h2 id="since-title">{pt ? "Desde 2013 no Algarve" : "In the Algarve since 2013"}</h2>
          <p>{pt ? "Na Quinta do Lago e em Almancil, ajudamos a escolher mobiliário, sombra e cozinhas para o exterior. Comece por uma planta ou uma fotografia do espaço." : "In Quinta do Lago and Almancil, we help you choose furniture, shade and kitchens for outdoor spaces. A floor plan or a photograph of your terrace is a good starting point."}</p>
          <ul>
          <li>{pt ? "Arquitetos e decoradores: enviem-nos a planta do terraço e vemos em conjunto as peças, os acabamentos e as medidas." : "Architects and interior designers: send us the plan of the terrace, and we go through pieces, finishes and measurements together."} <LocalizedLink className="statvs-text-link" to={projectPath("design")}>{pt ? "Falar de um projeto" : "Talk about a project"} <span aria-hidden="true">→</span></LocalizedLink></li>
          <li>{pt ? "Hotéis e restaurantes: digam-nos como é o espaço e quantas pessoas recebe, e ajudamos a escolher o mobiliário e a sombra." : "Hotels and restaurants: tell us about the space and how many people it seats, and we help you choose the furniture and the shade."} <LocalizedLink className="statvs-text-link" to={projectPath("hospitality")}>{pt ? "Falar do seu espaço" : "Talk about your space"} <span aria-hidden="true">→</span></LocalizedLink></li>
          </ul>
        </div>
        <img {...quintaFromAbove} sizes="(max-width: 760px) 100vw, 48vw" loading="lazy" decoding="async" width="1440" height="808" alt={pt ? "O showroom da Quinta do Lago visto de cima" : "The Quinta do Lago showroom from above"} />
      </section>

      <DeliveryAndCare delivery={SHOWROOM_FACTS.delivery} pt={pt} />

      <details className="statvs-showroom-story">
        <summary className="statvs-frame">{pt ? "Conhecer a história da STATVS" : "Explore the STATVS story"}</summary>
      <section className="rd-section alt">
        <div className="rd-section-head">
          <div>
            <span className="rd-kicker fs">Timeline</span>
            <h2 className="ff">From one idea to two showrooms</h2>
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
