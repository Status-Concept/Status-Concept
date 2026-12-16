// Build-time segmentation hint for separating white frames from the white floor.
// Only the source photo supplies RGB. Run with onnxruntime-node on NODE_PATH and
// U2NET_MODEL pointing at the rembg v0.0.0 u2netp.onnx release (no browser dependency).
import sharp from 'sharp'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const require=createRequire(import.meta.url)
let session
export async function paperMask(rgb, width, height) {
  const size=width*height
  const hash=createHash('sha256').update(rgb).digest('hex')
  const cache=process.env.STUDIO_QA && path.join(process.env.STUDIO_QA,hash+'.mask')
  if(cache)try{return await readFile(cache)}catch { /* first run */ }
  const ort=require('onnxruntime-node')
  if(!session)session=ort.InferenceSession.create(process.env.U2NET_MODEL, {intraOpNumThreads:2})
  const engine=await session
  const dim=320, length=dim**2
  const src=await sharp(rgb,{raw:{width,height,channels:3}}).resize(dim,dim,{fit:'fill'}).raw().toBuffer()
  const input=new Float32Array(length*3)
  for(let i=0;i<length;i++)for(let c=0;c<3;c++)
    input[i+c*length]=(src[3*i+c]/255-[.485,.456,.406][c])/[.229,.224,.225][c]
  const results=await engine.run({[engine.inputNames[0]]:new ort.Tensor('float32',input,[1,3,dim,dim])})
  const output=results[engine.outputNames[0]].data
  const map=Buffer.alloc(length)
  for(let i=0;i<length;i++)map[i]=Math.round(255*Math.max(0,Math.min(1,output[i])))
  const result=await sharp(map,{raw:{width:dim,height:dim,channels:1}}).resize(width,height,{fit:'fill'}).greyscale().raw().toBuffer()
  if(result.length!==size)throw new Error('Invalid matte dimensions')
  if(cache)await writeFile(cache,result)
  return result
}
