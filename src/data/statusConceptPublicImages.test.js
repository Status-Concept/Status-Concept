import { uniquePhotos } from './uniquePhotos'
import { archivePath } from '../utils/archivePath'
import { describe, expect, it } from 'vitest'
import source from './statusConceptImages.json'
import publicImages from './statusConceptPublicImages.json'

describe('public image library', () => {
  it('shows each identical photograph once, including when filtered by an alternate name', () => {
    const photos = uniquePhotos(publicImages)
    expect(photos).not.toHaveLength(0)
    expect(photos.filter(photo => !photo.src || !photo.name)).toEqual([])
    expect(new Set(photos.map(photo => photo.src)).size).toBe(photos.length)
    expect(uniquePhotos(photos)).toEqual(photos)
    for (const photo of publicImages) expect(uniquePhotos([photo])).toEqual([photo])
  })

  it('deploys an unambiguous WebP path for every archive entry', () => {
    const paths = publicImages.map(record => archivePath(record.id).toLowerCase())
    expect(new Set(paths).size).toBe(publicImages.length)
    expect(archivePath('chair-01.png')).toBe('/status-concept-images/chair-01.webp')
    expect(() => archivePath('../escape.png')).toThrow()
  })

  it('preserves approved imagery without shipping local source metadata', () => {
    const approved = source.filter((record) => !/^04 - WHATSAPP/i.test(record.originalFolder || '') && !/^04 - WHATSAPP/i.test(record.sourceReferencePath || ''))
    expect(publicImages.map((record) => record.id)).toEqual(approved.map((record) => record.id))
    for (const record of publicImages) {
      expect(Object.keys(record).sort()).toEqual(['id', 'name', 'productName', 'imageFile', 'letter', 'source', 'src'].sort())
      expect(record.src.startsWith('/status-concept-images/')).toBe(true)
    }
  })

  it('has no photographs from customer complaints', () => {
    expect(JSON.stringify([source, publicImages])).not.toMatch(/complaint|reclama/i)
  })
})
