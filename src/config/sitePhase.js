// The public key of the check against robots on the contact form. It goes with `enquiryEmail`: how to get it
// is in workers/enquiry/README.md. The other half, the secret, is only ever kept by Cloudflare.
export const ROBOT_CHECK_KEY = ''

// What the site shows. Every switch here changes something: sitePhase.test.js checks that the code reads it.
export const SITE_FEATURES = Object.freeze({
  // On: the site opens behind the development screen, every page asks search engines to stay out and the
  // build leaves the sitemap out. Turn it off to open the site: all three change together.
  developmentGate: true,
  // On: the contact form emails the showroom through workers/enquiry, which has to be deployed first.
  // Off: it opens the visitor's own email program. The privacy policy says which one it is.
  enquiryEmail: false,
  products: true,
  showrooms: true,
  // Public terrace planning, care guidance and guest selections.
  afterCare: true,
  projects: true,
  favourites: true,
  // The full photo archive on Inspiration. Its titles still need checking, and the
  // build leaves its pictures out while this is off.
  imageArchive: false,
  // Customer accounts. While off, /login, /register and /cliente answer with the 404 page and nobody downloads
  // the database code. Turning it on brings the pages, their titles and what the legal pages say about them, but the
  // database has to be ready first: docs/customer-accounts.md has the steps.
  accounts: false,
})
