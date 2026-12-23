// Rebuild using the original Status Concept sample images in docs/photography.
// The frame and top are independently masked in the native camera perspective.
import sharp from 'sharp'
import fs from 'node:fs/promises'
import { aluminium, ceramic } from '../src/data/tableFinishes.js'
import { saveLayer } from './studio-fabrics.mjs'

const source='docs/photography/table-samples/'
const files=(await fs.readFile(source+'sources.txt','utf8')).trim().split(/\r?\n/).map(s=>source+s.split('/').pop())
const samples={}
await fs.mkdir('public/materials/table',{recursive:true})
// Samples are matched by finish code, so the offered list can change without shifting them.
const sampleFile={'snow-mountain':'Ceramic_0003_Snow-Mountain','armani-grey':'Ceramic_0004_Armani-Grey','australia-sandstone':'Ceramic_0005_Australia-Sandstone','beige-cement':'Ceramic_0006_Beige-Cement',P2:'Aluminium-Frame_0013_Matte-White',
  P1:'Aluminium-Frame_0014_Matte-Charcoal',PW1:'Aluminium-Frame_0016_Perma-Teak',P3:'Aluminium-Frame_0012_Matte-Black',P4:'Aluminium-Frame_0011_Matte-Beige'}
// The Beige sample photograph is darker and greyer than the finish: the owner confirmed the light warm
// beige of the tables on 23 December 2026, so the sample is brought to their average tone.
const tone={P4:[161,150,134]}
for (const finish of [...ceramic,...aluminium]) {
  const img=sharp(source+sampleFile[finish.code]+'.jpg').removeAlpha()
  const data=await img.clone().blur(.75).raw().toBuffer()
  const {channels}=await img.stats()
  samples[finish.code]={data,mean:channels.map(c=>c.mean)}
  const shown=tone[finish.code]?img.clone().linear(tone[finish.code].map((t,i)=>t/channels[i].mean),[0,0,0]):img
  if (!process.argv.slice(2).some(a=>a!=='--legacy')) await shown.webp({quality:94}).toFile('public'+finish.image)
}
// The Lisbon, Florida and Laguna photographs come from scripts/process-table-photos.py, which works
// from Higgsfield edits of each table's own photograph. Only the swatches above are written, unless the old renders are asked for.
if (!process.argv.includes('--legacy')) {
  console.log('Swatches written. Table photos: python scripts/process-table-photos.py <downloads>')
  process.exit(0)
}
const tables=[
  {id:'lisbon',file:'public/product-images/catalogue-photos/lisbon-table-1.webp', corners:[[47,173],[521,51],[686,81],[314,286]], top:'M47 173 L521 51 L686 81 L314 286 Z',
    feet:[[68,378],[319,508],[664,217]],frame:'PW1',level:156},
  {id:'florida',file:files.at(-1),corners:[[163,133],[273,109],[534,163],[433,217]],top:'M164 133 Q164 131 169 130 L268 110 Q274 109 280 110 L528 161 Q538 163 531 166 L439 216 Q432 218 425 215 Z',
    feet:[[176,227],[271,196],[427,351],[517,282]],frame:'P1',level:49},
]
const clamp=x=>Math.min(1,Math.max(0,x))
const byte=x=>Math.round(clamp(x/255)*255)
// The showroom samples are small. Each top repeats its sample at a believable scale, mirrored so the
// repeats show no seam: [scale across the short side, share of the sample's own variation kept].
const tile={'snow-mountain':[.45,.9],'armani-grey':[.45,.9],'australia-sandstone':[2.4,.7],'beige-cement':[2,.7]}
const mirror=t=>{const m=((t%928)+928)%928;return 4+(m<464?m:927-m)}
const grain=(sample,x,y,c)=>sample.data[3*((Math.floor(y)%473)*473+Math.floor(x)%473)+c]-sample.mean[c]

