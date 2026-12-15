export function archivePath(id) {
  if (!/^[a-z0-9_-]+\.png$/i.test(id)) throw new Error('Invalid catalogue image ID: ' + id)
  return '/status-concept-images/' + id.slice(0, -4) + '.webp'
}
