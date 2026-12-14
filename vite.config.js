import {writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {photos,maps,urls,pathFor} from './assets.js'

// Serve maps from our own deployment for canvas access and predictable caching.
export default {
 plugins:[{
  name:'astronomy-assets', apply:'build',
  async writeBundle({dir}){
   const queue=Object.keys({...photos,...maps})
   async function load(name){
    for(const url of urls(name)){
     try{
      const res=await fetch(url,{signal:AbortSignal.timeout(11000)})
      if(!res.ok)continue
      const bytes=Buffer.from(await res.arrayBuffer())
      if(bytes.length<4000||bytes[0]!==255||bytes[1]!==216)continue
      await writeFile(join(dir,pathFor(name)),bytes)
      console.log('Saved',name,bytes.length)
      return
     }catch{}
    }
    console.warn('Using runtime fallback for',name)
   }
   await Promise.all(Array.from({length:6},async()=>{while(queue.length)await load(queue.shift())}))
  }
 }]
}
