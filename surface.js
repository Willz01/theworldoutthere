import {maps,photos,pathFor,urls,jovianMaps} from './assets.js'
const textures=new Map()
export function texture(name,preview=false){
 const key=preview?name+':preview':name
 if(preview&&textures.has(name))return textures.get(name)
 if(textures.has(key)){
   const pending=textures.get(key)
   textures.delete(key);textures.set(key,pending)
   return pending
 }
 while(textures.size>=16)textures.delete(textures.keys().next().value)
 if(!maps[name]&&!photos[name])return Promise.resolve(null)
 textures.set(key,new Promise(resolve=>{
   const paths=[...urls(name)]
   if(jovianMaps[name]){
     if(preview)paths.push('/'+pathFor(name,true))
     paths.push('/'+pathFor(name))
   }else if(location.protocol!=='file:'){
     paths.unshift('/'+pathFor(name))
     if(preview&&/^[a-z]/.test(photos[name]||''))paths.unshift('/preview-'+photos[name]+'.jpg')
   }
   const img=new Image()
   img.crossOrigin='anonymous'
   img.onload=()=>{
    const c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=Math.min(img.naturalWidth,preview?512:jovianMaps[name]?4096:2560)
    c.height=Math.round(img.naturalHeight*c.width/img.naturalWidth)
    g.drawImage(img,0,0,c.width,c.height)
    // Only keep one copy of each full-resolution globe map, especially on mobile.
    if(maps[name]&&name!=='Sky'){
      const image=g.getImageData(0,0,c.width,c.height)
      c.width=c.height=0
      resolve(image)
    }else resolve(c)
   }
   img.onerror=()=>paths.length?img.src=paths.shift():resolve(null)
   img.src=paths.shift()
 }))
 return textures.get(key)
}
// Only extended sky fields use flat photos. Fade to zero before any canvas edge.
export function skyPhoto(g,src,w,h){
 const scale=Math.max(w/src.width,h/src.height)
 g.save()
 g.translate(w/2,h/2)
 g.drawImage(src,-src.width*scale/2,-src.height*scale/2,src.width*scale,src.height*scale)
 g.scale(w,h)
 const mask=g.createRadialGradient(0,0,.15,0,0,.48)
 mask.addColorStop(0,'black');mask.addColorStop(1,'transparent')
 g.globalCompositeOperation='destination-in';g.fillStyle=mask;g.fillRect(-1,-1,2,2)
 g.restore()
}
