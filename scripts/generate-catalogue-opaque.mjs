import { mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// Only exact, high-neutral pixels connected to the outside of these opaque
// Berlin photos can be normalized. Keep the furniture, seams and shadows.
const berlinOriginals = [1, '2-v2', 3].map(n => 'berlin-nature-grey-set-' + n + '.webp')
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

export async function generateCatalogueOpaque(sourcePublic, outputPublic) {
  const source = path.join(sourcePublic,'product-images','studio')
  const target = path.join(outputPublic,'product-images','catalogue-opaque')
  await mkdir(target,{recursive:true})
  const files=(await readdir(source)).filter(f => /\.webp$/.test(f) && !/-w(?:400|800|1600)\.webp$/.test(f))
  const isSicilyModule = name => /^(?:base-sicily(?:-centre|-ottoman)?|sicily(?:-centre|-ottoman)?-(?:lead-chine|lungo-002|savane-whisper)-v[56])\.webp$/.test(name)
  const queue=files.map(name=>({name,input:path.join(source,name),floor:isSicilyModule(name)}))
  queue.push(...berlinOriginals.map(name=>({name,input:path.join(sourcePublic,'product-images','collection-originals',name),border:true})))
  let total=0
  async function worker() {
    for(let item; (item=queue.pop());){
      const size=await sharp(item.input).metadata()
      // Lay the full-size picture on white first. Shrinking a transparent WebP while it is
      // read leaves a dotted outline around soft floor shadows in the smaller copies.
      const {data,info}=await sharp(item.input).toColourspace('srgb').flatten({background:'#ffffff'}).removeAlpha()
        .raw().toBuffer({resolveWithObject:true})
      if(item.border || item.floor) whitenBorder(data,info.width,info.height,info.channels,item.floor)
      const sourceImage=sharp(data,{raw:info})
      for(const width of [null,400,800]){
        const out=sourceImage.clone()
        if(width) out.resize({width,withoutEnlargement:true})
        const name=width?item.name.replace('.webp','-w'+width+'.webp'):item.name
        const destination=path.join(target,name)
        // Renders made for zooming (the dining tables, 3200 px) and their smaller copies would be
        // tens of megabytes lossless: quality 90 keeps their grain and veins.
        // The rest stay at quality 95: less than half the size of lossless, with a mean
        // difference under 1 of 255 and the background still white on the page.
        const zoom=size.width>2000
        const result=await out.webp({quality:zoom?90:95,effort:4,smartSubsample:true}).toFile(destination)
        if(result.width!==Math.min(size.width,width||size.width) || (!width && result.height!==size.height))
          throw new Error('Catalogue photo extent changed: '+name)
        const verified=await sharp(destination).metadata()
        if(verified.hasAlpha) throw new Error('Alpha remains in: '+name)
        total++
      }
    }
  }
  await Promise.all(Array.from({length:4},worker))
  console.log('Prepared '+total+' opaque catalogue assets on white.')
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url))
  await generateCatalogueOpaque('public','public')
