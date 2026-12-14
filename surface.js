import {maps,photos,pathFor,urls} from './assets'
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
   if(location.protocol!=='file:'){
     paths.unshift('/'+pathFor(name))
     if(preview&&/^[a-z]/.test(photos[name]||''))paths.unshift('/preview-'+photos[name]+'.jpg')
   }
   const img=new Image()
   img.crossOrigin='anonymous'
   img.onload=()=>{
    const c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=Math.min(img.naturalWidth,preview?512:2560)
    c.height=Math.round(img.naturalHeight*c.width/img.naturalWidth)
    g.drawImage(img,0,0,c.width,c.height)
    resolve(c)
   }
   img.onerror=()=>paths.length?img.src=paths.shift():resolve(null)
   img.src=paths.shift()
 }))
 return textures.get(key)
}
const pixels=new WeakMap()
export function mapPixels(canvas){
 if(!pixels.has(canvas))pixels.set(canvas,canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data)
 return pixels.get(canvas)
}
export function photo(g,src,deep,w,h){
 const size=w*.565
 g.save()
 g.translate(w/2,h/2)
 if(deep){
   const scale=Math.max(w/src.width,h/src.height)
   g.drawImage(src,-src.width*scale/2,-src.height*scale/2,src.width*scale,src.height*scale)
   g.scale(1,.68)
   const mask=g.createRadialGradient(0,0,w*.15,0,0,w*.47)
   mask.addColorStop(0,'black');mask.addColorStop(1,'transparent')
   g.globalCompositeOperation='destination-in';g.fillStyle=mask;g.fillRect(-w,-h,2*w,2*h)
 }else{
   const scale=size/Math.max(src.width,src.height)
   g.drawImage(src,-src.width*scale/2,-src.height*scale/2,src.width*scale,src.height*scale)
 }
 g.restore()
}
