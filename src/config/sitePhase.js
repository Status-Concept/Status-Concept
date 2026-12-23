// The proposal deck is staged. Keep this switch central so later phases can be
// enabled deliberately instead of leaking into the public navigation.
export const ACTIVE_PHASE = 1

export const SITE_FEATURES = Object.freeze({
  // On: the site opens behind the development screen, every page asks search engines to stay out and the
  // build leaves the sitemap out. Turn it off to open the site: all three change together.
  developmentGate: true,

  // Phase 1 · foundations and the approved public demonstration site
  multilingual: true,
  gdpr: true,
  seo: true,
  enquiries: true,
  // On: the contact form emails the showroom through workers/enquiry, which has to be deployed first.
  // Off: it opens the visitor's own email program. The privacy policy says which one it is.
  enquiryEmail: false,
  products: true,
  search: true,
  showrooms: true,

  // Public terrace planning, care guidance and guest selections.
  afterCare: true,
  projects: true,
  favourites: true,
  // The full photo archive on Inspiration. Its titles still need checking, and the
  // build leaves its pictures out while this is off.
  imageArchive: false,
  newsletter: false,
  gallery: false,
  glatz: false,
  catalogue: false,
  // Until then /login and /register answer with the 404 page. Switching accounts on also
  // needs their titles in siteMetadata.js and their pages in build-route-pages.mjs.
  accounts: false,
  staffDeliveries: false,
})
