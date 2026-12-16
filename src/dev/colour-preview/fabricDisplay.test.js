import { it, expect } from 'vitest'
import sharp from 'sharp'
import { sampleRGB } from './fabricDisplay'
import { colourConfigurations } from './variants'
import { fabrics } from '../../data/fabrics'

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
  const base = sharp('public/product-images/studio/base-' + model.key + '.webp')
  const {width,height} = await base.metadata()
  const alpha = file => file.extractChannel('alpha').raw().toBuffer()
  const shape = await alpha(base)
  for (const colour of model.colours) {
    const layer = sharp('public' + colour.image)
    const info = await layer.metadata()
    expect([info.width,info.height]).toEqual([width,height])
    const matte = await alpha(layer)
    expect(matte.equals(shape), colour.image).toBe(true)
    for(const size of [400,800]) {
      const file = 'public' + colour.image.replace('.webp','-w'+size+'.webp')
      expect((await sharp(file).metadata()).width).toBe(size)
    }
  }
})

it('keeps the Sicily base unchanged and reproduces the relative brightness of the three fabric samples', async () => {
  const model = colourConfigurations.find(item => item.key === 'sicily')
  const stats = async (file, region) => {
    const data = await sharp('public' + file).extract(region).removeAlpha().raw().toBuffer()
    return [0,1,2].map(c => {
      let sum=0
      for(let i=c; i<data.length; i+=3) sum+=data[i]
      return sum/(data.length/3)
    })
  }
  const plinth={left:584,top:619,width:32,height:7}
  const cloth={left:299,top:340,width:660,height:148}
  const fixed = await stats('/product-images/studio/base-sicily.webp',plinth)
  for(const colour of model.colours){
    const base=await stats(colour.image,plinth)
    const panel=await stats(colour.image,cloth)
    const target=sampleRGB[colour.name]
    for(const c of [0,1,2]){
      expect(Math.abs(fixed[c]-base[c])).toBeLessThan(3)
      expect(Math.abs(panel[c]-target[c]),colour.name).toBeLessThan(20)
      expect(Math.abs(panel[c]-panel[1]-(target[c]-target[1]))).toBeLessThan(3)
    }
  }
})
