import StudioImage from '../components/StudioImage'
import { tableChoice } from '../data/tableFinishes'
import TableFinishes from '../components/TableFinishes'
import { diningPieces, photosOfPiece } from '../data/diningPieces';
import ChairFinishes from "../components/ChairFinishes";
import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import PhotoViewer from "../components/PhotoViewer";
import NotFound from "./NotFound";
import { whatsappUrl } from "../utils/whatsapp";
import { productSrcSet } from "../utils/imageVariants";
import { sizeText } from "../utils/sizeText";
import { specText } from "../utils/specText";
import { productThumbnail } from "../utils/productThumbnail";
import { isInternalCode, productCollectionLabel } from "../utils/productLabels";
import { glatzDetails } from "../data/glatzDetails";
import { kitchenCollectionPhotos } from "../data/kitchenHero";
import { kitchenDetails } from "../data/kitchenDetails";
import { demoProducts, demoProductIds } from "../data/demoProducts";
import { listCover } from '../data/listCovers'
import { approvedExtraPhoto, approvedWhitePhoto, isApprovedWhitePhoto, parasolPhoto } from '../data/approvedWhitePhotos'
import { dunaProduct, publishedCorrectionProducts, publicSearchProducts, referenceOnlyIds, selectedCatalogueProduct } from "../data/productCatalog";
import { baliProductById, retiredBaliProductIds } from "../data/baliCollection";
import { floridaProductById, retiredFloridaProductIds } from "../data/floridaCollection";
import { berlinProductById, retiredBerlinProductIds } from "../data/berlinCollection";
import { limitPageImages } from "../config/contentLimits";
import { withoutMaterialSwatches } from "../data/materialSwatchImages";
import { formatFacetLabel, getProductFacets, normalizeProduct } from "../data/productTaxonomy";
import { getLangFromPath, withLang } from "../utils/language";
import sicilyCornerImg from "../assets/images/sicily-corner.jpg";
import sicilyCentreImg from "../assets/images/sicily-centre.jpg";
import sicilyOttomanImg from "../assets/images/sicily-ottoman.jpg";
import { withDisplayOverride } from '../data/displayOverrides'
import { savedAs, savedView } from '../data/savedViews'
import { getColourTarget, getLocalColourProduct, productColourViews } from '../dev/colour-preview/targets';
import { getFabricView, getStudyView } from '../dev/colour-preview/variants';
import { setScene, terraceScene } from '../data/terraceScenes';
import { ptKitchenNames } from '../data/kitchenNamesPt';
import { ptTaglines, ptSpecValue, sicilyPartNames } from '../data/productCopyPt';
import { shortTexts, shownWith } from '../data/productTexts';
import { finishName } from '../data/finishNames';
import { filterLabelsPt } from '../data/filterLabelsPt';
import FabricImage from '../dev/colour-preview/FabricImage';
import { catalogueRedirect } from '../data/catalogueAliases';
import { cataloguePhotos } from '../data/cataloguePhotos';
import { originalById } from '../data/collectionOriginals';
import { discontinuedCatalogueProductIds } from '../data/discontinuedCatalogueProducts';
import { fixedFrames } from '../data/fixedFrames';
import { useFavorites } from '../FavoritesContext';
import { earlierSavedId, terraceItem, selectionLine, fabricFor, fabricCode } from '../utils/terrace';
import { finishLibrary } from '../data/fabrics';

const ProductColourPicker = lazy(() => import('../dev/colour-preview/ProductColourPicker'));

const displayDimension = (value) => /^(todo:|see source sheet)/i.test(String(value || '').trim())
  ? 'Available on request'
  : value;

// Field of the row, and the heading in English and Portuguese.
const DIMENSION_COLUMNS = [["w", "W", "L"], ["d", "D", "P"], ["h", "H", "A"], ["sh", "Seat H", "Alt. assento"]];

const isStandaloneDiningTable = (product, facets) => facets.category === "dining"
  && facets.productType.includes("table")
  && !/\b(bar|coffee|side|detail|chairs?|armchairs?|armchiars?)\b/i.test(product.name);

function FrameOptions({ pt, names, selected, onChange, photographed = false, studies = [] }) {
  const study = studies.includes(selected);
  const title = photographed ? (pt ? 'Acabamento de alumínio' : 'Aluminium finish')
    : (pt ? 'Acabamento da estrutura' : 'Frame finish');
  return <div className="frame-options" data-no-translate>
    <div className="finish-heading">
      <strong>{pt ? 'Estrutura' : 'Frame'}{!photographed && <small>{pt ? ' · a confirmar' : ' · to confirm'}</small>}</strong>
      {!photographed && selected && <button className="finish-action" type="button" onClick={() => onChange('')}>
        {pt ? 'Limpar' : 'Clear'}
      </button>}
    </div>
    <div className="frame-choices" role="group" aria-label={title}>
      {names.map(name => <button key={name} type="button" aria-pressed={selected === name} onClick={() => onChange(name)}>
        <span className="frame-tone" data-tone={name} aria-hidden="true"/>
        {finishName(name, pt)}
      </button>)}
    </div>
    <div className="finish-feedback">
      <span>{study ? (pt ? 'Estudo de cor feito a partir das fotografias. Confirme com uma amostra física.' : 'Colour study made from the photographs. Check it against a physical sample.')
        : photographed ? (pt ? 'Acabamento na fotografia' : 'Photographed finish')
        : (pt ? 'Cor indicativa. A fotografia mantém a estrutura original.' : 'Indicative colour. The photo keeps the original frame.')}</span>
    </div>
  </div>;
}

