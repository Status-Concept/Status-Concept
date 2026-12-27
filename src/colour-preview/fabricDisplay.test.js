import { studioLayers } from '../data/studioLayers'
import { it, expect } from 'vitest'
import sharp from 'sharp'
import { sampleRGB, upholsteryRGB } from './fabricDisplay'
import { colourConfigurations } from './variants'
import { fabrics } from '../data/fabrics'

it.each(fabrics)('uses the channel means of the actual $name sample', async fabric => {
  const { channels } = await sharp('public' + fabric.image).stats()
  expect(sampleRGB[fabric.name]).toEqual(channels.slice(0, 3).map(c => Math.round(c.mean)))
})

it.each(colourConfigurations)('preserves the original silhouette and resolution for $key', async model => {
  if (model.sampleOnly) {
    for (const colour of model.colours) {
      expect(colour.image).toBe(model.original)
      expect(colour.swatch).toBeTruthy()
    }
    return
  }
  // The Miami set, the Gibraltar and the Oxford daybed without the parasol start from a studio picture.
  const base = sharp('public' + (model.original.startsWith('/product-images/studio/') ? model.original : '/product-images/studio/' + (studioLayers[model.original] || 'base-' + model.key) + '.webp'))
  const {width,height} = await base.metadata()
  // An opaque picture has no channel for it: its previews must be opaque too.
  const alpha = async file => (await file.metadata()).hasAlpha ? file.extractChannel('alpha').raw().toBuffer() : 'opaque'
  const shape = await alpha(base)
  for (const colour of model.colours) {
    const layer = sharp('public' + colour.image)
    const info = await layer.metadata()
    expect([info.width,info.height]).toEqual([width,height])
    const matte = await alpha(layer)
    expect(matte === shape || matte.equals(shape), colour.image).toBe(true)
    for(const size of [400,800]) {
      const file = 'public' + colour.image.replace('.webp','-w'+size+'.webp')
      expect((await sharp(file).metadata()).width).toBe(size)
    }
  }
})

it('keeps the Sicily base unchanged and draws each fabric in its confirmed upholstery tone', async () => {
  const model = colourConfigurations.find(item => item.key === 'sicily')
  const stats = async (file, region) => {
    const data = await sharp('public' + file).extract(region).removeAlpha().raw().toBuffer()
    return [0,1,2].map(c => {
      let sum=0
      for(let i=c; i<data.length; i+=3) sum+=data[i]
      return sum/(data.length/3)
    })
  }
  // The 2336 x 1744 corner view from scripts/sicily-from-higgsfield.py: the plinth front and the seat front.
  const plinth={left:1140,top:1570,width:56,height:30}
  const cloth={left:934,top:1081,width:467,height:174}
  const fixed = await stats('/product-images/studio/base-sicily.webp',plinth)
  for(const colour of model.colours){
    const base=await stats(colour.image,plinth)
    const panel=await stats(colour.image,cloth)
    const target=upholsteryRGB[colour.name]
    for(const c of [0,1,2]){
      expect(Math.abs(fixed[c]-base[c])).toBeLessThan(3)
      expect(Math.abs(panel[c]-target[c]),colour.name).toBeLessThan(20)
      expect(Math.abs(panel[c]-panel[1]-(target[c]-target[1]))).toBeLessThan(3)
    }
  }
})

it('keeps Berlin upholstery near each confirmed tone and leaves the white legs unchanged', async () => {
  const view = colourConfigurations.find(item => item.key === 'berlin-armchair')
  const raw = file => sharp('public' + file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const base = await raw('/product-images/studio/' + studioLayers[view.original] + '.webp')
  for (const colour of view.colours) {
    const {data,info} = await raw(colour.image)
    const sum = [0,0,0]
    let n=0
    for (let y=0;y<info.height;y+=4) for (let x=0;x<info.width;x+=4) {
      const i = (y*info.width + x)*4
      if (base.data[i+3] < 250) continue
      if (y < info.height*.58) {
        for (let c=0;c<3;c++) sum[c] += data[i+c]
        n++
      }
      if (y > info.height*.74)
        for (let c=0;c<3;c++) expect(Math.abs(data[i+c]-base.data[i+c])).toBeLessThan(12)
    }
    expect(n).toBeGreaterThan(1000)
    sum.forEach((v,c) => expect(Math.abs(v/n - upholsteryRGB[colour.name][c])).toBeLessThan(10))
  }
})
