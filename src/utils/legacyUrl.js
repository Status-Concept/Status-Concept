// Keep previously shared hash-router links, and addresses typed with capitals, usable without reloading the page.
export function legacyUrlTarget(href) {
  const current = new URL(href)
  if (!current.hash.startsWith('#/') || current.hash.startsWith('#//')) {
    // No address of the site has capitals: "/PT/Contact" is /pt/contact.
    const { pathname } = current
    return /[A-Z]/.test(pathname.replace(/%[0-9A-F]{2}/gi, '')) ? pathname.toLowerCase() + current.search + current.hash : null
  }
  const target = new URL(current.hash.slice(1), current.origin)
  // The browser refuses an address that starts with two slashes, and the page would stay blank.
  if (target.origin !== current.origin || target.pathname.startsWith('//')) return null
  for (const [key, value] of current.searchParams) {
    if (!target.searchParams.has(key)) target.searchParams.append(key, value)
  }
  return `${target.pathname}${target.search}${target.hash}`
}
