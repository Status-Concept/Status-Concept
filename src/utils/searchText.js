/** What was typed, or nothing when it has no letter and no number: a space or a "!" asks for nothing. */
export const searchText = value => (/[\p{L}\p{N}]/u.test(value || '') ? value.trim() : '')
