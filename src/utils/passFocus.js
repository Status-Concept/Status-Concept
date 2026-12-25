/**
 * A button that goes away once it is pressed takes the keyboard with it, back to the top of the page.
 * Call this first in its click: the keyboard goes on from `target`, inside the `group` the button belongs to.
 */
export function passFocus({ currentTarget }, group, target) {
  currentTarget.closest(group)?.querySelector(target)?.focus()
}
