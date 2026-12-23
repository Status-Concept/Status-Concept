import StudioImage from '../components/StudioImage'
import AmbientPhoto from "../components/AmbientPhoto";
import { terraceScene } from "../data/terraceScenes";
import { separateDining, isDiningSet } from "../data/diningPieces";
import { LoopingFilm } from "../components/CollectionFilm";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import PhotoViewer from "../components/PhotoViewer";
import Layout from "../components/Layout";
import CatalogueToolbar from "../components/CatalogueToolbar";
import LocalizedLink from "../components/LocalizedLink";
import NoImagePlaceholder from "../components/NoImagePlaceholder";
import { terraceItem } from "../utils/terrace";
import { tableChoice } from "../data/tableFinishes";
import FavoriteButton from "../FavoriteButton";
import { photographySrcSet, productSrcSet } from "../utils/imageVariants";
import { productThumbnail } from "../utils/productThumbnail";
import { kitchenCollectionMeta } from "../data/kitchenProducts";
import { catalogProducts } from "../data/catalogProducts";
import { publicSearchProducts as allProducts, routableProducts } from "../data/productCatalog";
import { discontinuedCatalogueProductIds } from "../data/discontinuedCatalogueProducts";
import { baliCollectionHero } from "../data/baliCollection";
import { floridaProductById } from "../data/floridaCollection";
import { noImageProducts } from "../data/productImageStatus";
import { findProductCollectionMatch, searchProducts } from "../utils/productSearch";
import { productCollectionLabel } from "../utils/productLabels";
import { CATEGORY_ALIASES, PRODUCT_CATEGORIES, getProductFacets } from "../data/productTaxonomy";
import { ptTaglines, sicilyPartNames } from "../data/productCopyPt";
import { getLangFromPath, withLang } from "../utils/language";
import { categoryFromPath } from "../utils/categoryPaths";
import { kitchenCollectionPhotos, kitchenHero } from "../data/kitchenHero";
import furnitureSeriesImg from "../assets/images/enhanced/furniture-series-golf-hero.webp";
import shadeHeroLifestyleImg from "../assets/images/enhanced/shade-glatz-realistic-hero.webp";
import decorCategoryImg from "../assets/images/enhanced/category-decor-studio.webp";
import statuesCategoryImg from "../assets/images/enhanced/category-statues-studio.webp";
import sicilyModularSetFullImg from "../assets/images/sicily-modular-set-full.webp";
import sicilyCornerImg from "../assets/images/sicily-corner.jpg";
import sicilyCentreImg from "../assets/images/sicily-centre.jpg";
import { filterLabelsPt } from "../data/filterLabelsPt";
import sicilyOttomanImg from "../assets/images/sicily-ottoman.jpg";

const shadeChipImg = "/product-images/glatz/sombrano-s-plus/08.webp";
const loungerChipImg = "/product-images/catalog/gibraltar/01.webp";
const COLLECTION_VIDEOS = {
  luanda: "luanda-collection-hero",
  florida: "florida-collection-hero",
  antigua: "antigua-collection-hero-20261105",
  oxford: "oxford-collection-hero-20261105",
};

// Reviewed families with distinct published pieces/configurations, not colour/photo counts.
// Collection covers share one 16:9 white frame, so every collection shows at the same scale.
const collectionCover = key => `/product-images/collection-covers/${key}.webp`;
const collectionCovers = new Map([
  ["bali", collectionCover("bali")],
  ["florida", floridaProductById.get("florida-dining").img],
  ["sicily", collectionCover("sicily-v3")],
  ["luanda", collectionCover("luanda")],
  ["berlin", collectionCover("berlin-v2")],
  ["antigua", collectionCover("antigua-v2")],
  ["oxford", collectionCover("oxford")],
]);
const EDITORIAL_COLLECTION_KEYS = new Set(["sicily", "bermuda", "berlin", "bali", "luanda", "antigua", "oxford", "florida", "maya"]);
const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const VALID_CATEGORIES = PRODUCT_CATEGORIES.map(category => category.key);
const LEGACY_CATEGORY_TYPES = { daybed: "daybed", coffee: "coffee", side: "side", bar: "bar", puffs: "pouf" };
const SUBCATEGORIES = {
  lounge: [
    { key: "upholstered", label: "Upholstered" },
    { key: "rope", label: "Rope" },
    { key: "aluminium", label: "Aluminium" },
  ],
  shade: [
    { key: "pergolas", label: "Pergolas" },
    { key: "parasols", label: "Parasols" },
    { key: "awnings", label: "Awnings" },
  ],
  kitchen: [
    { key: "modular", label: "Modular kitchens" },
    { key: "accessories", label: "Attachments & accessories" },
    { key: "bbq", label: "BBQs" },
  ],
};

const productSearchText = (product) => JSON.stringify({
  name: product.name,
  collection: product.collectionName || product.collection,
  category: product.categoryLabel || product.category,
  materials: product.materials,
  specs: product.specs,
  desc: product.desc,
  tagline: product.tagline,
  supplier: product.supplier,
  sourcePath: product.sourcePath,
  subcategories: product.subcategories,
}).toLowerCase();

export const matchesSubcategory = (product, key) => {
  if (product.subcategories?.includes(key) || getProductFacets(product).materialFamilies.includes(key)) return true;
  // Kitchen descriptions mention the entire range, so a sink cabinet's
  // description mentioning a grill must not classify it as a BBQ.
  const haystack = product.category === "kitchen"
    ? product.name.toLowerCase()
    : productSearchText(product);
  const terms = {
    upholstered: ["upholster", "cushion", "fabric", "textile"],
    rope: ["rope", "cord"],
    aluminium: ["aluminium", "aluminum"],
    pergolas: ["pergola", "bioclimatic"],
    parasols: ["parasol", "umbrella"],
    awnings: ["awning", "retractable"],
    modular: ["modular", "draco", "kitchen"],
    "built-in": ["built-in", "built in", "integrated"],
    accessories: ["accessor", "attachment", "sink", "drawer", "shelf", "hook", "cover", "waste bin"],
    bbq: ["bbq", "grill", "barbecue"],
  }[key] || [key];
  return terms.some((term) => haystack.includes(term));
};

