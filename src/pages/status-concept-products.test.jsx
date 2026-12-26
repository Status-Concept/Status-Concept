import { publicSearchProducts } from '../data/productCatalog'
import { getProductFacets, sourceFacets } from '../data/productTaxonomy'
import { describe, expect, it } from "vitest";
import { expandProductCollection, matchesSubcategory, productBrandLabel, productHasImage, refineProductResults } from "../utils/productList";
import { kitchenCollectionPhotos } from "../data/kitchenHero";
import { kitchenProducts } from "../data/kitchenProducts";
import { PRODUCT_MENU } from "../data/productMenu";
import { productCollectionLabel } from "../utils/productLabels";
import { isRattanProduct } from "../data/productExclusions";

describe("product catalogue helpers", () => {
  it("organises menu furniture by use and keeps materials as filters", () => {
    expect(PRODUCT_MENU.find(category => category.key === 'lounge').items.map(item => item.name)).toEqual(['Sofas', 'Corner & modular sofas', 'Lounge armchairs', 'Poufs & footstools']);
    expect(PRODUCT_MENU.find(category => category.key === 'dining').items.map(item => item.name)).toEqual(['Dining chairs', 'Dining tables', 'Bar chairs', 'Bar tables', 'Inspiration']);
    expect(PRODUCT_MENU.find(category => category.key === 'tables').items.map(item => item.name)).toEqual(['Coffee tables', 'Side tables']);
  });

  it("uses canonical categories and merges dining armchairs into dining chairs", () => {
    const products = [
      { id: 'side', name: 'Conrad Side Table', category: 'dining' },
      { id: 'chair', name: 'Antalya Dining Armchair', category: 'dining' },
      { id: 'lounge', name: 'Lounge Armchair', category: 'lounge' },
    ];
    expect(refineProductResults(products, { category: 'tables', type: 'side-table' }).map(p => p.id)).toEqual(['side']);
    expect(refineProductResults(products, { category: 'dining', type: 'chair' }).map(p => p.id)).toEqual(['chair']);
    expect(refineProductResults(products, { category: 'dining' }).map(p => p.id)).toEqual(['chair']);
  });

  it("does not let keyword fallbacks put sets, bar tables and detail photos into dining types", () => {
    const products = [
      { name: 'Dining Table with Dining Armchairs', category: 'dining' },
      { name: 'Dining Table Wood Detail', category: 'dining' },
      { name: 'Bar Table Reno', category: 'dining' },
      { name: 'Oporto Bar Chair', category: 'dining', collectionName: 'Oporto Bar Table and Chairs' },
      { name: 'Dining Table', category: 'dining' },
      { name: 'Dining Armchair', category: 'dining' },
    ];
    expect(refineProductResults(products, { category: 'dining', type: 'table' }).map(p => p.name)).toEqual(['Dining Table']);
    expect(refineProductResults(products, { category: 'dining', type: 'chair' }).map(p => p.name)).toEqual(['Dining Armchair']);
    expect(refineProductResults(products, { category: 'dining', type: 'bar' }).map(p => p.name)).toEqual(['Oporto Bar Chair']);
    expect(refineProductResults(products, { category: 'dining', type: 'bar-table' }).map(p => p.name)).toEqual(['Bar Table Reno']);
  });

  it("makes already published ottoman modules discoverable outside their collection", () => {
    const products = [{ id: 'sicily-modular-set', name: 'Sicily Modular Set', category: 'lounge' }];
    expect(refineProductResults(products, { category: 'lounge', type: 'pouf' }).map(p => p.route)).toEqual(['/product/sicily-modular-set?part=ottoman']);
  });

  it("keeps the fabric library outside product categories", () => {
    expect(PRODUCT_MENU.some(category => category.to === "/fabric-library")).toBe(false);
  });

  it("retains the parent material classifications on each Sicily module", () => {
    const pieces = expandProductCollection([{ id: "sicily-modular-set", subcategories: ["upholstered", "aluminium"] }], "sicily");
    expect(pieces).toHaveLength(3);
    expect(pieces.every(piece => matchesSubcategory(piece, "upholstered") && matchesSubcategory(piece, "aluminium"))).toBe(true);
  });

  it("honours explicitly recorded material families and descriptions", () => {
    expect(matchesSubcategory({ name: "Fixture", materialFamilies: ["rope"] }, "rope")).toBe(true);
    expect(matchesSubcategory({ name: "Fixture", description: "Upholstered seating" }, "upholstered")).toBe(true);
    expect(matchesSubcategory({ name: "Fixture" }, "rope")).toBe(false);
  });

  it("does not turn a sink into a BBQ because its description mentions grills", () => {
    const sink = { category: "kitchen", name: "Sink Cabinet", description: "Works with the Draco Grills barbecue kitchen" };
    expect(matchesSubcategory(sink, "bbq")).toBe(false);
    expect(matchesSubcategory(sink, "sink")).toBe(true);
    expect(matchesSubcategory(sink, "accessories")).toBe(false);
  });

  it("combines search results with range and product-type filters", () => {
    const results = refineProductResults(kitchenProducts, { category: "kitchen", collection: "carbon-line-teak", subcategory: "storage" });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((product) => product.collection === "carbon-line-teak" && matchesSubcategory(product, "storage"))).toBe(true);
    expect(refineProductResults(kitchenProducts, { category: "kitchen", builtIn: true })).toEqual([]);
  });

  it("filters by the declared product type even when the label uses another word", () => {
    const ottoman = { name: "Sicily Ottoman", category: "lounge", collection: "Sicily", productType: ["pouf"] };
    const sofa = { name: "Sicily Corner Module", category: "lounge", collection: "Sicily", productType: ["modular"] };
    expect(refineProductResults([ottoman, sofa], { category: "lounge", collection: "sicily", type: "pouf" })).toEqual([ottoman]);
    expect(refineProductResults([ottoman, sofa], { category: "lounge", collection: "sicily", type: "modular" })).toEqual([sofa]);
  });

  it("does not classify a bioclimatic pergola as a parasol just because it provides shade", () => {
    expect(matchesSubcategory({ name: "Bioclimatic Pergola", description: "Shade solution" }, "parasols")).toBe(false);
  });
  it("keeps Sicily's isolated studio image visible", () => {
    expect(productHasImage({ id: "sicily-modular-set", category: "lounge" })).toBe(true);
  });

  it("shows Sicily's three gallery pieces as separate products in its collection", () => {
    const products = expandProductCollection([
      { id: "sicily-modular-set", name: "Sicily Modular Set", category: "lounge" },
    ], "sicily");

    expect(products.map((product) => product.name)).toEqual([
      "Sicily Corner Module",
      "Sicily Centre Module",
      "Sicily Ottoman",
    ]);
    expect(products.map((product) => product.route)).toEqual([
      "/product/sicily-modular-set?part=corner",
      "/product/sicily-modular-set?part=centre",
      "/product/sicily-modular-set?part=ottoman",
    ]);
    expect(new Set(products.map((product) => product.img)).size).toBe(products.length);
    expect(expandProductCollection([{ id: "sicily-modular-set" }], "")).toHaveLength(1);
  });

  it("excludes the photographed Celia rattan lounge set", () => {
    expect(isRattanProduct({ id: "local-product-1d8e527f1fa3", name: "Calia Sofa Set + Coffee tables Set" })).toBe(true);
  });

  it("keeps shade imagery visible and shows its supplier brand", () => {
    expect(productHasImage({ id: "glatz-alu-smart", category: "shade" })).toBe(true);
    expect(productBrandLabel({ supplier: "Glatz", category: "shade" })).toBe("Glatz");
  });

  it("uses explicit product classifications for material filters", () => {
    expect(matchesSubcategory({ subcategories: ["upholstered", "aluminium"] }, "upholstered")).toBe(true);
  });

  it("reads the material in the notes of the import when the product text omits it", () => {
    const product = {
      name: "Berlin Modular Sofa",
      category: "lounge",
      sourcePath: "site-statusconcept.com/furniture-series/lounge/aluminium-4/berlin-modular-sofa",
    };

    expect(sourceFacets(product).materialFamilies).toContain("aluminium");
    expect(matchesSubcategory(product, "aluminium")).toBe(false);
  });

  it("keeps the Draco kitchen scope to the requested three ranges and omits prices", () => {
    expect([...new Set(kitchenProducts.map((product) => product.collection))]).toEqual([
      "black-stainless-steel",
      "carbon-line-teak",
      "teak",
    ]);
    expect(kitchenProducts.every((product) => !Object.prototype.hasOwnProperty.call(product, "price"))).toBe(true);
    expect(kitchenProducts.some((product) => product.specs?.dimensions?.startsWith("TODO:"))).toBe(false);
    expect(productBrandLabel(kitchenProducts[0])).toBe("Black Stainless Steel");
    expect(productCollectionLabel(kitchenProducts.find((product) => product.collection === "carbon-line-teak"))).toBe("Teak Carbon Line");
  });

  it("provides a collection-specific lifestyle hero for every kitchen range", () => {
    expect(Object.keys(kitchenCollectionPhotos)).toEqual([
      "black-stainless-steel",
      "carbon-line-teak",
      "teak",
    ]);
    expect(kitchenCollectionPhotos["black-stainless-steel"].src).toContain("black-stainless-steel-lifestyle.webp");
    expect(kitchenCollectionPhotos["carbon-line-teak"].src).toContain("carbon-line-teak-lifestyle.webp");
    expect(kitchenCollectionPhotos.teak.src).toContain("kitchen-hero");
    // Small copies first, and the browser knows the shape before the photograph arrives.
    for (const { srcSet, width, height } of Object.values(kitchenCollectionPhotos)) {
      expect(srcSet.split(", ").map(entry => entry.split(" ")[1])).toEqual(["480w", "800w", "1200w", "1440w", width + "w"]);
      expect(height).toBeGreaterThan(0);
    }
  });

  it("finds the barbecues of a kitchen range, and not the rest of it", () => {
    const range = kitchenProducts.filter((product) => product.collection === "carbon-line-teak");
    const barbecues = range.filter((product) => matchesSubcategory(product, "bbq"));

    expect(barbecues.length).toBeGreaterThan(0);
    expect(barbecues.length).toBeLessThan(range.length);
  });

  it("leaves the empty built-in kitchens out of the menu", () => {
    const kitchenTabs = PRODUCT_MENU.filter((item) => item.key.includes("kitchen"));
    const outdoorKitchens = kitchenTabs.find((item) => item.key === "kitchen");

    expect(outdoorKitchens?.items.map((item) => item.name)).toEqual([
      "Modular kitchens",
    ]);
    expect(outdoorKitchens?.items.find((item) => item.name === "Modular kitchens")?.to).toBe("/products?cat=kitchen");
  });

  it("offers exactly the categories that have products", () => {
    const stocked = new Set(publicSearchProducts.map((product) => getProductFacets(product).category));
    expect(PRODUCT_MENU.map((item) => item.key).sort()).toEqual([...stocked].sort());
  });
});
