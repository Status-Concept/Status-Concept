# STATVS studio photography

The shop uses prebuilt transparent WebP layers over a shared warm plaster wall and floor. Only the empty background was generated from the supplied studio reference. Furniture pixels come from catalogue photographs. Keep editorial scenes, source archives and material samples separate.

## Rebuilding the layers

The normal web build uses committed images. For offline regeneration use Node 22, the project dependencies and onnxruntime-node 1.21.0 on NODE_PATH. Point U2NET_MODEL at the [rembg u2netp model](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) with SHA256 `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8`. Set STUDIO_QA to an existing local directory for optional mask previews and caching. The model estimates foreground coverage only.

```sh
node scripts/studio-catalogue.mjs
node scripts/studio-tables.mjs
python scripts/fabric-previews.py --check
npm test
npm run lint
npm run build
npm run check:production-leaks
```

The first script also accepts a regular expression matching the layer key. Recheck perspective coordinates after changing a source image, crop or finish. Include the native file, 400 and 800 pixel versions and the generated catalogue mapping together.

Cut-outs that were repaired by hand are listed in `src/data/studioLayers.js` and win over the generated mapping, so a new run of the first script cannot bring a torn edge or a missing foot back.

## Fabric previews

Every fabric on the site is the product's own photograph with only the upholstery recoloured, made by `scripts/fabric-previews.py`. Its notes explain how to run it.

- `fabric-masks/<view>.png` marks the fabric in white, at the photograph's size. To let a cushion follow the fabric, paint it white; to keep it as photographed, paint it black.
- `fabric-masks/<view>-joint.png` draws the line where the fabric rests on the frame, when it is too dark to be read in the photograph.
- `fabric-masks/<view>-parts.png` numbers pieces that are toned separately, because the photograph shows them in different colours or in different light.
- `fabric-masks/views.json` names each view's photograph, fabrics and settings.
- `fabric-masks/savane-weave.json` names the views in Savane Whisper, which shows its own weave, with the sides of each piece. `scripts/fabric_weave.py` explains it.
- The tones are the ones the owner confirmed (`upholsteryRGB` in `src/colour-preview/fabricDisplay.js`). Use only the catalogue's own fabrics.
- Frames, wood, rope, tables and loose cushions of another colour stay as photographed. So do the light stripes of the Crete sun lounger. The loose cushions of the Antalya daybed follow the fabric.

The beige frames of the Tray side table and the Duna set are colour studies as well: `scripts/tray-beige-study.py` and `scripts/duna-beige-study.py` repaint the metal in the photograph and nothing else. After a new run of the second one, make the `study-duna-beige` previews again. Duna is sold in beige only. The photograph of the brown set it was made from is `originals/duna-brown.webp`, and it stays off the site. The Duna terrace illustration (`terrace/duna-v3.webp`) had only its metal changed to the same beige.

The Miami set opens in Lead Chiné, one of its three fabrics, because the maker's photograph shows cushions and table tops that are not on the Materials page. `scripts/miami-set.py` draws the two tops from the samples of Armani Grey and Snow Mountain; the fabrics and the frames are made from that picture. `opening` in `src/colour-preview/targets.js` names the fabric a page opens in.

## Settings

The settings on the front page, the terrace illustrations and the lifestyle photographs show only materials from the Materials page:

- Miami: Lead Chiné, with tops in Armani Grey and Snow Mountain. Tahiti sofa, Tahiti sun lounger and Antalya daybed: Lead Chiné.
- Sicily: one fabric on the whole sofa. A corner module has two large cushions and a small square one, a centre module one large and one rectangular, the ottoman none.
- Berlin: plain cushions in the grey of the sofa. Florida and Orlando: frames in Beige.

Only the materials were changed, on the existing pictures. The three Laguna settings were made again from the product photographs. The originals of the category pictures and their corrected copies are in `originals/`.

## Frame previews

On the products whose page offers a frame colour, the picture shows the chosen base finish, together with the chosen fabric. `scripts/frame-previews.py` makes these pictures from the photograph and from each of its fabric previews: only the metal is repainted. Its notes explain `frame-masks/`, which holds the share of metal in every pixel and the metal itself in each finish.

- `framePreviews` in `src/colour-preview/targets.js` names the views and the finish each photograph shows. That finish is the photograph itself.
- The base finishes are White, Charcoal, Permateak and Beige. New pictures of a frame come in all four.
- The colours are the ones measured on the Tray side table. Beige is the light warm beige of the dining tables. They are colour studies, and the page says so.
- Parts of another material keep their colour: the coffee table of the Berlin set, and the small table of the Gibraltar.
- `src/data/fixedFrames.js` lists the products without a frame choice.
- Make the frame previews of a view again after one of its fabric previews changed.

A changed picture always gets a new file name, because browsers keep pictures for hours.

## Review

Compare the Sicily corner module, centre and ottoman against their photographs. Check seams, structure, accent cushions and floor shadows at native size as well as in the catalogue. Test the original, every swatch and the fullscreen view on a phone and a desktop. For a finish without a preview use the original photograph with the named sample.

Fabric previews use digital sample means. Confirm colour using physical samples before ordering. The table sources in table-samples/sources.txt follow the order of the ceramic and aluminium arrays, followed by the Florida photograph. The [Lisbon finishes](https://statusconcept.com/catalogue/furniture-series/dining/lisbon-dining/) supply the preview palette. The [Florida photograph](https://statusconcept.com/catalogue/furniture-series/dining/dining-tables/florida-dining/) establishes the table shape. Keep Florida combinations labelled as bespoke requests pending showroom confirmation.

Before a drawn picture goes on the site, compare it with a photograph of the piece in use, part by part: legs and feet, the foot of a parasol and its size, cushions, the edge of a top, and how many pieces there are. The cut-outs on white were retouched and can leave a part out. The Gibraltar has a foot under the middle of its frame, which only its photographs outdoors and the older cut-out show.
