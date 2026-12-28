// The floor marks where the caption can start. The span is the part of the photo
// to keep in view above it. For Laguna this includes the entire pergola.
// Upright, a photo is far wider than the screen. A phone has two or three dots to a point there, more than the eye
// tells apart, so it asks for the file of 2048 instead of the largest.
const portraitSizes = height => [[72, "(max-width: 600px) and (min-resolution: 2.25dppx) and "], [125, "(max-width: 600px) and "], [185, ""]]
  .map(([part, screen]) => `${screen}(orientation: portrait) ${Math.round(part * height / 185)}svh`).join(", ") + ", 150vw";
const heroPhoto = name => ({
  src: `/photography/hero-${name}-space-2048.webp`,
  srcSet: [800, 1200, 1600, 2048, 2560, 3200].map(width => `/photography/hero-${name}-space-${width}.webp ${width}w`).join(", "),
  sizes: portraitSizes(185),
  width: 2048,
  height: 1152,
});

export const heroImages = [
  ["antalya-lead-chine-v2", "Antalya", { floor: .68, span: .52 }, "Antalya daybed in Lead Chiné with white curtains beside a pool", "Cama de exterior Antalya em Lead Chiné com cortinas brancas junto à piscina", "/product/antalya-daybed", "52%"],
  ["terrace-lisbon-miami-v2", "Outdoor living", { floor: .75, span: .61 }, "Miami rope lounge set with a Lisbon dining table on a sunny terrace", "Conjunto de estar Miami em corda com uma mesa de jantar Lisbon num terraço ao sol", [["Miami", "/product/local-product-d4a5fba0f1ba"], ["Lisbon", "/product/local-product-2c87b088d9e8"]]],
  ["sicily-whisper", "Sicily", { floor: .59, span: .36 }, "Sicily modular sofa in Savane Whisper on a terrace beside a pool", "Sofá modular Sicily em Savane Whisper num terraço junto à piscina", "/product/sicily-modular-set", "63%"],
  ["laguna-reno-rope-v3", "Laguna & Reno", { floor: .702, span: .702, height: 878, sizes: portraitSizes(245) }, "Round Laguna table with Reno rope armchairs on a terrace by the sea", "Mesa redonda Laguna com cadeiras Reno em corda num terraço junto ao mar", "/images#laguna-dining-table-reno-armchairs", "50%"],
  ["tahiti-lead-chine", "Tahiti", { floor: .645, span: .43 }, "Tahiti corner sofa in Lead Chiné and teak coffee table on a terrace", "Sofá de canto Tahiti em Lead Chiné e mesa de centro em teca num terraço", "/product/tahiti-2", "64%"],
].map(([name, label, framing, alt, altPt, to, portraitPosition]) => ({ ...heroPhoto(name), ...framing, alt, altPt, pieces: Array.isArray(to) ? to : [[label, to]], portraitPosition }));
