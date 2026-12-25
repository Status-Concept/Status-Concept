import { stripLangFromPath } from '../utils/language'

// The name under which the account library keeps the session in this browser.
const SESSION_KEY = /^sb-.+-auth-token/

export const isSessionKey = key => SESSION_KEY.test(key || '')

function hasSavedSession() {
  try {
    return Object.keys(window.localStorage).some(isSessionKey)
  } catch {
    // Storage is blocked, so nothing is kept there either.
    return false
  }
}

/**
 * Whether somebody may be signed in here, or is about to be. Only then is the account library downloaded with the
 * page: with a saved session, on the pages of the account, and on the address a link in an email leads to.
 * The build draws the pages for nobody in particular, and there is no address there.
 */
export function expectsSession({ pathname, hash } = globalThis.location ?? { pathname: '/', hash: '' }) {
  return hasSavedSession()
    || /^\/(cliente|login|register|registar|reset-password)(\/|$)/.test(stripLangFromPath(pathname))
    || /[#&]access_token=/.test(hash)
}
