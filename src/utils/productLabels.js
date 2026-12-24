// The range as its own pieces write it, on every screen.
export const kitchenRangeName = name => name === "Carbon Line Teak" ? "Teak Carbon Line" : name;

const glatzGroupsPt = {
  "Side-Mast Parasols": "Chapéus de sol de mastro lateral",
  "Aluminium Centre Pole Parasols": "Chapéus de sol de mastro central em alumínio",
  "Giant Parasols": "Chapéus de sol gigantes",
};

export const productCollectionLabel = (product, pt) => {
  const fullLabel = product?.collectionName || product?.collection || "";
  return (pt && glatzGroupsPt[fullLabel]) || kitchenRangeName(fullLabel);
};

// The catalogue numbers the sizes of a parasol by itself ("ALU-SMART-3"): the page address keeps that number,
// the visitor does not see it. The other codes are the supplier's.
export const isInternalCode = sku => /^[A-Z]+(?:-[A-Z]+)*-\d+$/.test(sku || "");