for(const model of tables) {
  const only=process.argv.slice(2).find(a=>a!=='--legacy')
  if (only && only !== model.id) continue
  const {data:rgb,info:{width,height}}=await sharp(model.file).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><path transform="scale(2)" fill="white" d="'+model.top+'"/></svg>'
  const mask=await sharp(Buffer.from(svg)).extractChannel(3).raw().toBuffer()
  // The photographed Lisbon top has its own veining. Only its broad lighting is kept for other tops.
  const soft=await sharp(rgb,{raw:{width,height,channels:3}}).greyscale().blur(14).raw().toBuffer()
  const base=Buffer.alloc(width*height*4)
  const frame=[],top=[]
  const lisbon=model.id==='lisbon'
  const [a,b,far,d]=model.corners
  const ux=b[0]-a[0],uy=b[1]-a[1],vx=d[0]-a[0],vy=d[1]-a[1],det=ux*vy-uy*vx
  for(let j=0;j<mask.length;j++){
    const i=3*j, x=j%width/2,y=Math.floor(j/width)/2
    const light=.213*rgb[i]+.715*rgb[i+1]+.072*rgb[i+2]
    const colour=rgb[i]-rgb[i+2]
    const alpha=lisbon?clamp((colour-9)/22):clamp((216-light)/84)
    const blend=mask[j]/255
    if(blend>0||alpha>0) {
      const area=Math.max(alpha,blend)
      base[4*j+3]=byte(255*area)
      for(let c=0;c<3;c++)base[4*j+c]=rgb[i+c]
      if(blend>0) {
        // Invert the photographed quadrilateral instead of extending a boundary pixel.
        const dx=far[0]-b[0]-vx,dy=far[1]-b[1]-vy
        let u=((x-a[0])*vy-(y-a[1])*vx)/det
        let v=((y-a[1])*ux-(x-a[0])*uy)/det
        for(let k=0;k<5;k++) {
          const ex=x-a[0]-u*ux-v*vx-u*v*dx, ey=y-a[1]-u*uy-v*vy-u*v*dy
          const xx=ux+v*dx, xy=uy+v*dy, yx=vx+u*dx, yy=vy+u*dy
          const determinant=xx*yy-xy*yx
          u+=(ex*yy-ey*yx)/determinant
          v+=(ey*xx-ex*xy)/determinant
        }
        // The Florida source has a cool, hard-edged outdoor shadow. Do not
        // bake this shadow into the ceramic finish or transfer it to other tops.
        // Match the diffuse part of the same slab, retaining subtle local detail.
        if (!lisbon) {
          const shade = clamp((231-light)/28)
          const diffuse = [235,231,228]
          for (let c=0;c<3;c++) {
            const balanced = rgb[i+c] + shade*[35,34,25][c]
            const tone = diffuse[c] + Math.max(-8,Math.min(8,balanced-diffuse[c]))*.55
            base[4*j+c] = byte(tone*blend + rgb[i+c]*(1-blend))
          }
        }
        const lighting = lisbon ? Math.max(-55,Math.min(17,soft[j]-230)) : (base[4*j+1]-231)*.55
        top.push([4*j,blend,clamp(u)*469,clamp(v)*468,lighting])
      } else frame.push([4*j,x,y,light])
    } else {
      let shadow=clamp((251-light)/246)
      for(const [fx,fy] of model.feet) {
        const dx=x-fx,dy=y-fy
        if(Math.abs(dx)<55 && Math.abs(dy)<15)shadow=Math.max(shadow,.30*Math.exp(-dx*dx/95-dy*dy/8)+.09*Math.exp(-dx*dx/760-dy*dy/76))
      }
      base[4*j+3]=byte(255*shadow)
    }
  }
  for(const f of aluminium) {
    const layer=Buffer.from(base), swatch=samples[f.code]
    if(f.code!==model.frame) for(const [i,x,y,light] of frame) {
      const wood=f.code.startsWith('PW')
      const shade=Math.max(-.24,Math.min(.18,(light-model.level)/(lisbon?370:155)))
      for(let c=0;c<3;c++) {
        const texture=wood?grain(swatch,y*1.25,x*1.2,c)*.46:0
        layer[i+c]=byte(swatch.mean[c]*(1+shade)+texture+shade*11)
      }
    }
    for(const t of ceramic) {
      const out=Buffer.from(layer), finish=samples[t.code]
      const [scale,strength]=tile[t.code]||[1,.52]
      for(const [i,weight,x,y,light] of top){
        const sx=mirror(x*scale*(lisbon?2.2:1)), sy=mirror(y*scale*(lisbon?1:2.2))
        for(let c=0;c<3;c++) {
          const pixel=finish.mean[c]*(1+light/245)+grain(finish,sx,sy,c)*strength
          out[i+c]=byte(pixel*weight+layer[i+c]*(1-weight))
        }
      }
      const name='table-'+model.id+'-'+f.code+'-'+t.code
      if(lisbon)await saveLayer(name,out,width,height)
      else {
        const crop=await sharp(out,{raw:{width,height,channels:4}}).extract({left:211,top:60,width:980,height:722}).raw().toBuffer()
        await saveLayer(name,crop,980,722)
      }
    }
  }
  console.log(model.id,aluminium.length*ceramic.length)
}
