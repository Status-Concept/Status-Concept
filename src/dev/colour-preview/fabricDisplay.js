// Mean sRGB of each supplier sample in data/fabrics. These are digital
// preview references, not reflectance measurements of physical textiles.
export const sampleRGB = {
  'Lead Chine': [139, 139, 137],
  'Nature Grey': [125, 119, 114],
  Sooty: [34, 33, 31],
  'Savane Whisper': [164, 169, 168],
  'Lungo 002': [200, 199, 191],
}

// Average diffuse upholstery level of each neutral studio view. Measurements
// only include areas that differ by >34 green levels between the two finishes.
const diffuse = {
  antigua: 100, 'antigua-xl': 98,
  bali: 110, 'bali-single': 113, 'bali-double': 106,
  berlin: 106, 'berlin-armchair': 90, 'berlin-grey-set': 96,
  'berlin-l': 92, 'berlin-u': 97, 'berlin-set': 102,
  crete: 106, gibraltar: 103,
  luanda: 94, 'luanda-armchair': 102, 'luanda-lounge': 93,
  oxford: 95, 'oxford-daybed': 100, 'oxford-modular': 94,
  sicily: 95, 'sicily-centre': 101, 'sicily-ottoman': 111,
}

export function fabricDisplay(model, colour) {
  if (!model || !colour) return null
  const neutral = model.colours.find(item => item.name === 'Lead Chine')?.image
  const light = model.colours.find(item => ['Nature Grey', 'Savane Whisper'].includes(item.name))?.image
    || (model.key === 'crete' ? model.original : null)
  const target = sampleRGB[colour.name]
  const mid = diffuse[model.key]
  if (!neutral || !light || !target || !mid) return null
  // Keep the shadows open on dark cloth, and keep the weave and seams
  // legible without blowing out highlights on light finishes.
  const slope = colour.name === 'Sooty' ? 0.54 : colour.name === 'Lungo 002' ? 0.91 : 1.08
  const curves = target.map(channel => {
    const values = []
    for (let level = 0; level <= 255; level += 5) {
      const tone = channel + (level - mid) * slope
      const shadow = 16 * Math.exp((tone - 16) / 16)
      const highlight = 255 - 25 * Math.exp((230 - tone) / 25)
      const mapped = tone < 16 ? shadow : tone > 230 ? highlight : tone
      // Apply the contact shadow after the toe curve so the deepest blacks
      // stay darker than the next level, even on Sooty.
      values.push(Number((mapped * Math.min(1, level / 48) / 255).toFixed(5)))
    }
    return values.join(' ')
  })
  return { neutral, light, curves }
}
