// The two showrooms, with the smaller copies that exist of each photograph.
const photo = (name, widths) => ({
  src: `/photography/${name}-1440.webp`,
  srcSet: widths.map(width => `/photography/${name}-${width}.webp ${width}w`).join(', '),
})

export const showroomPhotos = {
  'quinta-do-lago': photo('showroom-quinta', [480, 800, 1200, 1440]),
  almancil: photo('showroom-almancil-original-clean', [800, 1200, 1440]),
}
// The view from above, on the contact page and in the story.
export const quintaFromAbove = photo('showroom-quinta-2', [480, 800, 1200, 1440])
