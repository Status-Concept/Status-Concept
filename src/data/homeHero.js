// The photographs at the top of the homepage. The first one is also named in the static page, so the
// browser asks for it before the code arrives (scripts/route-pages.mjs).
// Each scene was made from the product's own photograph and checked against it.
const heroPhoto = (name) => ({
  src: `/photography/hero-${name}-1920.webp`,
  srcSet: [480, 800, 1200, 1440, 1920, 2560].map((width) => `/photography/hero-${name}-${width}.webp ${width}w`).join(", "),
  // A tall phone screen crops the sides, so the photograph is drawn wider than the screen.
  sizes: "(max-width: 760px) and (max-resolution: 2.5dppx) 150vw, 100vw",
  width: 1920,
  height: 1080,
});

// The pieces of a scene are named on it: one address, or a name and an address for each piece.
// On a screen taller than wide, the last value places the photograph on whole pieces instead of its middle.
export const heroImages = [
  ["terrace-lisbon-miami", "Outdoor living", "Miami rope lounge set with a Lisbon dining table on a sunny terrace", "Conjunto de estar Miami em corda com uma mesa de jantar Lisbon num terraço ao sol", [["Miami", "/product/local-product-d4a5fba0f1ba"], ["Lisbon", "/product/local-product-2c87b088d9e8"]]],
  ["sicily-golden-hour", "Sicily", "Sicily modular sofa on a terrace at golden hour", "Sofá modular Sicily num terraço ao fim da tarde", "/product/sicily-modular-set", "89%"],
  ["laguna-reno-rope", "Laguna & Reno", "Round Laguna table with Reno rope armchairs beside a pool", "Mesa redonda Laguna com cadeiras Reno em corda junto à piscina", "/product/local-product-7bd1a805d19d", "77%"],
  ["antalya-daybed", "Antalya", "Antalya daybed with white curtains beside a pool", "Cama de exterior Antalya com cortinas brancas junto à piscina", "/product/antalya-daybed", "52%"],
  ["tahiti-cream", "Tahiti", "Tahiti corner sofa and teak coffee table on a terrace", "Sofá de canto Tahiti e mesa de centro em teca num terraço", "/product/tahiti-2", "78%"],
].map(([name, label, alt, altPt, to, portraitPosition]) => ({ ...heroPhoto(name), alt, altPt, pieces: Array.isArray(to) ? to : [[label, to]], portraitPosition }));
