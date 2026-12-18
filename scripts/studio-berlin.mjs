// The studio cutouts already define the outside silhouette. These paths trace
// the fabric boundaries against the rails, table, legs and floor at 500px wide.
// Keep the original alpha at full resolution, including translucent edges.
import sharp from 'sharp'
import { fabrics, fabricOptionsByModel } from '../src/data/fabrics.js'

const paths = {
  'berlin-set': 'M0 50H500V188L425 198 359 181 359 140 355 140 354 168 324 169 317 167 186 177 186 179 149 181 148 189 74 207 11 195 0 195Z',
  'berlin-three-seat': 'M0 50H500V221L480 223 62 255 16 231 0 231Z',
  'berlin-armchair': 'M0 20H500V315L467 321 134 363 35 289 0 289Z',
  berlin: 'M110 65H410V157L366 173 302 158 262 149 224 158 164 174 114 157Z M0 160H106L120 163 132 164 135 189 152 196 184 187 205 195 204 249 90 298 13 237Z M321 185L329 183 331 180 336 177 373 179 375 158 383 153 437 163 447 148 500 148 482 217 440 268 322 232Z',
  'berlin-u': 'M0 40H500V189L487 194 227 322 145 262 143 203 151 204 153 201 172 195 193 206 253 187 259 187 267 183 294 175 227 147 53 195 11 163 0 157Z',
  'berlin-front': 'M0 60H500V244H358L332 177H169L136 244 0 242Z',
  'berlin-side': 'M0 35H500V178L488 187 228 321 128 245 124 177 136 177 137 174 162 166 206 190 238 182 241 174 284 163 224 143 49 176 14 149 0 145Z',
  'berlin-armchair-front': 'M0 45H500V359L0 363Z',
  'berlin-armchair-side': 'M0 45H500V299L464 305 144 361 39 275 0 275Z',
  'berlin-three-front': 'M0 70H500V246H0Z',
  'berlin-three-side': 'M0 65H500V218L480 219 61 254 14 226 0 226Z',
}
const studio = 'public/product-images/studio/'
const swatches = new Map()
for (const name of fabricOptionsByModel.berlin) {
  const {image} = fabrics.find(f => f.name === name)
  const {channels} = await sharp('public' + image).stats()
  swatches.set(name.toLowerCase().replaceAll(' ', '-'), channels.slice(0,3).map(c => c.mean))
}

async function renderBerlin(key, layer) {
  if (!paths[key] || !layer) throw Error('Missing Berlin view ' + key)
  const source = sharp(studio + layer + '.webp').ensureAlpha()
  const {data, info: {width,height}} = await source.raw().toBuffer({resolveWithObject:true})
  const raw = {width,height,channels:4}
  const outline = '<svg width="'+width+'" height="'+height+'" xmlns="http://www.w3.org/2000/svg"><path transform="scale('+width/500+')" fill="white" d="'+paths[key]+'"/></svg>'
  const mask = await sharp(Buffer.from(outline)).extractChannel(3).raw().toBuffer()
  // Separate low-frequency illumination from the fine acrylic weave.
  const light = await sharp(data,{raw}).removeAlpha().greyscale().blur(0.85).raw().toBuffer()
  let total = 0, count = 0
  for (let j=0;j<mask.length;j++) {
    const alpha = data[j*4+3]
    if (alpha < 200) mask[j] *= Math.max(0,(alpha-90)/110)
    if (mask[j] === 255) { total += light[j]; count++ }
  }
  if (!count) throw Error('Empty fabric mask ' + key)
  const middle = total/count
  for (const [name, rgb] of swatches) {
    const out = Buffer.from(data)
    for (let j = 0; j < mask.length; j++) {
      if (!mask[j]) continue
      const i = j*4, amount = mask[j]/255
      const luma = data[i]*.213 + data[i+1]*.715 + data[i+2]*.072
      const exposure = Math.pow(light[j]/middle, name === 'sooty' ? 1.22 : .93)
      // Matte cloth has a small neutral highlight even on a dark yarn.
      const sheen = Math.max(0, exposure-1)*20
      const weave = (luma-light[j])*.42
      for (let c=0;c<3;c++) {
        const channel = rgb[c]*exposure + sheen + weave
        out[i+c] = Math.max(0, Math.min(255, Math.round(data[i+c]*(1-amount) + amount*channel)))
      }
    }
    for (const size of [0,800,400]) {
      const file = studio + key + '-' + name + (size ? '-w'+size : '') + '.webp'
      const photo = sharp(out,{raw})
      if (size) photo.resize(size)
      await photo.webp({quality:95,alphaQuality:100,smartSubsample:true}).toFile(file)
    }
  }
}

const layers = {
  "berlin-set": "photo-berlin-1",
  "berlin-three-seat": "photo-berlin-2",
  "berlin-armchair": "photo-berlin-3",
  "berlin": "photo-berlin-modular-sofa-1",
  "berlin-u": "photo-berlin-modular-sofa-2",
  "berlin-front": "photo-berlin-modular-sofa-3",
  "berlin-side": "photo-berlin-modular-sofa-4",
  "berlin-armchair-front": "photo-berlin-armchair-2",
  "berlin-armchair-side": "photo-berlin-armchair-3",
  "berlin-three-front": "photo-berlin-three-seater-2",
  "berlin-three-side": "photo-berlin-three-seater-3"
}
for (const [key, layer] of Object.entries(layers)) await renderBerlin(key, layer)
