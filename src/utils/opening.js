/** The first screen that the page file brings drawn is what the visitor sees, and the site is getting ready under it. */
export const openingInSight = () => document.getElementById('opening')?.getClientRects().length > 0

/** Takes away the first screen that the page file brings drawn (scripts/opening-pages.mjs). */
export const closeOpening = () => document.getElementById('opening')?.remove()
