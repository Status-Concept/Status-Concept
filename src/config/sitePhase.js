// The proposal deck is staged. Keep this switch central so later phases can be
// enabled deliberately instead of leaking into the public navigation.
export const ACTIVE_PHASE = 1

export const SITE_FEATURES = Object.freeze({
  // Phase 1 · foundations and the approved public demonstration site
  multilingual: true,
  gdpr: true,
  seo: true,
  enquiries: true,
  products: true,
  search: true,
  showrooms: true,

  // Public terrace planning, care guidance and guest selections.
  afterCare: true,
  projects: true,
  favourites: true,
  newsletter: false,
  gallery: false,
  glatz: false,
  catalogue: false,
  accounts: false,
  staffDeliveries: false,
})
