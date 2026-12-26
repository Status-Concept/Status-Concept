// Mean sRGB of each supplier sample in data/fabrics. These are digital
// preview references, not reflectance measurements of physical textiles.
export const sampleRGB = {
  'Lead Chine': [139, 139, 137],
  'Nature Grey': [125, 119, 114],
  Sooty: [34, 33, 31],
  'Savane Whisper': [164, 169, 168],
  'Lungo 002': [200, 199, 191],
}

// Upholstery tone of each fabric in the product photographs the owner confirmed as
// accurate. A sofa in daylight reads lighter than the flat sample, so the fabric
// previews follow these tones. Kept in step with scripts/fabric-previews.py.
export const upholsteryRGB = {
  'Lead Chine': [167, 166, 169],
  'Nature Grey': [153, 146, 142], // owner's daylight photo, 21-12-2026
  Sooty: [51, 51, 53],
  'Savane Whisper': [181, 181, 181], // owner's photo, 26-12-2026; the Oxford daybed still has the earlier [180, 183, 181]
  'Lungo 002': [192, 188, 179],
}
