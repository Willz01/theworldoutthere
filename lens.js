import {useEffect,useRef,useState} from 'react'

const clamp=(v,n)=>Math.max(-n,Math.min(n,v))
export function lensAt(old,ratio,x,y,width,height,dx=0,dy=0){
 const z=Math.max(.5,Math.min(8,ratio))
 if(z<=1)return {z,x:0,y:0}
 const k=z/old.z
 return {z,x:clamp(x-(x-old.x)*k+dx,width*.30*Math.max(0,z-1)),y:clamp(y-(y-old.y)*k+dy,height*.45*Math.max(0,z-1))}
}

const zero={z:1,x:0,y:0}
export function useLens(){
 const scene=useRef(null),view=useRef(zero),[lens,set]=useState(zero)
 function adjust(z,x=0,y=0,dx=0,dy=0){
   const el=scene.current
   view.current=lensAt(view.current,z,x,y,el.clientWidth,el.clientHeight,dx,dy)
   set(view.current)
 }
 function setZoom(z){adjust(typeof z==='function'?z(view.current.z):z)}
 useEffect(()=>{
   const el=scene.current,points=new Map()
   let tap=null,lastTap=null,gesture=1
   const xy=e=>{
     const r=el.getBoundingClientRect()
     return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}
   }
   function wheel(e){
     e.preventDefault()
     const {x,y}=xy(e)
     adjust(view.current.z*Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1)*(e.ctrlKey?.012:.0025),.38)),x,y)
   }
   function down(e){
     if(e.button!==0)return
     if(!points.size)tap={...xy(e),time:e.timeStamp}
     points.set(e.pointerId,xy(e))
     if(points.size>1||view.current.z>1){
       if(points.size>1)tap=null
       for(const key of points.keys())if(!el.hasPointerCapture(key))el.setPointerCapture(key)
       e.stopPropagation()
     }
   }
   function move(e){
     const old=points.get(e.pointerId)
     if(!old)return
     const pos=xy(e)
     points.set(e.pointerId,pos)
     if(tap&&Math.hypot(pos.x-tap.x,pos.y-tap.y)>6)tap=null
     if(points.size>1){
       const other=[...points].find(([id])=>id!==e.pointerId)[1]
       const gap=p=>Math.max(4,Math.hypot(p.x-other.x,p.y-other.y))
       adjust(view.current.z*gap(pos)/gap(old),(other.x+old.x)/2,(other.y+old.y)/2,(pos.x-old.x)/2,(pos.y-old.y)/2)
       e.stopPropagation()
     }else if(view.current.z>1){
       adjust(view.current.z,0,0,pos.x-old.x,pos.y-old.y)
       e.stopPropagation()
     }
   }
   function end(e){
     if(!points.delete(e.pointerId))return
     if(e.type==='pointerup'&&tap&&e.timeStamp-tap.time<350){
       if(lastTap&&e.timeStamp-lastTap.time<380&&Math.hypot(lastTap.x-tap.x,lastTap.y-tap.y)<24){
         adjust(view.current.z>1?1:2.5,tap.x,tap.y);lastTap=null
       }else lastTap=tap
     }
     tap=null
   }
   const listeners={wheel,pointerdown:down,pointermove:move,
     gesturestart:e=>{e.preventDefault();gesture=view.current.z},
     gesturechange:e=>{e.preventDefault();if(points.size<2)adjust(gesture*e.scale)}}
   for(const [name,fn] of Object.entries(listeners))el.addEventListener(name,fn,{capture:true,passive:false})
   window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true)
   return ()=>{
     for(const [name,fn] of Object.entries(listeners))el.removeEventListener(name,fn,true)
     window.removeEventListener('pointerup',end,true);window.removeEventListener('pointercancel',end,true)
   }
 },[])
 return {scene,zoom:lens.z,pan:lens.x+'px '+lens.y+'px',setZoom}
}
