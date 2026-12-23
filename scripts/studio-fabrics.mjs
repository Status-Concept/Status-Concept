// Cut a photograph on white paper out of its backdrop (matte) and save it in the three sizes the site
// uses (saveLayer), for studio-catalogue.mjs and studio-tables.mjs. Fabric previews come from
// scripts/fabric-previews.py and the Sicily modules from scripts/sicily-from-higgsfield.py.
import { paperMask } from './studio-paper.mjs'
import sharp from 'sharp'
import fs from 'node:fs/promises'

const studio = 'public/product-images/studio'
await fs.mkdir(studio, { recursive: true })
const clamp = (x, max = 1) => Math.min(max, Math.max(0, x))
const luma = (buf, i) => .2126 * buf[i] + .7152 * buf[i + 1] + .0722 * buf[i + 2]
export async function saveLayer(name, data, width, height) {
  const raw = {width,height,channels:data.length/(width*height)}
  for(const size of [0,800,400]){
    const image=sharp(data,{raw})
    if(size) image.resize(size, null, {withoutEnlargement:true})
    await image.webp({quality:size?92:96, smartSubsample:true, alphaQuality:99, effort:3})
      .toFile(studio+'/'+name+(size?'-w'+size:'')+'.webp')
  }
}

export async function matte(original, rgb, width, height, key='', mask) {
  const paperState=await paperMask(original,width,height)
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
