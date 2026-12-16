# STATVS studio photography

The shop uses prebuilt transparent WebP layers over a shared warm plaster wall and floor. Only the empty background was generated from the supplied studio reference. Furniture pixels come from catalogue photographs. Keep editorial scenes, source archives and material samples separate.

## Rebuilding the layers

The normal web build uses committed images. For offline regeneration use Node 22, the project dependencies and onnxruntime-node 1.21.0 on NODE_PATH. Point U2NET_MODEL at the [rembg u2netp model](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) with SHA256 `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8`. Set STUDIO_QA to an existing local directory for optional mask previews and caching. The model estimates foreground coverage only.

```sh
node scripts/studio-fabrics.mjs
node scripts/studio-catalogue.mjs
node scripts/studio-tables.mjs
npm test
npm run lint
npm run build
npm run check:production-leaks
```

The first two scripts also accept a regular expression matching the view or layer key. Recheck all masks and perspective coordinates after changing a source image, crop or finish. Include the native file, 400 and 800 pixel versions and the generated catalogue mapping together.

## Review

Compare the Sicily corner module, centre and ottoman against their photographs. Check seams, structure, accent cushions and floor shadows at native size as well as in the catalogue. Test the original, every swatch and the fullscreen view on a phone and a desktop. For unsupported finishes use the original photograph with the named sample. Berlin and the Luanda armchair follow this rule.

Fabric previews use digital sample means. Confirm colour using physical samples before ordering. The table sources in table-samples/sources.txt follow the order of the ceramic and aluminium arrays, followed by the Florida photograph. The [Lisbon finishes](https://statusconcept.com/catalogue/furniture-series/dining/lisbon-dining/) supply the preview palette. The [Florida photograph](https://statusconcept.com/catalogue/furniture-series/dining/dining-tables/florida-dining/) establishes the table shape. Keep Florida combinations labelled as bespoke requests pending showroom confirmation.
