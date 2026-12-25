// The photographs at the top of the homepage. The first one is also named in the static page, so the
// browser asks for it before the code arrives (scripts/route-pages.mjs).
// Each scene was made from the product's own photograph and checked against it. A picture that is made
// again takes a new name, so cached copies are not shown.
const heroPhoto = (name) => ({
  src: `/photography/hero-${name}-1920.webp`,
  srcSet: [480, 800, 1440, 1920, 2560].map((width) => `/photography/hero-${name}-${width}.webp ${width}w`).join(", "),
  // A tall phone screen crops the sides, so the photograph is drawn wider than the screen.
  sizes: "(max-width: 760px) and (max-resolution: 2.5dppx) 150vw, 100vw",
  width: 1920,
  height: 1080,
});

export const heroImages = [
  ["terrace-lisbon-miami-v2", "Outdoor living", "Miami rope lounge set with a Lisbon dining table on a sunny terrace", "Conjunto de estar Miami em corda com uma mesa de jantar Lisbon num terraço ao sol", "/products"],
  ["sicily-golden-hour-v2", "Sicily", "Sicily modular sofa on a terrace at golden hour", "Sofá modular Sicily num terraço ao fim da tarde", "/product/sicily-modular-set"],
  ["laguna-reno-rope-v2", "Laguna & Reno", "Round Laguna table with Reno rope armchairs on a terrace by the sea", "Mesa redonda Laguna com cadeiras Reno em corda num terraço junto ao mar", "/product/local-product-7bd1a805d19d"],
  ["antalya-lead-chine", "Antalya", "Antalya daybed in Lead Chiné with white curtains beside a pool", "Cama de exterior Antalya em Lead Chiné com cortinas brancas junto à piscina", "/product/antalya-daybed"],
  ["tahiti-lead-chine", "Tahiti", "Tahiti corner sofa in Lead Chiné and teak coffee table on a terrace", "Sofá de canto Tahiti em Lead Chiné e mesa de centro em teca num terraço", "/product/tahiti-2"],
].map(([name, label, alt, altPt, to]) => ({ ...heroPhoto(name), label, alt, altPt, to }));
