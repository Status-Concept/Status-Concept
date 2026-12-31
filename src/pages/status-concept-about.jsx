import { useEffect } from "react";
import StreetAddress from "../components/StreetAddress";
import NewTab from "../components/NewTab";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { useLocation } from "react-router-dom";
import { SHOWROOMS, HOURS, callCost } from "../data/showrooms";
import { FURNITURE_PIECES } from "../data/catalogueFacts";
import { DeliveryAndCare, ShowroomInside } from "../components/ShowroomFacts";
import { SHOWROOM_FACTS } from "../data/showroomFacts";
import { projectPath, visitPath } from "../utils/enquiryPath";
import { getLangFromPath } from "../utils/language";
import { photographySrcSet } from "../utils/imageVariants";
import { homeShowroomPhotos, quintaFromAbove } from "../data/showroomPhotos";
import "../styles/showrooms.css";

const ABOUT_PAGE = () => {
  const { pathname, hash, key } = useLocation();
  const pt = getLangFromPath(pathname) === "pt";
  const [open, closed] = HOURS.map(({ days, hours }) => [days[pt ? 1 : 0], hours[pt ? 1 : 0]]);

  // The two photographs share a row on desktop. Focus identifies the chosen
  // showroom there and puts its directions first in the tab order on every screen.
  useEffect(() => {
    const showroom = SHOWROOMS.find(room => hash === `#${room.key}`);
    if (!showroom) return;
    const panel = document.getElementById(showroom.key);
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView?.({
      block: "start",
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [hash, key]);

  const timeline = [
    { year: "2013", title: "The beginning", desc: "STATVS started in the Algarve with one idea: good outdoor furniture, and help in choosing it." },
    { year: "2016", title: "More makers", desc: "We started working with more European makers, so there were more finishes, fabrics and modular sofas to choose from." },
    { year: "2019", title: "The showroom comes first", desc: "Clients could try the furniture in the showroom before they chose." },
    { year: "2022", title: "Advice on care", desc: "We began to advise customers on caring for furniture near the sea." },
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
      <section className="statvs-showrooms" aria-labelledby="statvs-showrooms-title" data-no-translate>
        <h1 id="statvs-showrooms-title">Showrooms</h1>
        <div className="statvs-showroom-grid">
          {SHOWROOMS.map(showroom => (
            <article key={showroom.key} id={showroom.key} tabIndex={-1} aria-labelledby={`${showroom.key}-title`}>
              <div className="showroom-view">
                <img {...homeShowroomPhotos[showroom.key]}
                  sizes={showroom.key === "almancil" ? "(max-width: 760px) 103vw, min(55vw, 1050px)" : "(max-width: 760px) 137vw, min(73vw, 1400px)"}
                  alt={showroom.key === "almancil" ? (pt ? "Mobiliário no relvado em frente à fachada azul" : "Furniture on the lawn outside the blue storefront")
                    : (pt ? "Exposição de mobiliário ao ar livre ao pôr do sol" : "Outdoor furniture display at sunset")}
                  fetchPriority="high" decoding="async" />
                <h2 id={`${showroom.key}-title`}>{showroom.name}</h2>
              </div>
              <div className="showroom-details">
                <address><StreetAddress>{showroom.address}</StreetAddress></address>
                <p className="statvs-showroom-hours">{open[0]} · {open[1]} <span>{closed[0]}: {pt ? closed[1].toLowerCase() : closed[1]}</span></p>
                <div className="showroom-actions">
                  <a href={showroom.maps} target="_blank" rel="noopener noreferrer">
                    {pt ? "Como chegar" : "Get directions"}<span className="sr-only">: {showroom.name}</span> <NewTab showArrow={false} />
                  </a>
                  <LocalizedLink to={visitPath({ showroom: showroom.key })}>{pt ? "Combinar visita" : "Plan a visit"}<span className="sr-only">: {showroom.name}</span></LocalizedLink>
                  <a href={`tel:${showroom.phone.replaceAll(" ", "")}`}>{showroom.phone}</a>
                </div>
                <small className="showroom-call-cost">{callCost(showroom.phone, pt)}</small>
              </div>
              <ShowroomInside inside={SHOWROOM_FACTS.showrooms[showroom.key]} name={showroom.name} pt={pt} />
            </article>
          ))}
        </div>
      </section>

      <section className="statvs-frame showroom-team" aria-labelledby="since-title" data-no-translate>
        <div className="showroom-intro">
          <h2 id="since-title" data-reveal="">{pt ? "Desde 2013 no Algarve" : "In Algarve since 2013"}</h2>
          <p data-reveal="" data-reveal-order="1">
            {pt ? "Na Quinta do Lago e em Almancil, ajudamos a escolher mobiliário, sombra e cozinhas para o exterior. Comece por uma planta ou uma fotografia do espaço."
              : "In Quinta do Lago and Almancil, we help you choose furniture, shade and kitchens for outdoor spaces. A floor plan or a photograph of your terrace is a good starting point."}
          </p>
          <div data-reveal="" data-reveal-order="2">
            <LocalizedLink to="/contact" className="statvs-text-link">{pt ? "Falar com a equipa" : "Talk to our team"}</LocalizedLink>
          </div>
        </div>
        <div className="statvs-showroom-since">
          <img {...quintaFromAbove} data-reveal=""
            sizes="(max-width: 760px) calc(108vw - 40px), (max-width: 1024px) 68vw, min(52vw, 780px)"
            loading="lazy" decoding="async" width="1440" height="808"
            alt={pt ? "O showroom da Quinta do Lago visto de cima" : "The Quinta do Lago showroom from above"} />
          <ul>
            <li data-reveal="">
              <h3>{pt ? "Arquitetos e decoradores" : "Architects and interior designers"}</h3>
              <p>{pt ? "Enviem-nos a planta do terraço e vemos em conjunto as peças, os acabamentos e as medidas."
                : "Send us the plan of the terrace, and we go through pieces, finishes and measurements together."}</p>
              <LocalizedLink className="statvs-text-link" to={projectPath("design")}>{pt ? "Falar de um projeto" : "Talk about a project"}</LocalizedLink>
            </li>
            <li data-reveal="" data-reveal-order="1">
              <h3>{pt ? "Hotéis e restaurantes" : "Hotels and restaurants"}</h3>
              <p>{pt ? "Digam-nos como é o espaço e quantas pessoas recebe, e ajudamos a escolher o mobiliário e a sombra."
                : "Tell us about the space and how many people it seats, and we help you choose the furniture and the shade."}</p>
              <LocalizedLink className="statvs-text-link" to={projectPath("hospitality")}>{pt ? "Falar do seu espaço" : "Talk about your space"}</LocalizedLink>
            </li>
          </ul>
        </div>
      </section>

      <DeliveryAndCare delivery={SHOWROOM_FACTS.delivery} pt={pt} />

      <details className="statvs-showroom-story">
        <summary className="statvs-frame" data-reveal="">
          {pt ? "Conhecer a história da STATVS" : "Explore the STATVS story"}
          <span aria-hidden="true" />
        </summary>
        <section className="statvs-frame showroom-history" aria-labelledby="history-title">
          <div className="showroom-history-intro">
            <h2 id="history-title" data-reveal="">From one idea to two showrooms</h2>
            <img data-reveal="" src="/photography/hero-terrace-lisbon-miami-v2-1440.webp"
              srcSet={photographySrcSet("hero-terrace-lisbon-miami-v2")}
              sizes="(max-width: 760px) calc(100vw - 40px), min(46vw, 680px)"
              loading="lazy" decoding="async" width="1440" height="810"
              alt={pt ? "Conjunto Miami e mesa Lisbon num terraço ao sol" : "Miami lounge set and Lisbon table on a sunny terrace"} />
            <dl className="showroom-figures">
              {stats.map((stat, index) => (
                <div key={stat.label} data-reveal="" data-reveal-order={index}>
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ol className="showroom-years">
            {timeline.map((item) => (
              <li key={item.year} data-reveal="">
                <span>{item.year}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="statvs-frame showroom-values" aria-labelledby="values-title">
          <h2 id="values-title" data-reveal="">How we choose and deliver</h2>
          <ol>
            {values.map((value, index) => (
              <li key={value.num} data-reveal="" data-reveal-order={index % 2}>
                <span aria-hidden="true">{value.num}</span>
                <div>
                  <h3>{value.title}</h3>
                  <p>{value.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="statvs-frame showroom-partners" data-no-translate aria-labelledby="partners-title">
          <h2 id="partners-title" data-reveal="">{pt ? "Marcas e materiais com que trabalhamos" : "Brands and materials we work with"}</h2>
          <ul data-reveal="" data-reveal-order="1">
            {partners.map((partner) => <li key={partner}>{partner}</li>)}
          </ul>
        </section>
      </details>
      </main>
    </Layout>
  );
};

export default ABOUT_PAGE;