export const filterKitchenProducts = (products, collection, subcategory) => products.filter((product) => (
  (!collection || product.collection === collection)
  && (!subcategory || matchesSubcategory(product, subcategory))
));

// Sets shown in one photograph, whether or not their pieces also have their own cards.
export const isSoldAsSet = (product) => isDiningSet(product)
  || (getProductFacets(product).category === "dining" && getProductFacets(product).productType.includes("dining-set"));

export const refineProductResults = (products, { category, collection, subcategory, type, builtIn = false }) => {
  if (category === "kitchen" && builtIn) return [];
  const canonicalType = { bar: 'bar-stool', coffee: 'coffee-table', side: 'side-table', daybed: 'day-bed', bed: 'day-bed', lounger: 'sun-lounger', corner: 'modular' }[type] || type;
  const knownType = ['sofa', 'modular', 'armchair', 'pouf', 'chair', 'table', 'bar-stool', 'bar-table', 'coffee-table', 'side-table', 'sun-lounger', 'day-bed'].includes(canonicalType);
  const candidates = category === "lounge" && type === "pouf" && !collection
    ? expandProductCollection(expandProductCollection(products, "sicily"), "bermuda")
    : products;
  return candidates.filter((product) => (
    (!category || getProductFacets(product).category === category || (collection === "bali" && product.collectionName === "Bali") || (category === "lounge" && collection === "berlin" && product.collectionName === "Berlin"))
    && (!collection || slug(product.collectionName || product.collection) === collection
      || slug(product.collectionName || product.collection).startsWith(`${collection}-`))
    && (!subcategory || matchesSubcategory(product, subcategory))
    && (!type || getProductFacets(product).productType.includes(canonicalType)
      || (type === "sofa" && getProductFacets(product).productType.includes("modular"))
      || (!knownType && `${product.name} ${product.collectionName || ""}`.toLowerCase().includes(type.replace(/-/g, " "))))
  ));
};

// Kitchen and shade products keep their supplied catalogue imagery. Their main
// shots are intentionally contextual, so the white-background classifier should
// not replace them with a showroom placeholder.
export const productHasImage = (product) => product.curatedImages || product.publishedCorrection || product.category === "kitchen" || product.category === "shade" || !noImageProducts.has(product.id);

const isSicilySetCard = product => product.id === "sicily-modular-set" && !product.part
const cataloguePhoto = productThumbnail;

// The same product in a setting, shown when the pointer is on its white card.
// Kitchens keep the white photo: the setting is only shown on the product page.
// A parasol without an illustration shows the maker's own outdoor photograph.
const ambientPhoto = product => product.category === "kitchen" ? undefined
  : terraceScene(product.id) || product.settingImage || (product.id?.startsWith("glatz-") ? product.images?.[0] : undefined);

// The supplier's file writes some collection names in capitals.
const plainCapitals = name => name === name.toUpperCase() ? name.replace(/\S+/g, word => word[0] + word.slice(1).toLowerCase()) : name;

const productCount = (count, pt) => `${count} ${pt ? (count === 1 ? "produto" : "produtos") : (count === 1 ? "product" : "products")}`;

const SICILY_MODULES = [
  { id: "sicily-corner-module", part: "corner", img: sicilyCornerImg, productType: ["modular", "corner"] },
  { id: "sicily-centre-module", part: "centre", img: sicilyCentreImg, productType: ["modular", "centre"] },
  { id: "sicily-ottoman", part: "ottoman", img: sicilyOttomanImg, productType: ["ottoman", "pouf"] },
].map((piece) => ({
  ...piece,
  name: sicilyPartNames[piece.part][0],
  ptName: sicilyPartNames[piece.part][1],
  collection: "Sicily",
  collectionName: "Sicily",
  category: "lounge",
  categoryLabel: "Lounge",
  fit: "contain",
  route: `/product/sicily-modular-set?part=${piece.part}`,
}));

export const expandProductCollection = (products, collection) => {
  if (collection === "sicily") {
    return products.flatMap((product) => product.id === "sicily-modular-set"
      ? SICILY_MODULES.map((piece) => ({
          ...piece,
          subcategories: product.subcategories,
          materialFamilies: getProductFacets(product).materialFamilies,
        }))
      : [product]);
  }
  if (collection === "bermuda") {
    return products.flatMap((product) => product.id === "bermuda-divano"
      ? [
          { id: "bermuda-left-chair", name: "Bermuda Left Lounge Chair", imageCrop: "left" },
          { id: "bermuda-ottoman", name: "Bermuda Ottoman", imageCrop: "center" },
          { id: "bermuda-right-chair", name: "Bermuda Right Lounge Chair", imageCrop: "right" },
        ].map((piece) => ({
          ...product,
          ...piece,
          heroImage: null,
          route: `/product/bermuda-divano?part=${piece.imageCrop}`,
        }))
      : [product]);
  }
  return products;
};

const CATEGORY_LABELS = {
  lounge: "Lounge",
  dining: "Dining",
  tables: "Coffee & Side Tables",
  sunlounger: "Sun Loungers",
  shade: "Shade",
  kitchen: "Outdoor Kitchens",
  decor: "Decor",
  statues: "Statues",
};

export const productBrandLabel = (product) => product.supplier?.trim()
  || (product.category === "kitchen" ? productCollectionLabel(product) || CATEGORY_LABELS[product.category] : product.categoryLabel || CATEGORY_LABELS[product.category] || "Outdoor living");

function CategoryRail(props) {
  const rail = useRef(null);
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    const nav = rail.current;
    const active = nav.querySelector('[aria-current="page"]');
    if (!active || nav.scrollWidth <= nav.clientWidth) return;
    const item = active.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) {
      nav.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
    }
  }, [pathname, search]);
  return <nav ref={rail} {...props} />;
}

function CategoryGrid({ categories, label }) {
  return (
    <nav className="cat-strip landing" aria-label={label}>
      {categories.map((category, index) => (
        <LocalizedLink key={category.key} className="cat-chip" to={`/products?cat=${category.key}`}>
          <span className="cat-chip-img"><img src={category.chip} srcSet={category.chipSrcSet || productSrcSet(category.chip)} sizes="(max-width: 760px) calc(75vw - 24px), 38vw" style={{ objectPosition: category.chipPosition }} alt="" loading={index < 4 ? "eager" : "lazy"} /></span>
          <span className="lbl">{category.label}<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        </LocalizedLink>
      ))}
    </nav>
  );
}

