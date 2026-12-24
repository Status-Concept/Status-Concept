import { withLang } from './language'
import { origin } from './siteMetadata'

/** The whole address of a page, to send in a message. */
export const siteAddress = (path, pt) => origin + withLang(path, pt ? 'pt' : 'en')

/** A message without the lines that are only an address of the site: the first thing to go when a link has no room. */
export const withoutAddresses = text => text.split('\n').filter(line => !line.startsWith(origin + '/')).join('\n')
