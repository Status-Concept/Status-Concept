// The range as its own pieces write it, on every screen.
export const kitchenRangeName = name => name === "Carbon Line Teak" ? "Teak Carbon Line" : name;

// The groups of the imported parasols, as the page shows them: [English, Portuguese].
const glatzGroups = {
  "Side-Mast Parasols": ["Side-mast parasols", "Chapéus de sol de mastro lateral"],
  "Aluminium Centre Pole Parasols": ["Aluminium centre-pole parasols", "Chapéus de sol de mastro central em alumínio"],
  "Giant Parasols": ["Giant parasols", "Chapéus de sol gigantes"],
  "Windproof Parasols": ["Windproof parasols", "Chapéus de sol antivento"],
  "Wooden Centre Pole Parasols": ["Wooden centre-pole parasols", "Chapéus de sol de mastro central em madeira"],
  "VITA Collection": ["VITA® Line", "Linha VITA®"],
};

export const productCollectionLabel = (product, pt) => {
  const fullLabel = product?.collectionName || product?.collection || "";
  return glatzGroups[fullLabel]?.[pt ? 1 : 0] || kitchenRangeName(fullLabel);
};

// The catalogue numbers the sizes of a parasol by itself ("ALU-SMART-3"): the page address keeps that number,
// the visitor does not see it. The other codes are the supplier's.
export const isInternalCode = sku => /^[A-Z]+(?:-[A-Z]+)*-\d+$/.test(sku || "");
