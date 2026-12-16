// Generate the display layers offline. No runtime filter, generated texture or frame synthesis.
// Old colour studies supply segmentation hints only. All visible detail comes from one fixed photograph.
import { paperMask } from './studio-paper.mjs'
import sharp from 'sharp'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fabrics } from '../src/data/fabrics.js'

const sources = [
  ["sicily","./src/assets/images/sicily-corner.jpg",{"Savane Whisper":"sicily-savanna-whisper-v3.webp","Lungo 002":"sicily-lungo-002-v3.webp","Lead Chine":"sicily-lead-chine-v3.webp"}],
  ["sicily-centre","./src/assets/images/sicily-centre.jpg",{"Savane Whisper":"sicily-centre-savanna-whisper-v3.webp","Lungo 002":"sicily-centre-lungo-002-v3.webp","Lead Chine":"sicily-centre-lead-chine-v3.webp"}],
  ["sicily-ottoman","./src/assets/images/sicily-ottoman.jpg",{"Savane Whisper":"sicily-ottoman-savanna-whisper.webp","Lungo 002":"sicily-ottoman-lungo-002.webp","Lead Chine":"sicily-ottoman-lead-chine.webp"}],
  ["luanda","public/product-images/corrections/264-luanda-2.webp",{"Lead Chine":"luanda-lead-chine-v3.webp","Nature Grey":"luanda-nature-grey-v3.webp"}],
  ["luanda-lounge","public/product-images/corrections/270-luanda.webp",{"Lead Chine":"luanda-lounge-lead-chine-v3.webp","Nature Grey":"luanda-lounge-nature-grey-v3.webp"}],
  ["antigua","./src/dev/colour-preview/images/antigua-original-v3.webp",{"Lead Chine":"antigua-lead-chine-v3.webp","Nature Grey":"antigua-nature-grey-v3.webp"}],
  ["antigua-xl","./src/dev/colour-preview/images/antigua-xl-original-v3.webp",{"Lead Chine":"antigua-xl-lead-chine-v3.webp","Nature Grey":"antigua-xl-nature-grey-v3.webp"}],
  ["oxford","./src/dev/colour-preview/images/oxford-original-v3.webp",{"Savane Whisper":"oxford-savanna-whisper-v3.webp","Lead Chine":"oxford-lead-chine-v3.webp"}],
  ["oxford-modular","./src/dev/colour-preview/images/oxford-modular-original-v3.webp",{"Savane Whisper":"oxford-modular-savanna-whisper-v3.webp","Lead Chine":"oxford-modular-lead-chine-v3.webp"}],
  ["oxford-daybed","./src/dev/colour-preview/images/oxford-daybed-original-v3.webp",{"Savane Whisper":"oxford-daybed-savanna-whisper-v3.webp","Lead Chine":"oxford-daybed-lead-chine-v3.webp"}],
  ["bali","public/product-images/bali-reference-v2/armchair-studio.webp",{"Lead Chine":"bali-lead-chine.webp","Nature Grey":"bali-nature-grey.webp","Sooty":"bali-sooty.webp"}],
  ["bali-single","public/product-images/bali-reference-v2/single-studio.webp",{"Lead Chine":"bali-single-lead-chine.webp","Nature Grey":"bali-single-nature-grey.webp","Sooty":"bali-single-sooty.webp"}],
  ["bali-double","public/product-images/bali-reference-v2/double-studio.webp",{"Lead Chine":"bali-double-lead-chine.webp","Nature Grey":"bali-double-nature-grey.webp","Sooty":"bali-double-sooty.webp"}],
  ["gibraltar","./src/dev/colour-preview/images/gibraltar-original-v4.webp",{"Lead Chine":"gibraltar-lead-chine-v4.webp","Nature Grey":"gibraltar-nature-grey-v4.webp","Sooty":"gibraltar-sooty-v4.webp"}],
  ["crete","./src/dev/colour-preview/images/crete-original-v3.webp",{"Lead Chine":"crete-lead-chine-v3.webp"}],
]
const studio = 'public/product-images/studio'
const diagnostics = process.env.STUDIO_QA
await fs.mkdir(studio, { recursive: true })
const clamp = (x, max = 1) => Math.min(max, Math.max(0, x))
const luma = (buf, i) => .2126 * buf[i] + .7152 * buf[i + 1] + .0722 * buf[i + 2]
const sample = {}
for (const fabric of fabrics) {
  const { channels } = await sharp('public' + fabric.image).stats()
  sample[fabric.name] = channels.slice(0, 3).map(c => c.mean)
}

