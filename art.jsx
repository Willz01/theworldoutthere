import React,{useEffect,useRef} from 'react'
import {texture} from './surface'
import {photos} from './assets'
import {paintSky} from './skyBackdrop'
import {draw} from './renderer.js'

const cache=new Map()
export function Body({b,small=false,rotate=false,detail=false}){
 const ref=useRef()
 useEffect(()=>{
   let active=true
   const c=ref.current
   let current=null,angle=0,start=null,frame
   function down(e){
     if(!current||!e.isPrimary||e.button!==0)return
     c.setPointerCapture(e.pointerId)
     start={x:e.clientX,angle}
   }
   function move(e){
     if(!start||!e.isPrimary)return
     angle=start.angle-(e.clientX-start.x)/c.clientWidth
     if(!frame)frame=requestAnimationFrame(()=>{draw(c,b,false,current,angle,true);frame=null})
   }
   function end(){
     if(!start)return
     cancelAnimationFrame(frame);frame=null;start=null
     draw(c,b,false,current,angle)
   }
   if(rotate){
     c.onpointerdown=down;c.onpointermove=move
     c.onlostpointercapture=end

   }
   const show=src=>{
     if(!active)return
     current=src
     if(small){
       const key=b.name+(src?'map':'preview')+(detail?'detail':'')
       if(!cache.has(key)){
         if(cache.size>=80)cache.delete(cache.keys().next().value)
         const tile=document.createElement('canvas')
         draw(tile,b,detail?'detail':true,src);cache.set(key,tile)
       }
       const tile=cache.get(key)
       c.width=tile.width;c.height=tile.height;c.getContext('2d').drawImage(tile,0,0)
     }else draw(c,b,false,src)
     c.dataset.surface=src?'mapped':'illustrated'
   }
   show(null)
   let observer
   const load=()=>texture(b.name,small&&!detail).then(src=>{if(src)show(src)})
   if(small&&window.IntersectionObserver){
     observer=new IntersectionObserver(entries=>{
       if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load()}
     })
     observer.observe(c)
   }else load()
   return ()=>{active=false;observer?.disconnect();cancelAnimationFrame(frame);c.onpointerdown=c.onpointermove=c.onlostpointercapture=c.ondblclick=null}
 },[b,small,rotate,detail])
 const glow=(b.ly&&!b.exo)||b.name==='Sun',deep=b.galaxy||/Nebula|Center|Pleiades/.test(b.name)
 return <canvas className={rotate?"rotatable":""} aria-label={b.name+' illustration'} style={{mixBlendMode:photos[b.name]?'screen':undefined,filter:glow&&!deep?'drop-shadow(0 0 '+(small?5:28)+'px #'+b.color+'99) drop-shadow(0 0 '+(small?10:62)+'px #'+b.color+'55)':undefined}} ref={ref}/>
}
export function Stars(){
 const ref=useRef()
 useEffect(()=>{
 let sky,active=true
 texture('Sky').then(src=>{if(active&&src){sky=src;paint()}})
 let frame
 function paint(){
   const c=ref.current,dpr=Math.min(2,window.devicePixelRatio||1)
   c.width=Math.round(innerWidth*dpr)
   c.height=Math.round(innerHeight*dpr)
   paintSky(c,sky)
 }
 function resize(){
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(paint)
 }
 paint();addEventListener('resize',resize)
 return()=>{active=false;cancelAnimationFrame(frame);removeEventListener('resize',resize)}
 },[])
 return <canvas aria-hidden="true" className="stars" ref={ref}/>
}
