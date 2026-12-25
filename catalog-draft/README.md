# Status Concept private catalogue draft

This directory contains the steps and the schemas of a local, private catalogue
draft. The scripts are in scripts/catalog-draft/. It is deliberately separate from the catalogue on the site.

The source workbook, inventory rows, stock, selection photographs, research
images and generated draft data live in .catalog-private/, which is ignored by
Git and must not be copied into public/, src/assets/ or a production bundle.

## Workflow

1. Run the read-only Excel extractor with the original .XLS path.
2. Build the private photograph manifest.
3. Create the selection review matrix.
4. Have a human reviewer decide every visible row. Ambiguous marks remain
   needs_review; unseen rows remain unreviewed.
5. Validate the selection, grouping and draft records.
6. Use the DEV-only preview at /__dev/catalog-draft.

The initial review matrix is intentionally conservative. It does not infer
candidate or excluded products from stock, OCR, circles or unclear handwriting.
No draft product is generated until a row has an explicit reviewed selection and
an approved grouping.

## Commands

From the repository root:

    powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\catalog-draft\extract-inventory.ps1 -InputPath "C:\path\inventory.XLS"
    node .\scripts\catalog-draft\build-photo-manifest.mjs --input-dir "C:\path\photos"
    node .\scripts\catalog-draft\create-selection-review.mjs
    node .\scripts\catalog-draft\validate-selection.mjs
    node .\scripts\catalog-draft\group-products.mjs
    node .\scripts\catalog-draft\build-draft-products.mjs
    node .\scripts\catalog-draft\validate-drafts.mjs
    node .\scripts\catalog-draft\research-report.mjs

The catalogue on the site is put together in src/data/productCatalog.source.js, from
src/data/demoProducts.js and the collections added since. CLAUDE.md, at the root, says
how. Publication is intentionally not part of this workflow and requires a separate
approved task.
