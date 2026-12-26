import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { weightLimit } from './lighten-pictures.mjs'
import { copyWidths } from '../src/utils/imageVariants.js'
import { isWithdrawnPicture } from '../src/data/discontinuedCatalogueProducts.js'

// Only exact, high-neutral pixels connected to the outside of these opaque
// Berlin photos can be normalized. Keep the furniture, seams and shadows.
export const berlinOriginals = [1, '2-v2', 3].map(n => 'berlin-nature-grey-set-' + n + '.webp')
function whitenBorder(data, width, height, channels, floor = false) {
  const count = width * height
  const tested = new Uint8Array(count)
  const queue = new Uint32Array(count)
  let length = 0
  function enqueue(i) {
    if (tested[i]) return
    tested[i] = 1
    const j = i * channels, r = data[j], g = data[j+1], b = data[j+2]
    // Sicily's neutral floor reaches the extreme edges; only normalize
    // the outer side margins and bottom 5%, not the central contact shadow.
    const x = i % width, y = Math.floor(i/width)
    if (floor && x > width*.045 && x < width*.955 && y < height*.95) return
    if (Math.min(r,g,b) >= (floor ? 248 : 251) && Math.max(r,g,b)-Math.min(r,g,b) <= 4) queue[length++] = i
  }
  for (let x=0;x<width;x++) {
    enqueue(x)
    enqueue((height-1)*width+x)
  }
  for (let y=0;y<height;y++) {
    enqueue(y*width)
    enqueue(y*width+width-1)
  }
  for (let i=0;i<length;i++) {
    const n=queue[i], j=n*channels
    data[j]=255
    data[j+1]=255
    data[j+2]=255
    const x = n % width
    if (x > 0) enqueue(n-1)
    if (x < width-1) enqueue(n+1)
    if (n >= width) enqueue(n-width)
    if (n < count-width) enqueue(n+width)
  }
}

// Finished photographs are kept here, named after their source and this script, so
// a build only converts the ones that changed. CI keeps the folder between runs.
const cache = fileURLToPath(new URL('../.cache/catalogue-opaque/', import.meta.url))
const exists = file => stat(file).then(() => true, () => false)

export async function generateCatalogueOpaque(sourcePublic, outputPublic) {
  const source = path.join(sourcePublic,'product-images','studio')
  const target = path.join(outputPublic,'product-images','catalogue-opaque')
  await mkdir(target,{recursive:true})
  await mkdir(cache,{recursive:true})
  const recipe=await readFile(fileURLToPath(import.meta.url))
  const files=(await readdir(source)).filter(f => /\.webp$/.test(f) && !/-w\d+\.webp$/.test(f) && !isWithdrawnPicture(f))
  const isSicilyModule = name => /^(?:base-sicily(?:-centre|-ottoman)?|sicily(?:-centre|-ottoman)?-(?:lead-chine|lungo-002|savane-whisper)-v[567])\.webp$/.test(name)
  const queue=files.map(name=>({name,input:path.join(source,name),floor:isSicilyModule(name)}))
  queue.push(...berlinOriginals.map(name=>({name,input:path.join(sourcePublic,'product-images','collection-originals',name),border:true})))
  let total=0, converted=0
  async function worker() {
    for(let item; (item=queue.pop());){
      const key=createHash('sha256').update(recipe).update(sharp.versions.vips).update(JSON.stringify([item.border,item.floor]))
        .update(await readFile(item.input)).digest('hex').slice(0,32)
      const size=await sharp(item.input).metadata()
      // The same copies as scripts/generate-image-variants.mjs.
      const outputs=[null,...copyWidths('catalogue-opaque',size.width)].map(width=>({width,cached:path.join(cache,key+(width?'-w'+width:'')+'.webp'),
        destination:path.join(target,width?item.name.replace('.webp','-w'+width+'.webp'):item.name)}))
      total+=outputs.length
      if((await Promise.all(outputs.map(({cached})=>exists(cached)))).every(Boolean)){
        await Promise.all(outputs.map(({cached,destination})=>copyFile(cached,destination)))
        continue
      }
      // Lay the full-size picture on white first. Shrinking a transparent WebP while it is
      // read leaves a dotted outline around soft floor shadows in the smaller copies.
      const {data,info}=await sharp(item.input).toColourspace('srgb').flatten({background:'#ffffff'}).removeAlpha()
        .raw().toBuffer({resolveWithObject:true})
      if(item.border || item.floor) whitenBorder(data,info.width,info.height,info.channels,item.floor)
      const sourceImage=sharp(data,{raw:info})
      for(const {width,cached,destination} of outputs){
        const out=sourceImage.clone()
        if(width) out.resize({width,withoutEnlargement:true})
        // Renders made for zooming (the dining tables, 3200 px) and their smaller copies would be
        // tens of megabytes lossless: quality 90 keeps their grain and veins.
        // The rest stay at quality 95: less than half the size of lossless, with a mean
        // difference under 1 of 255 and the background still white on the page.
        // A photograph full of detail goes lower, only until it is light enough for a page.
        const zoom=size.width>2000
        const pixels=await out.raw().toBuffer({resolveWithObject:true})
        let photo, result
        for(const quality of [zoom?90:95,90,88,86,84]){
          ({data:photo,info:result}=await sharp(pixels.data,{raw:pixels.info}).webp({quality,effort:4,smartSubsample:true}).toBuffer({resolveWithObject:true}))
          if(photo.length<=weightLimit(result.width)) break
        }
        if(result.width!==Math.min(size.width,width||size.width) || (!width && result.height!==size.height))
          throw new Error('Catalogue photo extent changed: '+path.basename(destination))
        if((await sharp(photo).metadata()).hasAlpha) throw new Error('Alpha remains in: '+path.basename(destination))
        await writeFile(destination,photo)
        // Named last, so a build that stops half way never leaves a broken photograph in the cache.
        await writeFile(cached+'.tmp',photo)
        await rename(cached+'.tmp',cached)
        converted++
      }
    }
  }
  await Promise.all(Array.from({length:4},worker))
  console.log('Prepared '+total+' opaque catalogue assets on white, '+converted+' of them converted now.')
}
