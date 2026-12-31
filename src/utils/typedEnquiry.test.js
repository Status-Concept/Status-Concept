import { expect, it } from 'vitest'
import { ownWords, withOwnWords, withProposal } from './typedEnquiry'

it('drops the last piece when the selection shrinks, without dropping the personal note', () => {
  const next = { request: 'terrace', draft: 'My terrace\n1 × Celia' }
  const previous = { ...next, draft: next.draft + '\n1 × Lisbon' }
  const note = '\n\nDelivery in July'
  expect(withProposal(previous.draft + note, previous, next)).toBe(next.draft + note)
  expect(withProposal(next.draft + note, previous, next)).toBe(next.draft + note)
})

it('takes the note of the list to a piece once, and in its newest words', () => {
  const draft = 'A proposal for: Zagreb.'
  expect(withOwnWords(draft, draft, 'In May')).toBe(draft + '\n\nIn May')
  expect(withOwnWords(draft + '\n\nIn May', draft, 'In May')).toBe(draft + '\n\nIn May')
  expect(withOwnWords(draft + '\n\nIn May', draft, 'In June')).toBe(draft + '\n\nIn June')
  expect(withOwnWords(draft + '\n\nIn May', draft, '')).toBe(draft)
  expect(withOwnWords('I like the Berlin Sofa', 'I like the Berlin Sofa', 'Sofa')).toBe('I like the Berlin Sofa\n\nSofa')
  // Lines of the site that the visitor rewrote stay as they are.
  expect(withOwnWords('Two of the Zagreb', draft, 'In May')).toBe('Two of the Zagreb\n\nIn May')
  expect(ownWords(draft + '\n\nIn May', draft)).toBe('In May')
  expect(ownWords('Two of the Zagreb', draft)).toBe('')
})