// Coordinates traced in a common 850px-wide view. The metal plinth stays outside the fabric.
const outlines = {
  sicily: 'M164 338 Q161 220 163 173 Q163 153 169 152 Q184 145 245 141 L224 65 Q221 49 229 51 Q296 65 372 51 Q389 40 393 59 L405 99 L445 102 L458 56 Q462 42 478 51 Q548 64 622 52 Q634 50 628 68 L610 142 Q681 146 685 156 Q688 221 685 337 L636 351 L420 413 L213 351 Z',
  'sicily-centre': 'M192 333 Q188 310 190 170 Q190 151 198 151 Q214 145 263 143 L245 72 Q242 53 249 55 Q333 68 433 54 Q451 42 456 61 L470 116 Q490 108 493 116 L520 218 Q670 242 682 258 Q693 301 684 351 L405 408 L228 345 Z',
  'sicily-ottoman': 'M132 167 Q151 143 315 128 Q431 109 467 116 Q715 147 738 174 Q750 222 739 296 L414 379 L134 287 Q119 279 132 167 Z',
}

async function clothMask(key, variants, pixels, width, height) {
  const shape = outlines[key]
  if (shape) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 850 474" preserveAspectRatio="none"><path fill="white" d="'+shape+'"/></svg>'
    const mask = await sharp(Buffer.from(svg)).extractChannel(3).raw().toBuffer()
    for (let i=0; i<mask.length; i++) {
      if(!mask[i]) continue
      const x=i%width*850/width, y=Math.floor(i/width)*474/height
      if (y<155 || x<195 || x>680) mask[i] *= clamp((243 - pixels[3*i+1])/25)
    }
    return mask
  }
  const ref = file => sharp('src/dev/colour-preview/images/' + file).resize(width,height,{fit:'fill'}).removeAlpha().raw().toBuffer()
  const dark = await ref(variants.Sooty || variants['Lead Chine'])
  const lightFile = variants['Nature Grey'] || variants['Savane Whisper']
  const light = lightFile ? await ref(lightFile) : pixels
  const mask = Buffer.alloc(width*height)
  for (let j=0; j<mask.length; j++) {
    const i=3*j
    const diff = light[i+1]-dark[i+1]
    const wood = ['crete','gibraltar'].includes(key)?1:clamp((50 - (pixels[i]-pixels[i+2]))/19)
    const floor = clamp((246 - pixels[i+1])/25)
    // Protect the separate white accent pillow and umbrella hardware.
    const x=(j%width)/width, y=j/(height*width)
    const pillow=key==='gibraltar' && x>.485 && x<.62 && y>.642 && y<.757 && pixels[i+1]>138
    const cushion=key==='oxford-daybed' && x>.234 && x<.72 && y>.575 && y<.75 && diff>28
    const lounger=key==='gibraltar' && x>.46 && x<.536 && y>.738 && y<.785 && pixels[i+1]<130 && pixels[i+1]>24
    mask[j]=pillow || (key==='gibraltar' && y<.54) ? 0 : cushion || lounger ? 255 : Math.round(255*clamp((diff-11)/19)*wood*floor)
  }
  return sharp(mask,{raw:{width,height,channels:1}}).blur(.95).greyscale().raw().toBuffer()
}

async function soften(pixels, width, height) {
  const raw={width,height,channels:3}
  // Work at native resolution. Reduce repetitive high-frequency threads while keeping
  // high contrast edges, seams and the larger folds that describe the cushion volume.
  const blur = sigma => sharp(pixels,{raw}).blur(sigma).raw().toBuffer()
  const fine = await blur(Math.max(1.05,width/1010))
  const broad = await blur(Math.max(2.4,width/390))
  const levels = new Float32Array(width*height)
  for(let j=0; j<levels.length; j++) {
    const i=j*3
    const y=luma(pixels,i), f=luma(fine,i), b=luma(broad,i)
    const edge=clamp((Math.abs(f-b)-1.9)/6)
    levels[j]=b+(f-b)*(.62+.38*edge)+(y-f)*(.095+.75*edge)
  }
  return levels
}

