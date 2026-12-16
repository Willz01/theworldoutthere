import {home,previews,headTags} from './social.js'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {photos,maps,urls,pathFor,jovianMaps} from './assets.js'

// Serve maps from our own deployment for canvas access and predictable caching.
export default {
 // Keep independent catalog snapshots cacheable across UI releases.
 build:{rollupOptions:{output:{manualChunks(id){
  if(id.endsWith('/data/stars.json'))return 'stellar-data'
  if(id.endsWith('/data/planets.json'))return 'exoplanet-data'
 }}}},
 plugins:[{
  name:'social-previews',
  transformIndexHtml(html,ctx){
   const page=previews.find(p=>p.path===ctx.originalUrl)||home
   return html.replace('<!-- social-preview -->',()=>headTags(page))
  },
  // Social crawlers need the complete card in the initial response, before React runs.
  async writeBundle({dir},bundle){
   const html=String(bundle['index.html'].source)
   const tags=headTags(home)
   if(!html.includes(tags))throw Error('Missing social preview in index.html')
   await Promise.all(previews.map(async page=>{
    const folder=join(dir,page.path)
    await mkdir(folder,{recursive:true})
    await writeFile(join(folder,'index.html'),html.replace(tags,()=>headTags(page)))
   }))
  }
 },{
  name:'astronomy-assets', apply:'build',
  async writeBundle({dir}){
   const data=['stars.6.json','constellations.lines.json','LICENSE'].map(async name=>{
    try{
     const path=(name==='LICENSE'?'':'data/')+name
     const res=await fetch('https://raw.githubusercontent.com/ofrohn/d3-celestial/master/'+path,{signal:AbortSignal.timeout(9000)})
     if(!res.ok)return
     const content=await res.text()
     if(name!=='LICENSE'&&!JSON.parse(content).features)return
     await writeFile(join(dir,name==='LICENSE'?'atlas-license.txt':name),content)
    }catch{console.warn('Atlas fallback',name)}
   })
   data.push(...Object.values(photos).filter(id=>/^[a-z]/.test(id)).map(async id=>{
     try{
       const res=await fetch('https://cdn.esahubble.org/archives/images/screen/'+id+'.jpg',{signal:AbortSignal.timeout(9000)})
       if(!res.ok)return
       const bytes=Buffer.from(await res.arrayBuffer())
       if(bytes.length>4000&&bytes[0]===255&&bytes[1]===216)await writeFile(join(dir,'preview-'+id+'.jpg'),bytes)
     }catch{}
   }))
   const queue=Object.keys({...photos,...maps}).filter(name=>!jovianMaps[name])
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
   await Promise.all(data)
   await Promise.all(Array.from({length:6},async()=>{while(queue.length)await load(queue.shift())}))
  }
 }]
}
