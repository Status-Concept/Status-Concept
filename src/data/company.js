// Legal identity shown on the privacy and terms pages (Decreto-Lei 7/2004, article 10, and article 171 of the
// Código das Sociedades Comerciais). Fill in only what the business has confirmed: an empty value is left off the page,
// and the site cannot open while one is empty (src/config/sitePhase.test.js).
export const COMPANY = {
  legalName: '',
  taxNumber: '',
  registeredAddress: '',
  register: '', // commercial registry office and number
  shareCapital: '', // as in the register, for example '5.000,00 €'. Someone trading in their own name has none: write null.
  // How long enquiries that lead to no order are kept.
  enquiryRetention: {
    en: 'only for as long as we need to answer you and to meet our legal obligations',
    pt: 'apenas durante o tempo necessário para lhe responder e para cumprir as nossas obrigações legais',
  },
}