const PRODUCT_DETAIL = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const params = new URLSearchParams(location.search);
  // The query of the last finish chosen. A second click can arrive before React renders the
  // first one, and building it from location.search would then undo the first choice.
  const latestSearch = useRef(location.search);
  useLayoutEffect(() => { latestSearch.current = location.search }, [location.search]);
  const selectedPart = params.get("part");
  const requestedView = params.get('view');
  const requestedSize = params.get('size');
  const requestedFabric = fabricFor(params.get('fabric'))?.name;
  const requestedFrame = params.get('frame');
  const offersFrame = productColourViews[id] && !fixedFrames.has(id);
  // An old link to a product we no longer offer still opens its page, without the buttons to ask for it.
  const withdrawn = discontinuedCatalogueProductIds.has(id) || referenceOnlyIds.has(id);
  const frameFinish = offersFrame ? finishLibrary.base.find(item => item.name === requestedFrame && !item.study)?.name || '' : '';
  const currentLang = getLangFromPath(location.pathname);
  // The Sicily set opens on all its modules together, as on its card, so its numbered views start one later.
  // That photograph has no fabric versions: with a fabric the page opens on the first module.
  const setFirst = id === "sicily-modular-set" && !selectedPart ? 1 : 0;
  // The picture this address opens on: a numbered view, one Sicily module, or the first.
  const viewIndex = Number(requestedView);
  const partIndex = id === "sicily-modular-set"
    ? ({ corner: 0, centre: 1, ottoman: 2 }[selectedPart] ?? 0)
    : 0;
  const openingImg = requestedView !== null && Number.isInteger(viewIndex) && viewIndex >= 0 && viewIndex < (productColourViews[id]?.length || 0) ? viewIndex + setFirst : requestedFabric ? partIndex + setFirst : partIndex;
  const [activeImg, setActiveImg] = useState(openingImg);
  const [settingFailed, setSettingFailed] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const mobileGallery = useRef(null);
  const mainPhoto = useRef(null);
  const [activeTab, setActiveTab] = useState("specs");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeRelatedFilter, setActiveRelatedFilter] = useState(null);
  // Another address starts the page afresh. This happens while rendering, not in an effect:
  // an effect runs once the page is already on screen and would undo a click made by then.
  const address = JSON.stringify([id, selectedPart, requestedView]);
  const [openedAddress, setOpenedAddress] = useState(address);
  if (openedAddress !== address) {
    setOpenedAddress(address);
    setActiveImg(openingImg);
    setSettingFailed(false);
    setPreviewError(false);
    setActiveTab("specs");
    setLightboxOpen(false);
    setActiveRelatedFilter(null);
  }

  // Before the page is painted, so that the strip on phones never reports its old position.
  useLayoutEffect(() => {

    const alignSelectedImage = () => {
      const track = mobileGallery.current;
      const image = track?.children[activeImg] || track?.firstElementChild;
      if (image) track.scrollLeft = image.offsetLeft - track.firstElementChild.offsetLeft;
    };
    alignSelectedImage();
    window.addEventListener('resize', alignSelectedImage);
    return () => window.removeEventListener('resize', alignSelectedImage);
  }, [id, selectedPart, activeImg]);

  const selectedCatalogItem = selectedCatalogueProduct(id);
  const demoCatalogProducts = (selectedCatalogItem ? [...demoProducts, selectedCatalogItem] : demoProducts).filter((rawProduct) => rawProduct.category !== "kitchen" && rawProduct.category !== "shade");
  const demoKitchenProducts = demoProducts.filter((rawProduct) => rawProduct.category === "kitchen");
  const demoGlatzProducts = demoProducts.filter((rawProduct) => rawProduct.category === "shade");
  const catalogProductDetails = Object.fromEntries(demoCatalogProducts.map((rawProduct) => {
    const product = withDisplayOverride(normalizeProduct(rawProduct));
    const specs = [
      ...product.specs,
      { label: "Category", value: product.categoryLabel },
      { label: "Collection", value: product.collectionName },
      product.supplier && !withdrawn ? { label: "Supplier", value: product.supplier } : null,
      rawProduct.sku ? { label: "SKU", value: rawProduct.sku } : null,
      withdrawn ? null : { label: "Availability", value: "Through the showroom team" },
    ].filter(Boolean);
    return [product.id, {
      ...product,
      id: product.id,
      name: product.name,
      collection: product.collectionName,
      collectionSlug: product.collection,
      tag: product.tag,
      tagline: product.tagline || product.desc,
      images: product.images,
      specs,
      dims: product.dimensions,
      materials: product.materials,
    }];
  }));

  const demoKitchenProductDetails = Object.fromEntries(demoKitchenProducts.map((product) => [product.id, kitchenDetails[product.id]]).filter(([, product]) => product)
    .map(([key, product]) => [key, { ...product, ptName: ptKitchenNames[key] }]));
  const demoGlatzProductDetails = Object.fromEntries(demoGlatzProducts.map((product) => [product.id, glatzDetails[product.id]]).filter(([, product]) => product));

  const allProducts = {
    ...catalogProductDetails,
    ...demoKitchenProductDetails,
    ...demoGlatzProductDetails,
    "sicily-modular-set": {
      id: "sicily-modular-set",
      name: "Sicily Modular Set",
      collection: "Sicily",
      collectionSlug: "sicily",
      category: "lounge",
      tag: "Popular",
      tagline: "A contemporary modular outdoor sofa with generous proportions and flexible configurations.",
      images: [sicilyCornerImg, sicilyCentreImg, sicilyOttomanImg],
      specs: [
        { label: "Type", value: "Modular Sofa Set" },
        { label: "Frame", value: "Premium Aluminium" },
        { label: "Coating", value: "Interpon Powder Coated" },
        { label: "Upholstery", value: "Sunbrella Acrylic Fabric" },
        { label: "Cushion Fill", value: "Quick-dry Foam Core" },
        { label: "Use", value: "Outdoor Lounge" },
      ],
      dims: [
        { piece: "Corner Module", w: "85", d: "85", h: "68", sh: "42" },
        { piece: "Centre Module", w: "75", d: "85", h: "68", sh: "42" },
        { piece: "Ottoman", w: "75", d: "75", h: "42", sh: "-" },
      ],
      materials: ["Sunbrella fabric", "Interpon powder coated aluminium", "Quick-dry foam cushions", "Weather resistant outdoor construction"],
      colorLabel: "Fabric colours",
      colors: [{ name: "Charcoal", hex: "#3a3a3a" }, { name: "Mist", hex: "#dce1e5" }, { name: "Sand", hex: "#c8b99d" }],
    },
  };

  const redirect = catalogueRedirect(id, location.search);
  if (redirect) return <Navigate to={withLang(redirect, currentLang)} replace />;
  const passedProduct = location.state?.product;
  if (retiredBaliProductIds.has(id)) return <Navigate to={withLang("/products?cat=lounge&collection=bali", currentLang)} replace />;
  if (retiredFloridaProductIds.has(id)) return <Navigate to={withLang("/products?cat=dining&collection=florida", currentLang)} replace />;
  if (retiredBerlinProductIds.has(id)) return <Navigate to={withLang("/products?cat=lounge&collection=berlin", currentLang)} replace />;
  const curatedProduct = originalById.get(id) || baliProductById.get(id) || floridaProductById.get(id) || berlinProductById.get(id);
  const correction = curatedProduct || publishedCorrectionProducts.find((item) => item.id === id);
  const localColourProduct = getLocalColourProduct(id);
  const newProduct = id === dunaProduct.id ? dunaProduct : null;
  if (!demoProductIds.has(id) && !correction && !localColourProduct && !newProduct && !selectedCatalogItem) return <NotFound />;
  const baseProduct = correction
    ? {
        ...(allProducts[id] || {}),
        ...(curatedProduct || cataloguePhotos.get(id) || {}),
        ptName: correction.ptName,
        id: correction.id,
        name: correction.name,
        category: correction.category,
        collection: correction.collectionName || correction.collection,
        images: correction.images,
        image: correction.img,
        standalone: correction.standalone,
        publishedCorrection: !correction.originalPhotos,
      }
    : allProducts[id] || localColourProduct || newProduct;
  if (!baseProduct) return <NotFound />;
  const pieces = diningPieces(id);
  const piece = pieces.find(item => item.part === selectedPart);
  const product = piece ? {
    id, category: 'dining', name: piece.name, ptName: piece.ptName, standalone: true,
    // Only the photographed finish; the others are previews of the whole set.
    images: [piece.img, ...photosOfPiece(piece, baseProduct.finishes?.[0].images || baseProduct.images)], image: piece.img, productType: piece.productType,
    copy: piece.originalPhotos ? [
      'Check finishes and individual availability.',
      'Confirme acabamentos e venda em separado.',
    ] : [
      'AI illustration. Check finishes and individual availability.',
      'Ilustração IA. Confirme acabamentos e venda em separado.',
    ],
  } : withDisplayOverride(baseProduct);
  const pt = currentLang === 'pt';
  // A finish may have a different number of original camera angles.
  const selectedFabric = product.photosByFabric?.[requestedFabric] ? requestedFabric : product.photographedFabric;
  const separateFabricPhotos = params.get('fabric-photos') === '1';
  const keepFabricView = product.keepViewOnFabricChange && !separateFabricPhotos;
  const photographedFabric = keepFabricView ? product.photographedFabric : selectedFabric;
  const unmatchedFabricView = keepFabricView && selectedFabric !== photographedFabric;
  const photographedFrame = Object.hasOwn(product.photosByFrame || {}, requestedFrame) ? requestedFrame : product.photographedFrame;
  const requestedFinish = params.get('finish');
  const finish = product.finishes?.find(item => item.key === requestedFinish) || product.finishes?.[0];
  const referenceFinish = id === 'lisbon-dining-armchair' && requestedFinish
    ? product.finishes?.find(item => item.key === params.get('finish-reference')) : null;
  const photographedFinish = referenceFinish || finish;
  const table = tableChoice(id, params);
  // Every table opens on the preview of the chosen finishes, all at the same scale. A set's table
  // follows it with the set photographs, not the illustration whose top is not one of the options.
  const tableSelection = table || null;
  const tablePhotos = table?.model.part ? [table.image, ...baseProduct.images] : [table?.image];
  const gallery = table ? tablePhotos : photographedFinish?.images || product.photosByFrame?.[photographedFrame] || product.photosByFabric?.[photographedFabric] || product.images;
  // The size changes neither the photograph nor the open tab.
  const chooseSize = (sku) => {
    const query = new URLSearchParams(latestSearch.current);
    query.set('size', sku);
    latestSearch.current = '?' + query;
    navigate({ search: '?' + query }, { replace: true });
  };
  const switchFinish = (key, value) => {
    const query = new URLSearchParams(latestSearch.current);
    if (value === query.get(key)) return;
    query.set(key, value);
    if (key === 'finish' && id === 'lisbon-dining-armchair') {
      query.delete('finish-reference');
      const from = photographedFinish?.key;
      const pair = from === 'white-brown-taupe' && value === 'white-brown-white';
      const reverse = from === 'white-brown-white' && value === 'white-brown-taupe';
      if ((pair && safeActiveImg === 1) || (reverse && safeActiveImg === 0)) {
        setActiveImg(pair ? 0 : 1); // both are the verified rear three-quarter view
      } else if (pair || reverse) {
        query.set('finish-reference', from);
        // These two finishes have no equivalent view for the current angle.
      } else {
        setActiveImg(0);
      }
    } else if (key === 'finish-reference') {
      query.delete('finish-reference');
      setActiveImg(0);
    } else if (key === 'fabric' && product.keepViewOnFabricChange) {
      query.delete('fabric-photos');
      if (separateFabricPhotos) setActiveImg(0);
    } else {
      setActiveImg(0);
    }
    latestSearch.current = '?' + query;
    navigate({ search: '?' + query }, { replace: true });
    if (window.innerWidth > 760 && window.innerWidth <= 1100 && (!table || mainPhoto.current?.getBoundingClientRect().bottom < 145)) {
      mainPhoto.current?.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    }
  };
  const photoGallery = withoutMaterialSwatches(gallery);
  const currentGallery = limitPageImages(photoGallery.length ? photoGallery : [product.image || sicilyCornerImg], product)
    .filter(image => !settingFailed || image !== product.settingImage);
  // A fabric study is made from one exact photograph, usually the approved white cover,
  // so that photograph stays in the gallery while a study fabric is selected.
  // A table alone has no fabric to choose: its study would swap the table for the whole set.
  const studyView = productColourViews[id] || piece?.part === 'table' ? null : getStudyView(id, requestedFabric, photographedFrame);
  const usesDefaultPhotos = !selectedPart && !table && requestedView === null
    && !requestedFinish && !requestedFrame && (!requestedFabric || Boolean(studyView));
  const approvedMain = usesDefaultPhotos ? approvedWhitePhoto(id) || (requestedSize ? undefined : parasolPhoto(id)) : undefined;
  const approvedExtra = usesDefaultPhotos ? approvedExtraPhoto(id) : undefined;
  // Start with the camera view used by the fabric renderer. A catalogue
  // cover can show a different number of pieces or another frame finish.
  const wholeSet = setFirst ? listCover(id) : undefined;
  const galleryOrder = productColourViews[id]
    ? [wholeSet, ...currentGallery, approvedMain, approvedExtra]
    : [approvedMain, ...currentGallery, approvedExtra];
  // A labelled digital terrace illustration closes the standard gallery. It shows the
  // catalogue fabric, so it is left out while another fabric's own photographs are open.
  // It shows the frame the page opens with too: another finish has its own illustration or none.
  const openingFrame = !requestedFrame || (product.photosByFrame && photographedFrame === product.photographedFrame);
  // A table's shows the finishes it opens with. A piece of a set has the illustration of the set.
  const showsScenes = !requestedFinish && !separateFabricPhotos;
  const ownScene = !selectedPart && (!table || table.original) ? terraceScene(id, table || openingFrame ? undefined : requestedFrame) : undefined;
  const scenes = showsScenes ? [ownScene, setScene(id)].filter(Boolean) : [];
  const originals = [...new Set([...galleryOrder, ...scenes].filter(Boolean))];
  const studioPosition = index => Math.max(0, currentGallery.indexOf(originals[index]));
  const safeActiveImg = activeImg < originals.length ? activeImg : 0;
  const onScene = scenes.includes(originals[safeActiveImg]);
  const inSetting = onScene || Boolean(product.settingImage && originals[safeActiveImg] === product.settingImage);
  // Catalogue photographs take priority over older colour studies with different geometry.
  const views = originals.map((image, index) => {
    if (scenes.includes(image) || image === wholeSet) return {};
    if (studyView) return image === studyView.model.original ? studyView : {};
    const view = getFabricView(getColourTarget(id, null, studioPosition(index)), requestedFabric);
    return isApprovedWhitePhoto(image) || view.model?.sampleOnly || product.sampleOnly ? { ...view, referenceOnly: true } : view;
  });
  const onStudyPhoto = Boolean(studyView) && originals[safeActiveImg] === studyView.model.original;
  // Photographs without a view of their own offer the choices of the first one that has.
  const onWholeSet = Boolean(wholeSet) && originals[safeActiveImg] === wholeSet;
  const { model: previewTarget, colour: previewColour } = studyView || views[inSetting || onWholeSet ? setFirst : safeActiveImg];
  const hasColourPreview = Boolean(previewTarget);
  const images = originals.map((image, index) => views[index].referenceOnly ? image : views[index].colour?.image || image);
  // Lightbox, gallery and quote use the same choice, including after a refresh.
  const updatePreference = (key, value) => {
    const next = new URLSearchParams(location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    if (!studyView && !inSetting && !onWholeSet && (safeActiveImg || selectedPart || next.has('view'))) next.set('view', String(studioPosition(safeActiveImg)));
    if ((inSetting || onWholeSet) && key === 'fabric') next.delete('view');
    navigate({ search: next.toString(), hash: location.hash }, { replace: true, state: location.state });
  };
  const chooseFabric = colour => {
    if (studyView) setActiveImg(Math.max(0, originals.indexOf(studyView.model.original)));
    else if (inSetting || !currentGallery.includes(originals[safeActiveImg])) setActiveImg(setFirst);
    updatePreference('fabric', colour ? fabricCode(colour.name) : '');
    setPreviewError(false);
  };
  const previewImageError = index => {
    if (product.settingImage && originals[index] === product.settingImage) {
      setSettingFailed(true);
      if (inSetting) setActiveImg(0);
    } else if (index === safeActiveImg && views[index].colour) {
      updatePreference('fabric', '');
      setPreviewError(true);
    }
  };
  const displayName = product.id === "sicily-modular-set" && sicilyPartNames[selectedPart] ? sicilyPartNames[selectedPart][pt ? 1 : 0]
    : pt && product.ptName ? product.ptName
    : product.id === "bermuda-divano"
      ? ({ left: "Bermuda Left Lounge Chair", center: "Bermuda Ottoman", right: "Bermuda Right Lounge Chair" }[selectedPart] || product.name)
    : product.name;
  const imageAlt = index => [piece && index ? (pt ? baseProduct.ptName || baseProduct.name : baseProduct.name) : displayName, finish?.captions[pt ? 1 : 0], (pt ? 'Vista ' : 'View ') + (index + 1)].filter(Boolean).join(' · ');
  const goTo = (path) => navigate(withLang(path, currentLang));
  const goBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
      return;
    }
    goTo("/products");
  };

  // Carry the product (and a sensible interest) into the enquiry form.
  const interest = { shade: "Shade Solutions", kitchen: "Outdoor Kitchens" }[product.category] || "Outdoor Furniture";
  const selectedSize = product.sizeOptions?.find((option) => option.sku === requestedSize) || product.sizeOptions?.[0];
  const studioIndex = inSetting ? 0 : studioPosition(safeActiveImg);
  const configuration = tableSelection ? ['Ceramic top · ' + tableSelection.top.name, 'Tampo cerâmico · ' + tableSelection.top.pt] : finish?.captions || product.captions?.[studioIndex] || (previewTarget?.label && !onWholeSet ? [previewTarget.label, previewTarget.ptLabel] : null);
  const photoFabric = product.photoFabrics?.[studioIndex];
  const selection = terraceItem({
    product, name: displayName, image: (tableSelection?.model.part && tableSelection.image) || piece?.img || finish?.images[0] || images[inSetting ? 0 : safeActiveImg], top: tableSelection?.top.code, configuration, finish: finish?.key, part: selectedPart,
    view: productColourViews[id] ? savedView(id, studioIndex) : 0,
    colour: previewColour || views[0].colour || (selectedFabric ? { name: selectedFabric } : undefined), frame: tableSelection?.frame.name || photographedFrame || (offersFrame && frameFinish), size: tableSelection?.size || selectedSize,
    // The showroom and the supplier know the kitchens by their English name.
    reference: pt && ptKitchenNames[id] ? product.name : undefined
  });
  const entry = savedAs(selection, earlierSavedId({ product, part: selectedPart }, selection.id), isFavorite);
  const saved = isFavorite(entry.id);
  const enquiryName = selectionLine(selection, pt, false);
  const proposalPath = `/contact?${new URLSearchParams({ enquiry: "1", product: enquiryName, interest })}`;

  const kitchenRange = product.collectionSlug || passedProduct?.collection;
  const kitchenHero = product.category === "kitchen"
    ? kitchenCollectionPhotos[kitchenRange]
    : null;

  const dimensionRows = product.dims || product.dimensions || [];
  // A column, or the whole tab, without a single value is not drawn.
  const dimensionColumns = DIMENSION_COLUMNS.filter(([side]) => dimensionRows.some((row) => row[side] && row[side] !== "-"));
  const availableTabs = [
    { key: "specs", label: "Specs", available: (product.specs || []).length > 0 },
    { key: "dimensions", label: "Dimensions", available: dimensionColumns.length > 0 },
    { key: "materials", label: "Materials", available: (product.materials || []).length > 0 },
  ].filter((tab) => tab.available);
  const effectiveActiveTab = availableTabs.some((tab) => tab.key === activeTab)
    ? activeTab
    : availableTabs[0]?.key || "specs";
  const isSameCollection = product.category === "kitchen" || product.id === "sicily-modular-set";
  const relatedProducts = (() => {
    if (product.id === "sicily-modular-set") {
      return [
        { id: "sicily-corner-module", part: "corner", name: sicilyPartNames.corner[0], ptName: sicilyPartNames.corner[1], collectionName: "Sicily", category: "lounge", productType: ["modular"], img: sicilyCornerImg },
        { id: "sicily-centre-module", part: "centre", name: sicilyPartNames.centre[0], ptName: sicilyPartNames.centre[1], collectionName: "Sicily", category: "lounge", productType: ["modular"], img: sicilyCentreImg },
        { id: "sicily-ottoman", part: "ottoman", name: sicilyPartNames.ottoman[0], ptName: sicilyPartNames.ottoman[1], collectionName: "Sicily", category: "lounge", productType: ["pouf"], img: sicilyOttomanImg },
      ].filter((piece) => piece.part !== selectedPart)
        .map((piece) => ({ ...piece, route: `/product/sicily-modular-set?part=${piece.part}` }));
    }
    const currentFacets = getProductFacets(product);
    const isDiningTable = isStandaloneDiningTable(product, currentFacets);
    // A kitchen is put together from different modules of one range.
    const isKitchen = currentFacets.category === "kitchen";
    const sameFamily = facets => Boolean(currentFacets.collection) && facets.collection === currentFacets.collection;
    const sameType = facets => facets.productType.some((type) => currentFacets.productType.includes(type));
    return [...new Map(publicSearchProducts
      .filter((item) => item.id !== product.id && !/\bdetail\b/i.test(item.name)
        && (getProductFacets(item).category === currentFacets.category || sameFamily(getProductFacets(item))))
      .map((item) => [item.id, item])).values()]
      .map((item) => ({ item, facets: getProductFacets(item) }))
      .filter(({ item, facets }) => !isDiningTable || (
        isStandaloneDiningTable(item, facets)
        || sameFamily(facets)
      ))
      .sort((a, b) => {
        const score = ({ facets }) => (sameFamily(facets) ? 20 : 0)
          + (sameType(facets) !== isKitchen ? 6 : 0)
          + (isDiningTable && sameFamily(facets) && facets.productType.some((type) => ["chair", "armchair"].includes(type)) ? 8 : 0)
          + facets.materialFamilies.filter((material) => currentFacets.materialFamilies.includes(material)).length;
        return score(b) - score(a);
      })
      .map(({ item }) => item);
  })();
  const currentFacets = getProductFacets(product);
  const isCornerProduct = currentFacets.category === "lounge" && /\bcorner\b|\bsectional\b|\bl[- ]shaped\b/i.test([
    product.name, product.tagline, product.desc, ...(product.specs || []).map((spec) => `${spec.label} ${spec.value}`),
  ].join(" "));
  const relatedFilterOptions = [
    ...(isCornerProduct ? [{ key: "corner", label: currentLang === "pt" ? "Sofás de canto" : "Corner sofas" }] : []),
    ...currentFacets.productType.map((type) => ({
      key: `type:${type}`,
      label: currentLang === "pt"
        ? (type === "modular" && currentFacets.category === "lounge" ? "Sofás modulares" : filterLabelsPt[type] || formatFacetLabel(type))
        : (type === "modular" && currentFacets.category === "lounge" ? "Modular sofas" : formatFacetLabel(type)),
    })),
    ...currentFacets.materialFamilies.map((material) => ({
      key: `material:${material}`,
      label: currentLang === "pt" ? `Material: ${filterLabelsPt[material] || formatFacetLabel(material)}` : formatFacetLabel(material),
    })),
  ].filter((option) => relatedProducts.some((item) => {
    const facets = getProductFacets(item);
    if (option.key === "corner") return /\bcorner\b|\bsectional\b|\bl[- ]shaped\b/i.test(`${item.name} ${item.tagline || ""} ${item.desc || ""}`);
    if (option.key.startsWith("type:")) return facets.productType.includes(option.key.slice(5));
    if (option.key.startsWith("material:")) return facets.materialFamilies.includes(option.key.slice(9));
    return false;
  }));
  const visibleRelatedProducts = relatedProducts.filter((item) => {
    if (!activeRelatedFilter) return true;
    const facets = getProductFacets(item);
    if (activeRelatedFilter === "corner") return /\bcorner\b|\bsectional\b|\bl[- ]shaped\b/i.test(`${item.name} ${item.tagline || ""} ${item.desc || ""}`);
    if (activeRelatedFilter.startsWith("type:")) return facets.productType.includes(activeRelatedFilter.slice(5));
    if (activeRelatedFilter.startsWith("material:")) return facets.materialFamilies.includes(activeRelatedFilter.slice(9));
    return true;
  }).slice(0, 6);
  const photographedFrames = product.photosByFrame && <FrameOptions pt={pt} names={Object.keys(product.photosByFrame)}
    selected={photographedFrame} photographed studies={product.studyFrames} onChange={name => switchFinish('frame', name)} />;
  // A parasol lists the classes of its fabrics where other products list colours.
  const fabricClasses = product.colors?.length && product.colors.every(({ name }) => /^Class \d$/.test(name)) && product.colors.map(({ name }) => name.slice(6)).reverse();
  const dimensionText = (value) => (pt ? ptSpecValue : specText)(displayDimension(value))
  const viewName = image => !product.settingImage ? ''
    : image === product.settingImage ? (pt ? 'Ambiente' : 'In setting')
      : scenes.includes(image) ? (pt ? 'Ilustração IA' : 'AI illustration') : (pt ? 'Estúdio' : 'Studio');
  // Always on the page: a screen reader only speaks a change in a region it already knows.
  const news = [
    photographedFabric && !previewColour && `${pt ? 'Tecido na fotografia' : 'Photographed fabric'}: ${photographedFabric.replace('Lead Chine', 'Lead Chiné')}`,
    onScene && (pt ? 'Ilustração IA de ambiente' : 'AI illustration of a setting'),
    settingFailed && (pt ? 'A fotografia de ambiente está indisponível.' : 'The setting photo is unavailable.'),
    activeRelatedFilter && (visibleRelatedProducts.length === 1 ? (pt ? '1 recomendação' : '1 recommendation')
      : `${visibleRelatedProducts.length} ${pt ? 'recomendações' : 'recommendations'}`),
  ].filter(Boolean).join('. ');

  const renderTab = () => {
    if (effectiveActiveTab === "dimensions") {
      return (
        <>
          <table className="rd-dim-table fs">
            <caption className="sr-only" data-no-translate>{pt ? `Medidas: ${displayName}` : `Dimensions: ${displayName}`}</caption>
            <thead>
              <tr>
                <th scope="col" data-no-translate>{pt ? "Peça" : "Piece"}</th>
                {dimensionColumns.map(([side, en, ptHeading]) => <th key={side} scope="col" data-no-translate>{pt ? ptHeading : en}</th>)}
              </tr>
            </thead>
            <tbody data-no-translate>
              {dimensionRows.map((row) => (
                <tr key={row.piece}>
                  <th scope="row">{pt && row.piece === product.name ? displayName : dimensionText(row.piece)}</th>
                  {dimensionColumns.map(([side]) => <td key={side}>{dimensionText(row[side])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {dimensionRows.filter((row) => row.note).map((row) => <p key={row.piece} className="fs" data-no-translate style={{ marginTop: 12, fontSize: 12, lineHeight: 1.6, color: "var(--text-grey)" }}>* {dimensionText(row.note)}</p>)}
        </>
      );
    }

    if (effectiveActiveTab === "materials") {
      return (
        <div className="rd-spec-list fs">
          {(product.materials || []).map((material) => (
            <div key={material}>
              <span data-no-translate>{pt ? ptSpecValue(material) : specText(material)}</span>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="rd-spec-list fs">
        {(product.specs || []).map((spec) => (
          <div key={spec.label}>
            <span>{spec.label}</span>
            <strong data-no-translate>{pt ? ptSpecValue(spec.value) : specText(spec.value)}</strong>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Layout>
      <div className="rd-detail-topbar">
        <button type="button" className="rd-detail-back" onClick={goBack}>
          <span aria-hidden="true">←</span>
          <span data-no-translate>{currentLang === "pt" ? "Voltar" : "Back"}</span>
        </button>
      </div>

      <main>
      <p className="sr-only" aria-live="polite" data-no-translate>{news}</p>
      <div className="rd-detail-layout">
        <section className={`rd-gallery-sticky${product.copy ? ' catalogue-gallery' : hasColourPreview && !studyView ? ' colour-preview-gallery' : ''}`} aria-label={pt ? "Fotografias do produto" : "Product gallery"}>
          <div className="rd-thumbs" hidden={images.length < 2}>
            {images.map((image, index) => (
              <button
                key={originals[index]}
                type="button"
                aria-label={(pt ? `Ver imagem ${index + 1}` : `View image ${index + 1}`) + (viewName(image) ? `, ${viewName(image)}` : "")}
                aria-pressed={safeActiveImg === index}
                onClick={() => { setActiveImg(index); setPreviewError(false); }}
                style={{ padding: 0, border: "none", background: "none", cursor: "pointer", display: "block" }}
              >
                <FabricImage view={views[index]}
                  src={image}
                  srcSet={productSrcSet(image)}
                  sizes="72px"
                  alt={imageAlt(index)}
                  className={`rd-thumb ${safeActiveImg === index ? "active" : ""}`}
                  loading="lazy"
                  decoding="async"
                />
                {product.settingImage && <span className="colour-view-label" data-no-translate>
                  {viewName(image)}
                </span>}
              </button>
            ))}
          </div>
          <div ref={mainPhoto} className="rd-main-photo">
            <div ref={mobileGallery} className="rd-mobile-gallery-track" role="group" aria-label={pt ? "Deslize para ver as imagens" : "Swipe through product images"} onScroll={event => {

              const track = event.currentTarget;
              const index = [...track.children].findIndex(image => Math.abs(image.offsetLeft - track.firstElementChild.offsetLeft - track.scrollLeft) < 2);
              if (index >= 0 && index !== activeImg) { setActiveImg(index); setPreviewError(false); }
            }}>
              {images.map((image, index) => (
                <button key={originals[index]} type="button" onClick={() => { setActiveImg(index); setLightboxOpen(true) }} aria-label={pt ? `Ampliar imagem ${index + 1}` : `Open image ${index + 1}`}>
                  <FabricImage view={views[index]} src={image} srcSet={productSrcSet(image)} sizes="88vw" alt={imageAlt(index)} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} decoding="async" onError={() => previewImageError(index)} />
                </button>
              ))}
            </div>
            <button className="rd-desktop-main-image" type="button" aria-label={pt ? "Ampliar fotografia" : "Open full-size image"} onClick={() => setLightboxOpen(true)} style={{ padding: 0, border: "none", background: "none", cursor: "zoom-in", display: "block", width: "100%" }}>
              <FabricImage view={views[safeActiveImg]} src={images[safeActiveImg]} srcSet={productSrcSet(images[safeActiveImg])} sizes="(max-width: 1100px) 94vw, 52vw" loading="lazy" fetchPriority="high" alt={piece && safeActiveImg ? imageAlt(safeActiveImg) : displayName} onError={() => previewImageError(safeActiveImg)} />
            </button>
            <span className="open-photo-mark" aria-hidden="true">
              {images.length > 1 && <span>{safeActiveImg + 1} / {images.length}</span>}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
            </span>
          </div>
        </section>

        <aside className="rd-product-panel">
          {product.tag && <span className={`tag ${product.tag === "New" ? "tag-new" : "tag-popular"}`}>{product.tag}</span>}
          {!product.standalone && !pieces.length && <span className="rd-kicker fs" data-no-translate>{product.category === 'shade' ? productCollectionLabel(product, pt)
            : pt ? `${product.category === 'kitchen' ? 'Gama' : 'Coleção'} ${productCollectionLabel(product, true)}` : `${productCollectionLabel(product)} ${product.category === 'kitchen' ? 'Range' : 'Collection'}`}</span>}
          <h1 className="rd-title ff" data-no-translate style={{ color: "var(--text-dark)", fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 400 }}>{displayName}</h1>
          {table && <TableFinishes choice={table} pt={pt} onChange={switchFinish} />}
          {pieces.length > 0 && <nav className="piece-picker" data-no-translate aria-label={pt ? 'Peças do conjunto' : 'Set components'}>
            {pieces.map(item => <LocalizedLink key={item.part} to={item.route} aria-current={piece === item ? 'page' : undefined}>
              {item.part === 'chair' ? (pt ? 'Cadeira' : 'Chair') : (pt ? 'Mesa' : 'Table')}
            </LocalizedLink>)}
            <LocalizedLink to={'/product/' + id} aria-current={!piece ? 'page' : undefined}>{pt ? 'Conjunto' : 'Full set'}</LocalizedLink>
          </nav>}
          {product.copy && <div className="catalogue-description" data-no-translate>
            <p>{product.copy[pt ? 1 : 0]}</p>
            {finish && <ChairFinishes fields={product.finishFields} options={product.finishes} selected={finish} photographed={photographedFinish} pt={pt} onChange={switchFinish} />}
            {referenceFinish && <div className="finish-feedback" data-no-translate>
              <p>{pt
                ? 'Não há uma foto do acabamento escolhido neste ângulo. A imagem continua a mostrar a combinação anterior.'
                : 'The selected finish is not photographed from this angle. This photo still shows the previous finish.'}</p>
              <button className="finish-action" type="button" onClick={() => switchFinish('finish-reference','')}>
                {pt ? 'Ver fotos do acabamento escolhido' : 'View photos of the selected finish'}
              </button>
            </div>}
            {photographedFrames}
            {product.photosByFabric && <div className="photographed-options">
              <div className="finish-heading"><strong>{pt ? 'Tecido' : 'Fabric'}</strong></div>
              <div className="fabric-choices" role="group" aria-label={pt ? 'Tecidos fotografados' : 'Photographed fabrics'}>
                {finishLibrary.fabric.filter(f => product.photosByFabric[f.name]).map(({name, image}) => (
                  <button key={name} type="button" aria-pressed={selectedFabric === name} onClick={() => switchFinish('fabric', fabricCode(name))}>
                    <span className="fabric-texture"><img src={image} alt="" /></span>
                    {name.replace('Lead Chine','Lead Chiné')}
                  </button>
                ))}
              </div>
            </div>}
            {unmatchedFabricView && <div className="finish-feedback" data-no-translate>
              <p>{pt
                ? 'Não há uma fotografia deste tecido no mesmo ângulo e com a mesma disposição.'
                : 'This fabric is not photographed from the same angle and with the same layout.'}</p>
              <button className="finish-action" type="button" onClick={() => switchFinish('fabric-photos', '1')}>
                {pt ? 'Ver fotografias deste tecido' : 'View photos of this fabric'}
              </button>
            </div>}
            {photographedFabric && !previewColour && <span className="photographed-finish">
              {pt ? 'Tecido na fotografia' : 'Photographed fabric'} · {photographedFabric.replace('Lead Chine','Lead Chiné')} · {fabricCode(photographedFabric)}
            </span>}
          </div>}
          {product.captions && <p className="configuration-caption" data-no-translate>{configuration[pt ? 1 : 0]}</p>}
          {product.tagline && !withdrawn && !product.copy && !product.captions && (pt && ptTaglines[product.id]
            ? <p className="rd-lede fs" data-no-translate>{ptTaglines[product.id]}</p>
            : <p className="rd-lede fs">{product.tagline}</p>)}
          {shortTexts[id] && <p className="rd-lede fs" data-no-translate>{shortTexts[id][pt ? 1 : 0]}</p>}
          {shownWith[id] && <p className="rd-lede fs shown-with" data-no-translate>{pt
            ? `Fotografado com ${shownWith[id][1]}. Pergunte ao showroom o que está incluído.`
            : `Shown with ${shownWith[id][0]}. Ask the showroom what is included.`}</p>}
          {onScene && <p className="rd-lede fs" data-no-translate>{pt
            ? 'Ilustração IA de ambiente, criada a partir da fotografia do produto. Confirme a peça e os acabamentos no showroom.'
            : 'AI illustration of a setting, made from the product photograph. Check the piece and finishes in the showroom.'}</p>}
          {product.publishedCorrection && <p className="rd-lede fs">{currentLang === "pt"
            ? "Ilustração IA. Confirme o modelo e os acabamentos com a nossa equipa."
            : "AI illustration. Please confirm the model and finishes with our team."}</p>}

          {hasColourPreview ? <Suspense fallback={null}>
            <ProductColourPicker photoFabric={photoFabric} sampleOnly={!studyView && Boolean(product.sampleOnly || previewTarget.sampleOnly)} otherView={Boolean(studyView) && !onStudyPhoto} model={previewTarget} selected={previewColour} pt={pt} inSetting={inSetting} onChange={chooseFabric} />
          </Suspense> : fabricClasses ? <p className="rd-fabric-classes fs" data-no-translate><span>{pt ? 'Classe do tecido' : 'Fabric class'}</span>
            {fabricClasses.map(number => (pt ? 'Classe ' : 'Class ') + number).join(' · ')}</p>
          : Boolean(product.colors?.length) && <div className="rd-swatch-row" role="group" aria-label={pt ? "Cores e acabamentos" : product.colorLabel || "Colours"}>
            {(product.colors || []).map((colour) => (
              <div key={colour.name} title={colour.name}>
                <div className="rd-swatch" style={{ background: colour.hex }} />
                <span className="fs" style={{ display: "block", marginTop: 8, fontSize: 12, color: "var(--sand-d)", textAlign: "center" }}>{colour.name}</span>
              </div>
            ))}
          </div>}
          {productColourViews[id] && !hasColourPreview && <p className="colour-studio-note">{currentLang === 'pt' ? 'Esta vista ainda não tem pré-visualização de cor. Selecione uma vista preparada na galeria.' : 'Colour preview is not prepared for this view yet. Select a prepared gallery view.'}</p>}
          {offersFrame && <FrameOptions pt={pt} names={finishLibrary.base.filter(item => !item.study).map(item => item.name)}
            selected={frameFinish} onChange={name => updatePreference('frame', name)} />}
          {!product.copy && photographedFrames}
          {settingFailed && <p data-no-translate>{pt ? 'A fotografia de ambiente está indisponível.' : 'The setting photo is unavailable.'}</p>}
          {previewError && <p role="alert">{currentLang === 'pt' ? 'Não foi possível carregar esta cor. Mostramos o original.' : 'This colour could not load. Showing the original.'}</p>}

          {product.sizeOptions && product.sizeOptions.length > 0 && (
            <div data-no-translate style={{ marginBottom: 28 }}>
              <span className="fs" style={{ display: "block", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: "var(--sand-d)", marginBottom: 14 }}>{pt ? 'Escolher medida' : 'Select size'}</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {product.sizeOptions.map((opt) => (
                  <button key={opt.sku} type="button" className="fs" aria-pressed={selectedSize?.sku === opt.sku} data-size={opt.sku} onClick={() => chooseSize(opt.sku)} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "16px 20px", border: selectedSize?.sku === opt.sku ? "2px solid var(--accent)" : "1px solid var(--mid-grey)",
                    background: selectedSize?.sku === opt.sku ? "var(--accent-light)" : "transparent", borderRadius: 2, cursor: "pointer",
                    transition: "all .3s", textAlign: "left",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.background = "var(--accent-light)"; }}
                  onMouseLeave={e => { if (selectedSize?.sku !== opt.sku) { e.currentTarget.style.borderColor = "var(--mid-grey)"; e.currentTarget.style.background = "transparent"; } }}
                  >
                    <div>
                      <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-dark)", display: "block" }}>{sizeText(opt.label, pt)}</span>
                      {opt.dimensions !== opt.label && <span style={{ fontSize: 12, color: "var(--text-grey)", marginTop: 2, display: "block" }}>{dimensionText(opt.dimensions)}</span>}
                    </div>
                    {!isInternalCode(opt.sku) && <span style={{ fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--text-grey)", whiteSpace: "nowrap" }}>{pt ? 'Referência' : 'SKU'}: {opt.sku}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!withdrawn && !piece && !product.fixedFinishes && ['lounge', 'sunlounger', 'tables', 'dining'].includes(product.category) && <LocalizedLink data-no-translate className="bespoke-entry" to={'/fabric-library?piece=' + encodeURIComponent(id) + (selection.fabric ? '&sample=' + encodeURIComponent(selection.fabric) : '') + (table ? '&top=' + table.top.code + (table.size ? '&size=' + encodeURIComponent(table.size.sku) : '') + '&material=base' : '') + (selection.frame && (table || finishLibrary.base.some(item => item.name === selection.frame)) ? '&frame=' + encodeURIComponent(selection.frame) : '') + (finish ? '&finish=' + finish.key + '&material=' + (product.sampleMaterial || 'rope') : '')}>
            {pt ? 'Explorar acabamentos por medida' : 'Explore bespoke finishes'} ↗
          </LocalizedLink>}
          {withdrawn ? <div className="withdrawn-product" data-no-translate>
            <strong>{pt ? 'Já não faz parte da coleção' : 'No longer in the collection'}</strong>
            <p>{pt ? 'Veja em baixo as peças parecidas, ou peça ajuda ao showroom para escolher outra.' : 'See the similar pieces below, or ask the showroom to help you choose another.'}</p>
            <LocalizedLink className="statvs-text-link" to="/contact">{pt ? 'Falar com o showroom' : 'Contact the showroom'} →</LocalizedLink>
          </div> : <>
          <div className="terrace-save" data-no-translate>
            <button type="button" onClick={() => toggleFavorite(entry)}>
              <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
              {saved ? (pt ? 'Remover do meu terraço' : 'Remove from My Terrace') : (pt ? 'Guardar no meu terraço' : 'Save to My Terrace')}
            </button>
            {saved && <LocalizedLink to="/favorites">{pt ? 'Ver seleção' : 'View selection'} →</LocalizedLink>}
          </div>
          <div className="statvs-product-actions">
            <LocalizedLink className="cb cg" to={proposalPath}>Request a proposal</LocalizedLink>
            <LocalizedLink className="cb cd" to="/about">{currentLang === "pt" ? "Visitar um showroom" : "Visit a showroom"}</LocalizedLink>
            <a className="cb cd" href={whatsappUrl((pt ? 'Olá STATVS, gostaria de receber uma proposta para: ' : 'Hello STATVS, please send me a proposal for: ') + enquiryName)} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          </div>
          </>}

          {!withdrawn && !dimensionColumns.length && !product.sizeOptions?.length && <LocalizedLink data-no-translate className="dimension-request" to={proposalPath + '&dimensions=1'}>{pt ? 'Pedir medidas' : 'Ask for dimensions'} ↗</LocalizedLink>}
          {availableTabs.length > 0 && <div className="rd-tabs" role="group" aria-label={pt ? "Detalhes do produto" : "Product details"}>
            {availableTabs.map((tab) => (
              <button key={tab.key} type="button" className={`rd-tab-btn ${effectiveActiveTab === tab.key ? "active" : ""}`} aria-pressed={effectiveActiveTab === tab.key} aria-controls="product-details" onClick={() => setActiveTab(tab.key)}>
                {tab.label}
              </button>
            ))}
          </div>}
          {availableTabs.length > 0 && <div id="product-details" className="rd-tab-panel">{renderTab()}</div>}
        </aside>
      </div>

      {product.heroVideo && (
        <details className="catalogue-product-film">
          <summary>{pt ? 'Ver vídeo de ambiente' : 'Watch the lifestyle video'}</summary>
          <video controls playsInline preload="none" aria-label={pt ? `Vídeo: ${displayName}` : `Video: ${displayName}`} poster={product.heroVideoPoster}>
            <source src={product.heroVideo} type="video/mp4" />
          </video>
        </details>
      )}

      {kitchenHero && (
        <section className="rd-kitchen-hero" aria-label={pt ? `Cozinha de exterior ${product.collection} completa` : `${product.collection} complete outdoor kitchen`}>
          <img {...kitchenHero} sizes="100vw" loading="lazy" decoding="async" alt={pt ? `Cozinha modular de exterior ${product.collection}, montada por completo` : `${product.collection} modular outdoor kitchen, fully assembled`} />
          <div className="rd-kitchen-hero-content">
            <span className="rd-kicker fs" data-no-translate>{product.collection} · {pt ? "Cozinha modular de exterior" : "Modular Outdoor Kitchen"}</span>
            <h2 className="ff" data-no-translate>{pt ? `A cozinha ${product.collection} completa` : `The complete ${product.collection} kitchen`}</h2>
            <p className="rd-lede fs"><LocalizedLink to={"/products?cat=kitchen&collection=" + encodeURIComponent(kitchenRange)}>{pt ? "Ver módulos" : "View modules"} →</LocalizedLink></p>
          </div>
        </section>
      )}

      <section className="rd-section alt" aria-labelledby="related-products-heading">
        <div className="rd-section-head">
          <div>
            <h2 id="related-products-heading" className="ff">{isSameCollection ? "Pieces that work together" : "You may also like"}</h2>
          </div>
          <button type="button" className="rd-back-link" onClick={() => goTo("/products")}>View all</button>
        </div>
        {relatedFilterOptions.length > 0 && (
          <div className="rd-related-filters" role="group" aria-label={currentLang === "pt" ? "Filtrar recomendações por característica" : "Filter recommendations by feature"}>
            <span className="rd-related-filters-label fs">{currentLang === "pt" ? "Explorar por" : "Explore by"}</span>
            {relatedFilterOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`rd-filter-chip ${activeRelatedFilter === option.key ? "active" : ""}`}
                aria-pressed={activeRelatedFilter === option.key}
                onClick={() => setActiveRelatedFilter(activeRelatedFilter === option.key ? null : option.key)}
              >
                {option.label}
              </button>
            ))}
            {activeRelatedFilter && (
              <button type="button" className="rd-related-clear fs" onClick={() => setActiveRelatedFilter(null)}>
                {currentLang === "pt" ? "Limpar" : "Clear"}
              </button>
            )}
          </div>
        )}
        <div className="rd-horizontal-scroll">
          {visibleRelatedProducts.map((item) => (
            <LocalizedLink key={item.id} to={item.route || '/product/' + item.id} state={{ product: item, fromTop: true }}
              className={`related-link rd-product-card ${item.category === "kitchen" ? "kitchen-product" : ""}`}
              data-no-translate
            >
              <div className="rd-product-media">
                <StudioImage src={productThumbnail(item)} srcSet={productSrcSet(productThumbnail(item))} sizes="(max-width: 640px) 60vw, 280px" alt="" loading="lazy" decoding="async" />
              </div>
              <div className="rd-product-info">
                <span className="sr-only">{pt ? "Ver " : "View "}</span><h3 className="ff" data-no-translate>{(pt && item.ptName) || item.name}</h3>
                <div aria-hidden="true" className={`rd-product-meta fs ${item.category === "kitchen" ? "kitchen-product-meta" : ""}`}>
                  <span data-no-translate>{productCollectionLabel(item, pt)}</span>
                  <span aria-hidden="true">↗</span>
                </div>
              </div>
            </LocalizedLink>
          ))}
        </div>
        {visibleRelatedProducts.length === 0 && (
          <p className="rd-related-empty fs">
            {currentLang === "pt" ? "Não encontrámos recomendações com esta característica." : "No recommendations match this feature."}
          </p>
        )}
      </section>
      </main>

      <div className="rd-mobile-cta">
        {((hasColourPreview && (studyView ? onStudyPhoto && Boolean(previewColour) : !previewTarget.sampleOnly && !product.sampleOnly && !inSetting)) || photographedFrame || photographedFabric || finish || table) &&
          <button type="button" className="finish-preview" aria-label={pt ? 'Ampliar pré-visualização' : 'Enlarge preview'} onClick={() => setLightboxOpen(true)}>
            <FabricImage view={views[safeActiveImg]} src={images[safeActiveImg]} srcSet={productSrcSet(images[safeActiveImg])} sizes="78px" alt="" />
          </button>}
        <LocalizedLink className="cb cg" style={{ width: "100%", justifyContent: "center" }} to={proposalPath}>Request a proposal</LocalizedLink>
      </div>

      {lightboxOpen && (
        <PhotoViewer pt={pt} label={displayName} count={images.length} index={safeActiveImg}
          onSelect={index => { setActiveImg(index); setPreviewError(false); }}
          onClose={() => setLightboxOpen(false)}
          caption={<div className="viewer-name">{displayName}</div>}>
          <FabricImage key={safeActiveImg} view={views[safeActiveImg]} src={images[safeActiveImg]} alt={piece && safeActiveImg ? imageAlt(safeActiveImg) : displayName} onError={() => previewImageError(safeActiveImg)} />
        </PhotoViewer>
      )}
    </Layout>
  );
};

export default PRODUCT_DETAIL;
