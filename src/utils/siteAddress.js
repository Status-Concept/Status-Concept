import { withLang } from './language'
import { origin } from './siteMetadata'

/** The whole address of a page, to send in a message. */
export const siteAddress = (path, pt) => origin + withLang(path, pt ? 'pt' : 'en')