// A category is offered once the catalogue has a product for it.
const stockedCategories = new Set(allProducts.map((product) => getProductFacets(product).category));

const PRODUCTS_PAGE = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [query] = useSearchParams();
  // The category comes from the address, or from the query of a search or an old link.
  const pageCategory = categoryFromPath(location.pathname);
  const searchParams = useMemo(() => {
    const params = new URLSearchParams(query);
    if (pageCategory) params.set("cat", pageCategory);
    return params;
  }, [query, pageCategory]);
  const catParam = searchParams.get("cat");
  const queryParam = searchParams.get("q")?.trim() || "";
  const collectionParam = (searchParams.get("collection")?.trim() || "").replace(/^florida-dining$/, "florida").replace(/^berlin-modular$/, "berlin");
  const familyParam = searchParams.get("family")?.trim() || "";
  const typeParam = searchParams.get("type")?.trim().toLowerCase() || LEGACY_CATEGORY_TYPES[catParam] || "";
  const subcategoryParam = searchParams.get("subcat")?.trim().toLowerCase() || "";
  const kitchenModeParam = searchParams.get("mode")?.trim().toLowerCase() || "";
  const currentLang = getLangFromPath(location.pathname);
  const pt = currentLang === "pt";
  const resolvedCategory = collectionParam === "florida" ? "dining"
    : catParam === "dining" && ["side", "side-table", "coffee", "coffee-table"].includes(typeParam) ? "tables"
    : CATEGORY_ALIASES[catParam] || catParam;
  const activeCategory = VALID_CATEGORIES.includes(resolvedCategory) ? resolvedCategory : null;
  const viewMode = searchParams.get("view") === "list" ? "list" : "grid";
  const sortBy = searchParams.get("sort") === "name" ? "name" : "featured";
  const collectionView = searchParams.get("browse") === "collections";
  const [previewId, setPreviewId] = useState(null);
  const [searchInput, setSearchInput] = useState(queryParam);
  const [shownSearch, setShownSearch] = useState(location.pathname + location.search);

  // Close the quick view when the filters change, but not on first load: a reset
  // in an effect could land after an early click and close what it just opened.
  if (shownSearch !== location.pathname + location.search) {
    setShownSearch(location.pathname + location.search);
    setPreviewId(null);
    setSearchInput(queryParam);
  }

  const catalogImg = (category) => catalogProducts.find((product) => !discontinuedCatalogueProductIds.has(product.id) && getProductFacets(product).category === category)?.img || furnitureSeriesImg;

  const categories = [
    { key: "lounge", label: "Lounge", chip: "/photography/berlin-800.webp", chipSrcSet: photographySrcSet("berlin"), banner: sicilyModularSetFullImg, title: "Lounge", copy: "Sofas, lounge sets and armchairs made for long Algarve afternoons." },
    { key: "dining", label: "Dining", chip: "/photography/florida-orlando-800.webp", chipSrcSet: photographySrcSet("florida-orlando"), banner: catalogImg("dining"), title: "Dining", copy: "Outdoor dining sets, tables and chairs for terrace meals from breakfast to late dinner." },
    { key: "tables", label: "Coffee & Side Tables", chip: "/product-images/collection-originals/berlin-coffee-table-1.webp", banner: catalogImg("tables"), title: "Coffee & Side Tables", copy: "Coffee and side tables for outdoor living." },
    { key: "sunlounger", label: "Sun Loungers", chip: loungerChipImg, chipPosition: "42% center", banner: catalogImg("sunlounger"), title: "Sun Loungers & Day Beds", copy: "Poolside loungers and day beds built for Algarve summers." },
    { key: "shade", label: "Shade Solutions", chip: shadeChipImg, banner: shadeHeroLifestyleImg, bannerPosition: "center 34%", title: "Shade Solutions", copy: "Pergolas, parasols and awnings for gardens, terraces and outdoor rooms." },
    { key: "kitchen", label: "Outdoor Kitchens", chip: kitchenHero.src, chipSrcSet: kitchenHero.srcSet, banner: kitchenHero.src, title: "Modular Outdoor Kitchen", copy: "Modular kitchens, built-in kitchens, BBQs and the accessories that make outdoor cooking work." },
    { key: "decor", label: pt ? "Acessórios" : "Accessories", chip: decorCategoryImg, banner: decorCategoryImg, title: pt ? "Acessórios" : "Accessories", copy: pt ? "Confirme a compatibilidade das peças com a nossa equipa." : "Ask our team to check the fit of accessories for your furniture." },
    { key: "statues", label: "Statues", chip: statuesCategoryImg, banner: statuesCategoryImg, title: "Statues", copy: "Sculptural accents for gardens, terraces and considered outdoor settings." },
  ];

  const kitchenCollections = kitchenCollectionMeta.map(collection => ({
    ...collection,
    count: allProducts.filter(product => product.category === 'kitchen' && product.collection === collection.key).length,
  }));
  // An option appears once the catalogue has a product for it. The one in the
  // address stays, so an old link still shows which filter to clear.
  const activeSubcategories = useMemo(() => (SUBCATEGORIES[activeCategory] || []).filter(({ key }) => key === subcategoryParam
    || refineProductResults(allProducts, { category: activeCategory, subcategory: key }).length > 0),
  [activeCategory, subcategoryParam]);
  const activeSubcategory = activeSubcategories.some((item) => item.key === subcategoryParam)
    ? subcategoryParam
    : "";
  const isKitchenCategory = activeCategory === "kitchen";
  const isBuiltInKitchen = isKitchenCategory && kitchenModeParam === "built-in";
  const activeKitchenCollection = isKitchenCategory && !isBuiltInKitchen
    ? kitchenCollections.find(collection => collection.key === collectionParam)?.key
    : null;

  const hasSearch = Boolean(queryParam);
  const isSpecificCollectionPage = Boolean(collectionParam) && !hasSearch && !isKitchenCategory;
  const isLanding = !activeCategory && !hasSearch;
  const selectedCategory = categories.find((category) => category.key === activeCategory);
  const kitchenPageTitle = isBuiltInKitchen ? "Built-in Kitchens" : "Outdoor Kitchens";
  const kitchenPageCopy = isBuiltInKitchen
    ? "Built-in outdoor kitchen solutions for seamless, permanent installations."
    : selectedCategory?.copy;
  const searchMatches = useMemo(() => searchProducts(allProducts, queryParam), [queryParam]);
  const unfilteredCollectionMatch = useMemo(() => findProductCollectionMatch(allProducts, queryParam), [queryParam]);
  const collectionSearchMatch = activeCategory || collectionParam || familyParam || activeSubcategory || typeParam
    || !EDITORIAL_COLLECTION_KEYS.has(unfilteredCollectionMatch?.key)
    ? null
    : unfilteredCollectionMatch;
  // The whole collection, not its first piece.
  const collectionSearchImage = collectionCovers.get(collectionSearchMatch?.key) || collectionSearchMatch?.image;
  const searchCountProducts = expandProductCollection(
    ["bali","berlin"].includes(unfilteredCollectionMatch?.key) ? unfilteredCollectionMatch.products : searchMatches,
    unfilteredCollectionMatch?.key || "",
  );

  const dining = activeCategory === "dining" && !hasSearch && !collectionParam;
  const diningTypes = [
    ["", "All pieces", "Todas"], ["chair", "Chairs", "Cadeiras"],
    ["table", "Tables", "Mesas"], ["bar", "Bar chairs", "Cadeiras altas"],
    ["bar-table", "Bar tables", "Mesas altas"], ["sets", "Dining sets", "Conjuntos"],
  ];
  const titleOf = item => (pt && item.ptName) || item.name;
  const filteredProducts = (() => {
    if (!activeCategory && !hasSearch) return [];
    const candidates = expandProductCollection(hasSearch ? searchCountProducts : allProducts, activeCategory === "lounge" ? (collectionParam || familyParam) : "");
    const pool = dining ? (typeParam === "sets" ? candidates.filter(isSoldAsSet) : separateDining(candidates)) : candidates;
    const base = refineProductResults(pool, {
      category: activeCategory, collection: isKitchenCategory ? activeKitchenCollection : (collectionParam || familyParam),
      subcategory: activeSubcategory, type: dining && typeParam === "sets" ? "" : typeParam, builtIn: isBuiltInKitchen,
    });

    return [...base].sort((a, b) => {
      // Products without a clean white-bg image always sink to the bottom.
      const ai = productHasImage(a) ? 0 : 1;
      const bi = productHasImage(b) ? 0 : 1;
      if (ai !== bi) return ai - bi;
      if (sortBy === "name") return titleOf(a).localeCompare(titleOf(b), pt ? "pt" : "en", { numeric: true });
      if (hasSearch) return 0;
      if (dining) {
        const order = ["chair", "table", "bar-stool", "bar-table"];
        return order.indexOf(getProductFacets(a).productType[0]) - order.indexOf(getProductFacets(b).productType[0]);
      }
      return (b.tag ? 1 : 0) - (a.tag ? 1 : 0);
    });
  })();
  const displayedProducts = filteredProducts;
  const previews = previewId ? displayedProducts.filter(productHasImage) : [];
  const previewIndex = previews.findIndex(item => item.id === previewId);
  const preview = previews[previewIndex];
  const illustrated = item => Boolean(item.parentId && !item.originalPhotos);
  const cardLabel = item => {
    if (illustrated(item)) return pt ? "Imagem IA" : "AI view";
    if (isSoldAsSet(item)) return pt ? "Conjunto" : "Set";
    if (item.publishedCorrection) return pt ? "Ilustração" : "Illustration";
    return hasSearch || isKitchenCategory || item.supplier ? productBrandLabel(item) : "";
  };

  const offeredCategories = categories.filter(({ key }) => key === activeCategory || stockedCategories.has(key));
  const searchCategoryCounts = categories.map((category) => ({
    ...category,
    count: searchCountProducts.filter((product) => getProductFacets(product).category === category.key).length,
  })).filter((category) => category.count > 0);

  const productRoute = (product) => product.route || `/product/${product.id || slug(product.name)}`;
  // The heart saves what the product page shows first, so both know it is saved.
  const favPayload = (product) => {
    const table = tableChoice(product.parentId || product.id, new URLSearchParams(product.part && { part: product.part }));
    const size = table?.size || product.sizeOptions?.[0];
    const configuration = table && ['Ceramic top · ' + table.top.name, 'Tampo cerâmico · ' + table.top.pt];
    if (product.parentId) return terraceItem({
      product: { id: product.parentId }, part: product.part, image: product.img, name: pt ? product.ptName : product.name,
      configuration, top: table?.top.code, frame: table?.frame.name, size,
    });
    // A Sicily module opens the set's page on its own photograph.
    const sicilyView = SICILY_MODULES.findIndex(piece => piece.id === product.id);
    if (sicilyView >= 0) return terraceItem({
      product: { id: "sicily-modular-set" }, part: product.part, view: sicilyView, image: product.img, name: titleOf(product),
    });
    return product.finishes || product.photographedFrame || product.photographedFabric || table || size
    ? terraceItem({
        product, name: (pt && product.ptName) || product.name, image: cataloguePhoto(product),
        finish: product.finishes?.[0]?.key, configuration: product.finishes?.[0]?.captions || configuration,
        top: table?.top.code, size,
        frame: table?.frame.name || product.photographedFrame, colour: product.photographedFabric && { name: product.photographedFabric },
      })
    : ({ sku: product.sku, id: product.id || slug(product.name), name: titleOf(product), collection: product.collectionName || product.collection, img: cataloguePhoto(product), category: product.category, route: productRoute(product) });
  };
  const earlierId = product => product.parentId ? terraceItem({ product: { id: product.parentId }, part: product.part }).id : product.id;
  const goTo = (path, state) => navigate(withLang(path, currentLang), state ? { state } : undefined);
  const updateProductQuery = (changes) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") params.delete(key);
      else params.set(key, value);
    });
    const query = params.toString();
    goTo(`/products${query ? `?${query}` : ""}`);
  };

  const goBackFromProducts = () => {
    goTo(collectionParam && activeCategory ? `/products?cat=${activeCategory}` : "/products");
  };
  const setSearchScope = (key) => {
    const query = encodeURIComponent(queryParam);
    goTo(key ? `/products?q=${query}&cat=${key}` : `/products?q=${query}`);
  };
  const submitResultsSearch = (event) => {
    event.preventDefault();
    const cleanQuery = searchInput.trim();
    updateProductQuery({ q: cleanQuery || null });
  };

  const categoryCollectionProducts = activeCategory && activeCategory !== "kitchen"
    ? allProducts.filter((product) => getProductFacets(product).category === activeCategory && (product.collectionName || product.collection))
    : [];
  const collectionNames = [...new Set(categoryCollectionProducts.map((product) => product.collectionName || product.collection))];
  const collectionPrefixes = collectionNames.reduce((counts, name) => {
    const prefix = name.trim().split(/\s+/)[0];
    counts[prefix] = (counts[prefix] || 0) + 1;
    return counts;
  }, {});
  const collectionGroups = [...new Map(categoryCollectionProducts.map((product) => {
    const originalName = product.collectionName || product.collection;
    const prefix = originalName.trim().split(/\s+/)[0];
    const grouped = collectionPrefixes[prefix] > 1;
    const key = slug(grouped ? prefix : originalName);
    const name = plainCapitals(grouped ? prefix : originalName);
    return [key, { key, name, productId: product.standalone ? product.id : null, image: collectionCovers.get(key) || cataloguePhoto(product) }];
  })).values()]
    .map((collection) => ({
      ...collection,
      count: (["bali","berlin"].includes(collection.key) ? allProducts : categoryCollectionProducts).filter((product) => slug(product.collectionName || product.collection) === collection.key
        || slug(product.collectionName || product.collection).startsWith(`${collection.key}-`)).length
        + (activeCategory === "lounge" && ["sicily", "bermuda"].includes(collection.key) ? 2 : 0),
    }));
  const hasBrowseViews = ["lounge", "dining", "sunlounger"].includes(activeCategory) && !hasSearch && !collectionParam;
  const editorialCollections = collectionGroups.filter(collection => !collection.productId
    && EDITORIAL_COLLECTION_KEYS.has(collection.key));

  const categoryTypes = PRODUCT_CATEGORIES.find(category => category.key === activeCategory)?.types || [];
  const typeOptions = !isKitchenCategory && activeCategory !== "shade" ? categoryTypes : [];
  const familyOptions = collectionGroups
    .filter(group => !group.productId && (activeCategory === "lounge" ? EDITORIAL_COLLECTION_KEYS.has(group.key) : group.count > 1))
    .map(({ key, name }) => ({ value: key, label: name }));
  const fields = dining ? [] : [
    ...(typeOptions.length || typeParam ? [{ key: "type", label: pt ? "Tipo de produto" : "Product type", value: typeParam, options: typeOptions.map(({ value, label }) => ({ value, label: pt ? (filterLabelsPt[value] || label) : label })) }] : []),
    ...(!isBuiltInKitchen && (activeSubcategories.length > 1 || activeSubcategory) ? [{ key: "subcat", label: activeCategory === "lounge" ? "Material" : (pt ? "Tipo de produto" : "Product type"), value: activeSubcategory, options: activeSubcategories.map(({ key, label }) => ({ value: key, label: pt ? (filterLabelsPt[key] || label) : label })) }] : []),
    ...(!isKitchenCategory && !isSpecificCollectionPage && (familyOptions.length > 1 || familyParam || collectionParam) ? [{ key: collectionParam ? "collection" : "family", label: pt ? "Conjunto" : "Collection", value: collectionParam || familyParam, options: familyOptions }] : []),
    ...(isKitchenCategory && !isBuiltInKitchen && hasSearch ? [{ key: "collection", label: pt ? "Gama" : "Range", value: collectionParam, options: kitchenCollections.map(({ key, label }) => ({ value: key, label })) }] : []),
  ];
  const hasImage = productHasImage;
  // Without a cover of its own, a collection opens with one of its own pieces in a setting, never with another collection.
  const ownBanner = collectionCovers.get(collectionParam) || displayedProducts.map(ambientPhoto).find(Boolean);
  const activeBanner = collectionParam === "bali" ? baliCollectionHero : isSpecificCollectionPage ? ownBanner : selectedCategory?.banner;
  const collectionHeroVideo = (activeCategory === "lounge" || collectionParam === "florida") && !hasSearch
    ? COLLECTION_VIDEOS[collectionParam]
    : null;
  const collectionHeroPoster = collectionHeroVideo ? `/videos/${collectionHeroVideo}-poster.jpg` : activeBanner;
  const compactCollection = isSpecificCollectionPage && displayedProducts.length <= 4 && !typeParam && !activeSubcategory && !familyParam;
  // A collection opens with its name beside the picture. Only a film above a longer list fills the page.
  const compactIntro = compactCollection || (isSpecificCollectionPage && !collectionHeroVideo);
  const prefersReducedMotion = typeof window !== "undefined"
    && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  if (isSpecificCollectionPage && activeCategory && !isKitchenCategory) {
    const scope = { category: activeCategory, collection: collectionParam };
    if (!refineProductResults(allProducts, scope).length && refineProductResults(routableProducts, scope).length) {
      return <Navigate to={withLang(`/products?cat=${activeCategory}`, currentLang)} replace />;
    }
  }

  // Old links with ?cat= move to the address of the category.
  const address = withLang(location.pathname + location.search, currentLang);
  if (!pageCategory && categoryFromPath(address.split("?")[0])) return <Navigate to={address} replace />;

  const standaloneProduct = allProducts.find((product) => product.standalone && product.collection === collectionParam);
  if (standaloneProduct) return <Navigate to={withLang(`/product/${standaloneProduct.id}`, currentLang)} replace />;
  const singletonCollection = collectionParam && !hasSearch && !typeParam && !activeSubcategory && !EDITORIAL_COLLECTION_KEYS.has(collectionParam)
    ? refineProductResults(allProducts, { category: activeCategory, collection: collectionParam }) : [];
  if (singletonCollection.length === 1) return <Navigate to={withLang(`/product/${singletonCollection[0].id}`, currentLang)} replace />;

  if (dining && collectionView) return <Navigate to={withLang('/products?cat=dining&type=sets', currentLang)} replace />;
  if (hasBrowseViews && collectionView) {
    const productsQuery = new URLSearchParams(searchParams);
    productsQuery.delete("browse");
    return (
      <Layout>
        <main className="collection-index">
          <header className="collection-index-intro statvs-frame">
            <h1>{pt ? "Conjuntos" : "Collections"}</h1>
            <nav className="piece-picker" aria-label={pt ? "Ambientes" : "Settings"}>
              <LocalizedLink aria-current="page" to="/products?cat=lounge&browse=collections">Lounge</LocalizedLink>
              <LocalizedLink to="/products?cat=dining&type=sets">{pt ? "Refeições" : "Dining"}</LocalizedLink>
            </nav>
            <LocalizedLink className="collection-index-link statvs-text-link" to={`/products?${productsQuery}`}>{pt ? "Ver produtos" : "View products"}</LocalizedLink>
          </header>
          <section className="collection-index-grid statvs-frame" aria-label={pt ? "Conjuntos" : "Collections"}>
            {editorialCollections.map(({ key, name, image }, index) => (
              <LocalizedLink key={key} className="collection-index-card" to={`/products?${new URLSearchParams({ cat: activeCategory, collection: key })}`}>
                {image && <StudioImage src={image} srcSet={productSrcSet(image)} sizes="(max-width: 760px) 100vw, 50vw" alt="" loading={index ? "lazy" : "eager"} decoding="async" />}
                <div className="collection-index-caption">
                  <h2>{name}</h2>
                  <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.25">
                    <path d="M2.5 8h10.75M9 3.75 13.25 8 9 12.25" />
                  </svg>
                </div>
              </LocalizedLink>
            ))}
            {!editorialCollections.length && <p>{pt ? "Não há conjuntos nesta categoria." : "There are no collections in this category."}</p>}
          </section>
        </main>
      </Layout>
    );
  }

  return (
    <Layout>
      {!isLanding && !hasSearch && <CategoryRail className="terrace-categories" aria-label={pt ? 'Mudar de categoria' : 'Switch category'}>
        {offeredCategories.map(category => <LocalizedLink key={category.key} aria-current={activeCategory === category.key ? 'page' : undefined} to={'/products?cat=' + category.key}>{category.label}</LocalizedLink>)}
      </CategoryRail>}
      {isLanding ? (
        <main className="statvs-catalogue">
          <section className="statvs-catalogue-hero statvs-frame" aria-labelledby="catalogue-title">
            <div className="rd-page-head">
              <h1 id="catalogue-title" className="rd-title ff">Products</h1>
              <LocalizedLink to="/products?cat=lounge&browse=collections" className="statvs-text-link">{pt ? 'Ver conjuntos' : 'Browse collections'} ↗</LocalizedLink>
            </div>

          </section>
          <div className="rd-products-layout">
            <CategoryGrid categories={offeredCategories} label={currentLang === "pt" ? "Categorias de produtos" : "Product categories"} />
          </div>
        </main>
      ) : (
        <>
          <div className={compactIntro ? "collection-compact-intro statvs-frame" : undefined}>
          {!hasSearch && activeBanner && (isSpecificCollectionPage || activeCategory === "statues") && (
            <section className={`prod-banner ${isSpecificCollectionPage ? "collection-hero-banner" : "catalogue-category-banner"} ${compactIntro ? "collection-hero-compact" : ""} ${collectionParam === "bali" ? "bali-collection-hero" : ""} ${collectionParam === "florida" ? "florida-collection-hero" : ""} ${collectionParam === "berlin" ? "berlin-collection-hero" : ""}`}>
              {collectionHeroVideo && !prefersReducedMotion ? (
                <LoopingFilm key={collectionHeroVideo} file={collectionHeroVideo} poster={collectionHeroPoster} pt={pt} />
              ) : (
                <StudioImage src={collectionHeroPoster} srcSet={productSrcSet(collectionHeroPoster)} sizes="100vw" alt="" decoding="async" fetchPriority="high" style={{ objectFit: !collectionHeroVideo && activeBanner === collectionCovers.get(collectionParam) ? "contain" : undefined, objectPosition: selectedCategory.bannerPosition || "center" }} />
              )}
            </section>
          )}
          <div className={`rd-page-head catalogue-results-heading ${hasBrowseViews ? "catalogue-category-head" : ""} ${hasSearch ? "search-head" : ""} ${isKitchenCategory && !hasSearch ? "kitchen-page-head" : ""} ${isSpecificCollectionPage ? "collection-page-head" : ""}`}>
            {isSpecificCollectionPage && EDITORIAL_COLLECTION_KEYS.has(collectionParam) ? (
              <LocalizedLink className="statvs-text-link" to={`/products?cat=${activeCategory}&browse=collections`}>{pt ? "Voltar aos conjuntos" : "Back to collections"}</LocalizedLink>
            ) : <button type="button" className="rd-back-to-cats" onClick={goBackFromProducts}>
              <span aria-hidden="true">←</span> Products
            </button>}
            {hasBrowseViews && !dining && editorialCollections.length > 0 && <LocalizedLink className="statvs-text-link catalogue-collections-link" to={`/products?cat=${activeCategory}&browse=collections`}>{pt ? "Explorar conjuntos" : "Explore collections"}</LocalizedLink>}
            {hasSearch ? (
              <>
                <h1 className="rd-title ff">Search results</h1>
              </>
            ) : (
              <>

                <h1 className="rd-title ff">{isKitchenCategory ? kitchenPageTitle : isSpecificCollectionPage ? collectionGroups.find(item => item.key === collectionParam)?.name || selectedCategory.title : selectedCategory.title}</h1>
                {isBuiltInKitchen && <p className="rd-lede fs">{kitchenPageCopy}</p>}
              </>
            )}
          </div>
          </div>

          <main className={`rd-products-layout ${isKitchenCategory && !hasSearch ? "kitchen-products-layout" : ""} ${isSpecificCollectionPage ? "collection-products-layout" : ""} catalogue-results-layout`}>
            <section>
              {hasSearch && (
                <>
                  <form className="rd-results-search" role="search" onSubmit={submitResultsSearch}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none">
                      <circle cx="10.8" cy="10.8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                      <path d="m15.7 15.7 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    <label className="sr-only" htmlFor="results-search-input">{currentLang === "pt" ? "Pesquisar produtos, conjuntos ou materiais" : "Search products, collections or materials"}</label>
                    <input
                      id="results-search-input"
                      className="ff"
                      type="search"
                      value={searchInput}
                      autoComplete="off"
                      placeholder={currentLang === "pt" ? "Pesquisar produtos, conjuntos ou materiais" : "Search products, collections or materials"}
                      onChange={(event) => setSearchInput(event.target.value)}
                    />
                    <button type="submit" className="fs">Search <span aria-hidden="true">→</span></button>
                  </form>
                  <div className="rd-search-scopes" role="group" aria-label={currentLang === "pt" ? "Filtrar resultados por categoria" : "Filter search results by category"}>
                    <button type="button" className={!activeCategory ? "active" : ""} aria-pressed={!activeCategory} onClick={() => setSearchScope(null)}>
                      <span>All</span><small data-no-translate>{searchCountProducts.length}</small>
                    </button>
                    {searchCategoryCounts.map((category) => (
                      <button key={category.key} type="button" className={activeCategory === category.key ? "active" : ""} aria-pressed={activeCategory === category.key} onClick={() => setSearchScope(category.key)}>
                        <span>{category.label}</span><small data-no-translate>{category.count}</small>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {!hasSearch && isKitchenCategory && (
                <div className="rd-kitchen-tabs" role="group" aria-label={pt ? "Tipos de cozinha" : "Kitchen types"}>
                  <button
                    type="button"
                    className={!isBuiltInKitchen ? "active" : ""}
                    aria-pressed={!isBuiltInKitchen}
                    onClick={() => updateProductQuery({ cat: "kitchen", mode: null, collection: null, subcat: null, type: null })}
                  >Modular Kitchens</button>
                  <button
                    type="button"
                    className={isBuiltInKitchen ? "active" : ""}
                    aria-pressed={isBuiltInKitchen}
                    onClick={() => updateProductQuery({ cat: "kitchen", mode: "built-in", collection: null, subcat: null, type: null })}
                  >Built-in Kitchens</button>
                </div>
              )}

              {!hasSearch && isKitchenCategory && !isBuiltInKitchen && (
                <nav className="kitchen-ranges" data-no-translate aria-label={pt ? "Gamas de cozinhas" : "Kitchen ranges"}>
                  {kitchenCollections.map(({ key, label, count }) => (
                    <LocalizedLink key={key} to={"/products?cat=kitchen&collection=" + key}
                      aria-current={key === activeKitchenCollection ? "page" : undefined}>
                      <img {...kitchenCollectionPhotos[key]} sizes="33vw" loading="lazy" alt="" />
                      <span>{label}</span>
                      <small>{count} {pt ? "módulos" : "modules"}</small>
                    </LocalizedLink>
                  ))}
                </nav>
              )}
              {activeKitchenCollection && !hasSearch && (
                <LocalizedLink className="kitchen-all" to="/products?cat=kitchen" data-no-translate>
                  ← {pt ? "Ver todas as gamas" : "All ranges"}
                </LocalizedLink>
              )}
              {dining && <CategoryRail data-no-translate className="dining-types" aria-label={pt ? "Tipo de peça" : "Piece type"}>
                {diningTypes.map(([value, en, label]) => <LocalizedLink key={value}
                  aria-current={value === (typeParam === "bar-stool" ? "bar" : typeParam) ? "page" : undefined}
                  to={"/products?cat=dining" + (value ? "&type=" + value : "")}>{pt ? label : en}</LocalizedLink>)}
              </CategoryRail>}
              {!compactCollection && <CatalogueToolbar
                fields={fields}
                count={displayedProducts.length}
                hasSearch={hasSearch}
                pt={pt}
                sort={sortBy}
                view={viewMode}
                onChange={(changes) => updateProductQuery({ ...(activeCategory && Object.hasOwn(changes, "type") ? { cat: activeCategory } : {}), ...changes })}
              />}


              {hasSearch && collectionSearchMatch && (
                <section className="rd-collection-choice search-collection-choice" aria-label={pt ? "Conjunto encontrado" : "Matching collection"}>
                  <button
                    type="button"
                    className="rd-collection-choice-card"
                    onClick={() => goTo(collectionSearchMatch.path)}
                  >
                    {collectionSearchImage && <StudioImage src={collectionSearchImage} srcSet={productSrcSet(collectionSearchImage)} sizes="(max-width: 640px) 100vw, 40vw" alt="" loading="lazy" decoding="async" />}
                    <div>
                      <span className="rd-kicker fs">Collection</span>
                      <h3 className="ff">{collectionSearchMatch.name}</h3>
                      <p className="fs" data-no-translate>{productCount(collectionSearchMatch.count, pt)} · {pt ? "Abrir conjunto" : "Open collection"}</p>
                    </div>
                  </button>
                </section>
              )}
              {displayedProducts.length === 0 ? (
                hasSearch ? (
                  <div className="rd-search-empty" role="status">
                    <span className="rd-kicker fs">No results for</span>
                    <h2 className="ff" data-no-translate>“{queryParam}”</h2>
                    <p className="fs">Try a product type, collection or material, or ask our showroom team for help.</p>
                    <div className="rd-search-empty-actions">
                      {["Modular sofas", "Parasols", "Outdoor kitchens", "Sun loungers"].map((suggestion) => (
                        <button key={suggestion} type="button" onClick={() => goTo(`/products?q=${encodeURIComponent(suggestion)}`)}>{suggestion}</button>
                      ))}
                    </div>
                    <LocalizedLink className="rd-search-empty-contact fs" to="/contact">Ask the showroom team <span aria-hidden="true">→</span></LocalizedLink>
                  </div>
                ) : (
                  <div className="rd-empty-state fs" role="status" style={{ textAlign: "center", padding: "64px 24px", color: "var(--text-grey)" }}>
                    {fields.some(field => field.value && field.key !== "collection")
                      ? (pt ? "Não há produtos com estes filtros. Experimente retirar um deles." : "No products match these filters. Try removing one.")
                      : activeCategory === "tables"
                      ? (currentLang === "pt" ? "Ainda não há mesas de centro ou apoio publicadas individualmente. Os conjuntos continuam na secção Lounge." : "No individual coffee or side tables are listed yet. Furniture sets remain in Lounge.")
                      : isBuiltInKitchen
                      ? "Built-in kitchen products are being curated. Contact the showroom for current options."
                      : "No pieces in this category yet. Contact the showroom."}
                    <div className="catalogue-recovery">
                      <LocalizedLink className="statvs-text-link" to={activeCategory === "tables" ? "/products?cat=lounge" : "/products"}>{pt ? "Explorar mobiliário" : "Explore furniture"} →</LocalizedLink>
                      <LocalizedLink className="statvs-text-link" to={"/contact?enquiry=1&product=" + encodeURIComponent(selectedCategory?.label || "Outdoor furniture")}>{pt ? "Pedir informações" : "Ask the showroom"} ↗</LocalizedLink>
                    </div>
                  </div>
                )
              ) : viewMode === "grid" ? (
                <div className={`rd-product-grid editorial${compactCollection && displayedProducts.length === 2 ? " collection-pair" : ""}`}>
                  {displayedProducts.map((product, index) => {
                    const thumbnail = cataloguePhoto(product);
                    const ambient = hasImage(product) ? ambientPhoto(product) : undefined;
                    // Phones show two columns, except for a collection of two pieces.
                    const phoneSize = compactCollection && displayedProducts.length === 2 ? "90vw" : "calc(50vw - 24px)";
                    const cardSizes = `(max-width: 760px) ${phoneSize}, ` + (compactCollection ? "50vw" : "(max-width: 1100px) 50vw, 33vw");
                    return (
                    <article key={product.id || product.name} className={`rd-product-card studio-product product-white-card${ambient && ambient !== thumbnail ? " has-ambient" : ""}`}>
                      <div className="rd-product-media">
                        <FavoriteButton
                          product={favPayload(product)}
                          earlierId={earlierId(product)}
                          size={16}
                          style={{ position: "absolute", top: 12, right: 12 }}
                        />
                        {hasImage(product)
                          ? <StudioImage src={thumbnail} srcSet={productSrcSet(thumbnail)} whiteCanvas={isSicilySetCard(product)} sizes={cardSizes} alt={(pt && product.ptName) || product.name} loading={index < 4 ? "eager" : "lazy"} fetchPriority={index < 4 ? "high" : "auto"} decoding="async" />
                          : <NoImagePlaceholder />}
                        {ambient && ambient !== thumbnail && <AmbientPhoto src={ambient} sizes={cardSizes} />}
                        {hasImage(product) && <button className="quick-look" type="button" aria-haspopup="dialog"
                          aria-label={(pt ? "Vista rápida: " : "Quick view: ") + titleOf(product)}
                          onClick={() => setPreviewId(product.id)}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                            <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>
                          </svg>
                        </button>}
                      </div>
                      <div className="rd-product-info">
                        {cardLabel(product) && <span className="rd-product-cat fs">{cardLabel(product)}</span>}
                        <h3 className="ff"><LocalizedLink className="rd-card-link" data-no-translate to={productRoute(product)} state={{ product }}>{pt && product.ptName ? product.ptName : product.name}</LocalizedLink></h3>
                      </div>
                    </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rd-product-list">
                  {displayedProducts.map((product) => (
                    <article key={product.id || product.name} className="rd-product-row studio-product product-white-card">
                      {hasImage(product)
                        ? <StudioImage src={cataloguePhoto(product)} srcSet={productSrcSet(cataloguePhoto(product))} whiteCanvas={isSicilySetCard(product)} sizes="(max-width: 760px) calc(100vw - 48px), 220px" alt={(pt && product.ptName) || product.name} loading="lazy" decoding="async" />
                        : <NoImagePlaceholder list />}
                      <div>
                        <span className="rd-kicker fs">{product.parentId && !product.originalPhotos ? (pt ? "Imagem IA" : "AI view") : isSoldAsSet(product) ? (pt ? "Conjunto" : "Set") : productBrandLabel(product)}</span>
                        <h3 className="ff"><LocalizedLink className="rd-card-link" data-no-translate to={productRoute(product)} state={{ product }}>{pt && product.ptName ? product.ptName : product.name}</LocalizedLink></h3>
                        {product.desc && <p className="rd-lede fs">{(pt && ptTaglines[product.id]) || product.copy?.[pt ? 1 : 0] || product.desc}</p>}
                      </div>
                      <FavoriteButton
                        product={favPayload(product)}
                        earlierId={earlierId(product)}
                        size={16}
                        style={{ position: "relative" }}
                      />
                    </article>
                  ))}
                </div>
              )}
            </section>
          </main>
          {preview && <PhotoViewer products pt={pt} index={previewIndex} count={previews.length}
            label={titleOf(preview)} onSelect={index => setPreviewId(previews[index].id)} onClose={() => setPreviewId(null)}
            caption={<>
              <div className="viewer-name" aria-live="polite">
                {(illustrated(preview) || preview.publishedCorrection) && <small>{cardLabel(preview)}</small>}
                {titleOf(preview)}
              </div>
              <div className="viewer-actions">
                <FavoriteButton product={favPayload(preview)} earlierId={earlierId(preview)} size={18} />
                <LocalizedLink className="viewer-link" to={productRoute(preview)} state={{ product: preview }}>
                  {pt ? "Ver produto" : "View product"} <span aria-hidden="true">→</span>
                </LocalizedLink>
              </div>
            </>}>
            <StudioImage key={preview.id} src={cataloguePhoto(preview)} whiteCanvas={isSicilySetCard(preview)} alt={titleOf(preview)} />
          </PhotoViewer>}
        </>
      )}
    </Layout>
  );
};

export default PRODUCTS_PAGE;
