// A frame finish that a product is no longer sold in, with the one that took its place.
// Links and saved pieces from before open the new one. The finishes on offer are in fabrics.js.
const replaced = new Map([['duna Brown', 'Beige']])

export const currentFrame = (id, frame) => replaced.get(id + ' ' + frame) ?? frame