export async function saveLayer(name, data, width, height) {
  const raw = {width,height,channels:data.length/(width*height)}
  for(const size of [0,800,400]){
    const image=sharp(data,{raw})
    if(size) image.resize(size, null, {withoutEnlargement:true})
    await image.webp({quality:size?92:96, smartSubsample:true, alphaQuality:99, effort:3})
      .toFile(studio+'/'+name+(size?'-w'+size:'')+'.webp')
  }
}

async function prepareFabric([key, file, variants]) {
  const {data, info:{width,height}} = await sharp(file).flatten({background:'white'}).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const mask = await clothMask(key,variants,data,width,height)
  const levels = await soften(data,width,height)
  if(outlines[key]) {
    for(let i=0;i<mask.length;i++) if (mask[i]>215) mask[i]=255
  }
  let sum=0,count=0
  for(let i=0;i<mask.length;i++) if(mask[i]>232) {sum+=levels[i];count++}
  const mid=sum/count
  if(!Number.isFinite(mid)) throw Error('Empty cloth mask for '+key)
  if(diagnostics) {
    const check=Buffer.from(data)
    for(let i=0;i<mask.length;i++) {
      check[3*i]=Math.max(mask[i],data[3*i])
      check[3*i+1]*=1-.8*mask[i]/255
    }
    await sharp(check,{raw:{width,height,channels:3}}).resize(760).png().toFile(path.join(diagnostics,key+'-mask.png'))
  }
  const source=Buffer.from(data)
  if(outlines[key])for(let i=0;i<mask.length;i++){
    const shift=(levels[i]-luma(data,3*i))*mask[i]/255
    for(let c=0;c<3;c++)source[3*i+c]=Math.round(clamp(data[3*i+c]+shift,255))
  }
  await saveLayer('base-'+key, await matte(data,source,width,height,key,mask),width,height)
  for(const [finish, name] of Object.entries(variants)) {
    const target=sample[finish]
    const output=Buffer.from(data)
    for(let j=0;j<mask.length;j++) {
      const a=mask[j]/255
      if(!a)continue
      const light=levels[j]/mid
      for(let c=0;c<3;c++){
        const channel=target[c]
        const tone=channel*Math.pow(light, key.startsWith('luanda') ? .51 : channel<60 ? .93 : .88)
        const exposure=tone>228?255-27*Math.exp((228-tone)/27):tone
        output[3*j+c]=Math.round(data[3*j+c]*(1-a)+a*clamp(exposure,255))
      }
    }
    await saveLayer(name.slice(0,-5),await matte(data,output,width,height,key,mask),width,height)
  }
  console.log(key, width,height,Math.round(mid), Math.round(count*100/mask.length)+'% mask')
}

