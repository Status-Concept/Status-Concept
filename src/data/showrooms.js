// Canonical showroom & contact data — single source of truth.
// Search engines read the same data: src/utils/structuredData.js and siteMetadata.js take it from here.
// Per-page marketing descriptions stay inline in each page (they differ by page and are translated copy).

export const CONTACT = {
  phone: "+351 289 030 179",
  phoneHref: "tel:+351289030179",
  email: "info@statusconcept.com",
  emailHref: "mailto:info@statusconcept.com",
  whatsapp: "351937573600",
  mobile: "+351 937 573 600",
};

/** What a call to a number is charged as. Portuguese numbers that start with 9 are mobile. */
export const callCost = (phone, pt) => (/^\+351 9/.test(phone)
  ? (pt ? "Chamada para a rede móvel nacional" : "Call to a Portuguese mobile number")
  : (pt ? "Chamada para a rede fixa nacional" : "Call to a Portuguese landline"));

const mapsUrl = (query) =>
  "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(query);

// Portuguese joins the place to the word before it: "da Quinta do Lago", but "de Almancil".
export const SHOWROOMS = [
  {
    key: "quinta-do-lago",
    name: "Quinta do Lago",
    ofPt: "da Quinta do Lago",
    toPt: "à Quinta do Lago",
    address: "Estr. Quinta do Lago-Vale do Lobo, 8135-106 Almancil",
    phone: "+351 289 030 179",
    maps: mapsUrl("Status Concept, Estr. Quinta do Lago-Vale do Lobo, 8135-106 Almancil"),
    position: [37.062229, -8.038336],
  },
  {
    key: "almancil",
    name: "Almancil",
    ofPt: "de Almancil",
    toPt: "a Almancil",
    address: "Avenida 5 de Outubro 298, 8135-103 Almancil",
    phone: "+351 289 092 890",
    maps: mapsUrl("Status Concept, Avenida 5 de Outubro 298, 8135-103 Almancil"),
    position: [37.0927, -8.04],
  },
];

const OPENS = "09:30";
const CLOSES = "18:00";

// The days and the hours, in English and Portuguese, for every page that shows them.
export const HOURS = [
  { days: ["Mon – Sat", "Segunda a sábado"], hours: [`${OPENS} – ${CLOSES}`, `${OPENS} – ${CLOSES}`] },
  { days: ["Sunday", "Domingo"], hours: ["Closed", "Encerrado"] },
];

// The same hours as a sentence and as search engines read them. If the days change, change them here too.
export const OPENING = {
  sentence: [`Monday to Saturday, ${OPENS}–${CLOSES}.`, `Segunda a sábado, ${OPENS}–${CLOSES}.`],
  sunday: ["Closed on Sundays.", "Fechado ao domingo."],
  schema: { '@type': "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: OPENS, closes: CLOSES },
};

export const SOCIAL_PAGES = [
  ["Facebook", "https://facebook.com/statusconcept"],
  ["Instagram", "https://www.instagram.com/status_concept/"],
  ["Pinterest", "https://pinterest.com/statusconcept"],
  ["LinkedIn", "https://linkedin.com/company/statusconcept"],
];
