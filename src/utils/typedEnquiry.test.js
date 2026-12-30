import { expect, it } from 'vitest'
import { withProposal } from './typedEnquiry'

it('drops the last piece when the selection shrinks, without dropping the personal note', () => {
  const next = { request: 'terrace', draft: 'My terrace\n1 × Celia' }
  const previous = { ...next, draft: next.draft + '\n1 × Lisbon' }
  const note = '\n\nDelivery in July'
  expect(withProposal(previous.draft + note, previous, next)).toBe(next.draft + note)
  expect(withProposal(next.draft + note, previous, next)).toBe(next.draft + note)
})
