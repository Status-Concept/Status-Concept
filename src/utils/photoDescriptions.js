const cutOuts = /\/product-images\/(?:studio|catalogue-opaque|catalogue-white|cards-white-v1|list-covers|lisbon-chair|collection-originals|catalogue-photos)\//

/** What each photograph of a page shows, for whoever cannot see it. Several of a kind take a number. */
export function photoDescriptions(images, { scenes, setting, pt }) {
  const kinds = images.map(image => (scenes.includes(image) || image === setting ? (pt ? 'num espaço exterior' : 'in an outdoor setting')
    : cutOuts.test(image) ? (pt ? 'fotografia de estúdio' : 'studio photograph') : (pt ? 'fotografia' : 'photograph')))
  return kinds.map((kind, index) => {
    const same = kinds.filter(other => other === kind).length
    return same > 1 ? `${kind} ${kinds.slice(0, index + 1).filter(other => other === kind).length}` : kind
  })
}
