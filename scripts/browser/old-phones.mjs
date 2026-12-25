import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

// Phones that stay on iOS 15 or 16 (iPhone 6s to X) have Safari 15.6 or 16. The build only translates
// syntax for them, so these two checks look for what it lets through.

// Runs in the page before anything else: Chrome without the functions that came after Safari 15.6.
export const OLD_PHONE = `(() => {
  delete URLSearchParams.prototype.size
  for (const name of ['toSorted', 'toReversed', 'toSpliced', 'with']) { delete Array.prototype[name]; delete Object.getPrototypeOf(Int8Array.prototype)[name] }
  for (const name of ['union', 'intersection', 'difference', 'symmetricDifference', 'isSubsetOf', 'isSupersetOf', 'isDisjointFrom']) delete Set.prototype[name]
  for (const name of ['map', 'filter', 'take', 'drop', 'flatMap', 'reduce', 'toArray', 'forEach', 'some', 'every', 'find']) delete globalThis.Iterator?.prototype[name]
  delete Object.groupBy; delete Map.groupBy; delete Promise.withResolvers; delete Promise.try; delete Array.fromAsync
  delete AbortSignal.any; delete AbortSignal.timeout; delete URL.canParse; delete URL.parse
  delete HTMLFormElement.prototype.requestSubmit; delete Element.prototype.checkVisibility
  delete globalThis.requestIdleCallback; delete globalThis.cancelIdleCallback; delete Document.prototype.startViewTransition
})()`

// A file with one of these does not even start there.
const UNREADABLE = [[/\(\?<[=!]/, 'a (?<=…) or (?<!…) expression'], [/\bstatic\s*\{/, 'a static block in a class']]

/** What the files of the built site contain that those phones cannot read. */
export function unreadableFiles(folder) {
  return readdirSync(folder).filter(file => file.endsWith('.js')).flatMap(file => {
    const text = readFileSync(path.join(folder, file), 'utf8')
    return UNREADABLE.filter(([pattern]) => pattern.test(text)).map(([, what]) => `${file} has ${what}, which phones on iOS 15 and 16 cannot read`)
  })
}