export async function matte(original, rgb, width, height, key='', mask) {
  const paperState=outlines[key]?null:await paperMask(original,width,height)
  const out=Buffer.alloc(width*height*4)
  for(let j=0;j<width*height;j++){
    const i=3*j
    const white=Math.min(original[i],original[i+1],original[i+2])
    const paper=key.startsWith('sicily')?244:250
    const solid=Math.max(mask?.[j]/255||0,clamp((paper-white)/18))
    let a=solid
    if(paperState) {
      const confidence=paperState[j]/255
      const shade=luma(original,i)
      const saturation=Math.max(original[i],original[i+1],original[i+2])-white
      const foreground=clamp((confidence-.14)/.4)
      const chroma=clamp((saturation-8)/18)
      let surface=Math.max(foreground, chroma, clamp((185-shade)/95),mask?.[j]/255||0)
      const u=(j%width)/width,v=j/(width*height)
      if(key==='luanda' && u>.7 && v>.28 && v<.57 && shade>178 && saturation<17)surface=0
      if(key==='photo-berlin-modular-sofa-1' && v>.54+Math.abs(.52-u)*.29 && u>.32 && u<.66 && shade>155 && saturation<10)surface*=clamp((219-shade)/55)
      if(key.includes('694810e0af53') && v>.74 && shade>216 && saturation<7)surface*=clamp((242-shade)/30)
      // Remove white paper mixed into anti-aliased edges without changing highlights inside the silhouette.
      const clothEdge=mask && (key!=='oxford-daybed' || v>.52) && white>135 && j>width*3 && j<(height-3)*width
      let edgeKey=1
      if(clothEdge){
        let near=white,far=white
        for(const offset of [-width*3,-3,3,width*3,-width*2-2,width*2+2,width*2-2,-width*2+2]){
          const k=i+offset*3
          const value=Math.min(original[k],original[k+1],original[k+2])
          near=Math.min(near,value)
          far=Math.max(far,value)
        }
        if(far>=249 && near<white-6)edgeKey=clamp((253-white)/(253-near)*1.12)
      }
      const whiteKey=key.startsWith('photo-snooze') && j>width*height*.61 ? clamp((235-white)/23) : Math.min(edgeKey, clamp((253-white)/8))
      const shadow=clamp((251-shade)/251)*clamp((j/(width*height)-.29)*5)
      const object=surface*whiteKey
      const alpha=object+shadow*(1-object)
      for(let c=0;c<3;c++)out[4*j+c]=alpha?clamp((rgb[i+c]-255*(1-whiteKey))*surface/alpha,255):0
      out[4*j+3]=Math.round(alpha*255)
      continue
    }
    if (outlines[key]) {
      const x=j%width*850/width, y=Math.floor(j/width)*474/height
      const legs=key==='sicily' ? [184,338,360,421,435,665,359,339]
        : key==='sicily-centre' ? [209,333,354,407,428,666,372,349] : [153,290,313,415,407,716,324,298]
      const [x0,t0,y0,xc,yc,x1,y1,t1]=legs
      const bottom=x<xc ? y0+(yc-y0)*(x-x0)/(xc-x0) : yc+(y1-yc)*(x-xc)/(x1-xc)
      const inside=x>=x0 && x<=x1 && y>=Math.min(t0,t1) && y<=bottom
      const fabric=mask?.[j]/255||0
      if(!inside && fabric<.98) {
        const shadow=clamp((246-luma(original,i))/246)*clamp((y-235)/70)
        a=Math.max(fabric,shadow)
        if(fabric<=shadow) {out[4*j+3]=Math.round(255*shadow);continue}
      }
    }
    for(let c=0;c<3;c++)out[4*j+c]=a?clamp((rgb[i+c]-255*(1-a))/a,255):0
    out[4*j+3]=Math.round(255*a)
  }
  if (key==='bali') {
    // The manufacturer's transparent chair and footstool have no floor shadow.
    // Positions refer to the 590 x 285 catalogue view, one contact per visible foot.
    const feet=[[121,251],[162,272],[219,238],[263,256],[244,235],[292,252],[384,216],[435,232]]
    for(let j=width*Math.floor(height*.6);j<width*height;j++){
      if(out[j*4+3]===255)continue
      const x=j%width*590/width, y=Math.floor(j/width)*285/height
      let shadow=.13*Math.exp(-((x-343)**2)/9700-((y-224)**2)/480)+.105*Math.exp(-((x-188)**2)/6100-((y-248)**2)/380)
      for(const [fx,fy] of feet){
        const dx=x-fx, dy=y-fy
        if(Math.abs(dx)<45 && Math.abs(dy)<20)shadow+=.36*Math.exp(-dx*dx/45-dy*dy/4)+.09*Math.exp(-dx*dx/440-dy*dy/52)
      }
      const a=out[4*j+3]/255
      const combined=a+(1-a)*shadow
      if(combined>0)for(let c=0;c<3;c++)out[4*j+c]=Math.round(out[4*j+c]*a/combined)
      out[j*4+3]=Math.round(255*combined)
    }
  }
  return out
}

if(process.argv[1]?.endsWith('studio-fabrics.mjs')) for(const item of sources) if(!process.argv[2] || new RegExp(process.argv[2]).test(item[0]))await prepareFabric(item)
