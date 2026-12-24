/**
 * An address with its query, or without the question mark when there is none.
 * URLSearchParams.size says the same, but iPhones on iOS 16 and earlier do not know it.
 */
export function withQuery(path, params) {
  const query = params.toString()
  return query ? path + '?' + query : path
}
