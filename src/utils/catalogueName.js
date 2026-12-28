// Keep catalogue IDs, routes and source records intact. Only trim import artefacts in display names.
// A name that is only an identifier or a camera file has nothing to say: it becomes an empty text.
const COUNTS = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' }

export function catalogueName(value) {
  return value?.replace(/(?:^|\s+)[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}(?:-m)?$/i, '')
    .replace(/^(?:dsc|img|_?mg)[\s_-]*\d+[a-z]?$/i, '')
    .replace(/\(R\)/g, '®')
    // "JAMAICA SLIM (Xxxx)": after a name in capitals, the brackets are the maker's line, not part of the name.
    .replace(/^([^a-z(]+?)\s*\(\p{L}+\)$/u, (_, name) => name.toLowerCase().replace(/(^|[\s-])\S/g, letter => letter.toUpperCase()))
    .replace(/\s+img-\d{8}-wa\d+$/i, '')
    .replace(/\bArmchiar\b/gi, 'Armchair')
    .replace(/\bBarchair\b/gi, 'Bar chair')
    .replace(/\(aluminium Frame\)/g, '(Aluminium frame)')
    .replace(/^Bar Table Reno2$/, 'Reno Bar Table · 2')
    .replace(/^Castor$/, 'Castor wheel')
    .replace(/\bBlack (?:Stainless Solid|Solid Stainless)(?= (?:Double|Single) Fridge)/, 'Black Solid Stainless Steel')
    // The kitchens are written one way: counts in words, "Cabinet" for whatever holds drawers and the steel in full.
    .replace(/\bStainless(?= (?:Double|Single) Fridge)/, 'Stainless Steel')
    .replace(/\b([2-6]) (?=(?:Burner|Drawer|Door)\b)/g, (_, count) => COUNTS[count] + '-')
    .replace(/\bTriple Drawer\b/, 'Three-Drawer')
    .replace(/\bHook on Boxes\b/, 'Hook-On Boxes')
    .replace(/\bDouble Door\b/, 'Two-Door')
    .replace(/\bThree-Drawer Unit\b/, 'Large Three-Drawer Cabinet')
    .replace(/\bAdd on\b/i, 'Add-On')
    .replace(/\b90 Degree\b/, '90°')
    // "ibiza Sofa", "miami Sofa".
    .replace(/^[a-zà-ÿ]/, letter => letter.toUpperCase())
}
