// What the visitor wrote in the enquiry, for as long as the site is open: leaving the page for a moment does not empty it.
// Only in memory. Nothing is stored on the device, and closing or reloading the site forgets it.
const NOTHING = { fields: {}, proposal: { request: '', draft: '' }, last: '' }
let typed = NOTHING

export const typedFields = () => typed.fields

/** The request the visitor was writing about, and the message the site had proposed for it. */
export const typedProposal = () => typed.proposal

/** Where the visitor wrote last: in the message about a piece, or in the note beside the saved list. */
export const typedLast = () => typed.last

/** Keeps a field the visitor changed. */
export const keepTyped = (name, value, proposal) => {
  typed = { fields: { ...typed.fields, [name]: value }, proposal: name === 'message' ? proposal : typed.proposal,
    last: ['message', 'terraceNote'].includes(name) ? name : typed.last }
}

export const forgetTyped = () => { typed = NOTHING }

/**
 * The message, now that the site proposes `next.draft` where it had proposed `previous.draft`.
 * What the visitor wrote always stays: only the lines of the site change. Those of another request go on top.
 */
export function withProposal(message, previous, next) {
  if (!message || message === previous.draft) return next.draft
  if (!next.draft) return message
  // When the last piece goes, the new list is a prefix of the old one.
  if (previous.draft && message.startsWith(previous.draft)) return next.draft + message.slice(previous.draft.length)
  if (message.startsWith(next.draft)) return message
  return next.request === previous.request ? message : next.draft + '\n\n' + message
}

/** What the visitor wrote under the lines of the site. Nothing when those lines were changed: there is no telling them apart. */
export function ownWords(message, draft) {
  if (!draft) return (message || '').trim()
  return message?.startsWith(draft) ? message.slice(draft.length).trim() : ''
}

/** The message with the note of the saved list in place of what was under the lines of the site, never twice. */
export function withOwnWords(message, draft, note = '') {
  // A short note, such as "Sofa", can also be part of the name of a piece in the lines of the site.
  const written = draft && message.startsWith(draft) ? message.slice(draft.length) : message
  if (note && written.includes(note)) return message
  return [ownWords(message, draft) ? draft : message, note].filter(Boolean).join('\n\n')
}
