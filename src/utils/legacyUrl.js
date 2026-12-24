// Keep previously shared hash-router links usable without reloading the page.
export function legacyUrlTarget(href) {
  const current = new URL(href)
  if (!current.hash.startsWith('#/') || current.hash.startsWith('#//')) return null
  const target = new URL(current.hash.slice(1), current.origin)
  // The browser refuses an address that starts with two slashes, and the page would stay blank.
  if (target.origin !== current.origin || target.pathname.startsWith('//')) return null
  for (const [key, value] of current.searchParams) {
    if (!target.searchParams.has(key)) target.searchParams.append(key, value)
  }
  return `${target.pathname}${target.search}${target.hash}`
}
