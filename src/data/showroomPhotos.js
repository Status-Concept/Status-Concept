// The two showrooms, with the smaller copies that exist of each photograph.
const photo = (name, widths) => ({
  src: `/photography/${name}-${widths[widths.length - 1]}.webp`,
  srcSet: widths.map(width => `/photography/${name}-${width}.webp ${width}w`).join(', '),
})

export const showroomPhotos = {
  'quinta-do-lago': photo('showroom-quinta', [480, 800, 1200, 1440]),
  almancil: photo('showroom-almancil-original-clean', [800, 1200, 1440]),
}
// The view from above, on the contact page and in the story.
export const quintaFromAbove = photo('showroom-quinta-2', [480, 800, 1200, 1440])

export const homeShowroomPhotos = {
  // Sunset lighting edit of showroom-quinta.jpg, Higgsfield 2146d216-dabd-46a2-9c0f-d5bfd91ec8d8.
  'quinta-do-lago': photo('showroom-quinta-sunset', [480, 800, 1200, 1440]),
  // Status Concept, 6 Nov 2021: https://www.instagram.com/status_concept/p/CV7wL8RImhw/
  almancil: photo('showroom-almancil-display', [480, 800, 1080]),
}
