import { describe, it, expect } from 'vitest'
import { whatsappUrl } from './whatsapp'

describe('whatsappUrl', () => {
  it('URL-encodes the message into a wa.me link', () => {
    const url = whatsappUrl('a b?&')
    expect(url.startsWith('https://wa.me/351937573600?text=')).toBe(true)
    expect(url).toContain('a%20b%3F%26')
  })
})
