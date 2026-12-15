import React,{useEffect,useMemo,useRef,useState} from 'react'
import {ArrowUpRight,Pause,Play,Plus,Minus,RotateCcw} from 'lucide-react'
import {Body,Stars} from './art'
import {find,fmt} from './guide'
import {planets,orbitTracks,position,project,day} from './observatory'

const names=['Sun',...planets]
const sizes=[62,18,23,23,19,44,41,29,28]
function defaultView(){
 return window.innerWidth<650?{angle:.23,tilt:1.04,zoom:1}:{angle:-.46,tilt:.64,zoom:1}
}
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
const first=Date.UTC(1900,0,1),last=Date.UTC(2100,11,31)
function Camera({children,view,move,measure}){
 const frame=useRef(),touch=useRef(new Map()),dragged=useRef(false)
 function zoom(k){move(v=>({...v,zoom:clamp(v.zoom*k,.65,48)}))}
 useEffect(()=>{
  const el=frame.current
  const resize=new ResizeObserver(([e])=>measure({w:e.contentRect.width,h:e.contentRect.height}))
  resize.observe(el)
  function wheel(e){e.preventDefault();zoom(Math.exp(-e.deltaY*.002))}
  el.addEventListener('wheel',wheel,{passive:false})
  return ()=>{resize.disconnect();el.removeEventListener('wheel',wheel)}
 },[])
 function down(e){
  if(e.target.closest('.cameraKeys')||e.button!==0)return
  if(!touch.current.size)dragged.current=false
  touch.current.set(e.pointerId,[e.clientX,e.clientY])
  e.target.setPointerCapture(e.pointerId)
 }
 function drag(e){
  const map=touch.current,from=map.get(e.pointerId)
  if(!from)return
  const x=e.clientX,y=e.clientY,dx=x-from[0],dy=y-from[1]
  if(!dragged.current&&Math.hypot(dx,dy)<3)return
  dragged.current=true
  if(map.size===2){
   const [,other]=[...map].find(([id])=>id!==e.pointerId)
   const distance=(x,y)=>Math.hypot(x-other[0],y-other[1])
   zoom(distance(x,y)/Math.max(1,distance(...from)))
  }else move(v=>({...v,angle:v.angle+dx*.008,tilt:clamp(v.tilt-dy*.008,-1.57,1.57)}))
  map.set(e.pointerId,[x,y])
 }
 function up(e){touch.current.delete(e.pointerId)}
 function key(e){
  if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.4:1/1.4)
  else if(e.key.startsWith('Arrow')){
   const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
   const dy=Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown')
   move(v=>({...v,angle:v.angle+dx*.13,tilt:clamp(v.tilt+dy*.13,-1.57,1.57)}))
  }else return
  e.preventDefault()
 }
 return <div ref={frame} className="spaceView" tabIndex={0} role="group" aria-label="Orbit view. Arrow keys rotate, plus and minus zoom." onKeyDown={key}
   onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up}
   onClickCapture={e=>{if(e.detail&&dragged.current&&!e.target.closest('.cameraKeys'))e.stopPropagation()}}>
   <Stars/>{children}
   <div className="cameraKeys">
    <button aria-label="Zoom into orbits" onClick={()=>zoom(1.5)}><Plus/></button>
    <output>{+view.zoom.toFixed(1)}×</output>
    <button aria-label="Zoom out of orbits" onClick={()=>zoom(1/1.5)}><Minus/></button>
    <button aria-label="Reset camera" onClick={()=>move(defaultView())}><RotateCcw/></button>
   </div>
 </div>
}
function Scene({at,tracks,focus,choose,linear}){
 const [view,move]=useState(defaultView),[{w,h},measure]=useState({w:720,h:420})
 const {angle,tilt,zoom}=view
 const radius=Math.min(w*.446,h*.45/Math.max(.5,Math.abs(Math.sin(tilt))))
 const scale=radius*zoom
 const paths=useMemo(()=>tracks.map(path=>path.map((pt,i)=>{
  const {x,y}=project(pt,angle,tilt,linear)
  return (i?'L':'M')+(x*radius).toFixed(2)+' '+(y*radius).toFixed(2)
 }).join('')), [tracks,angle,tilt,radius,linear])
 const points=names.map((name,i)=>{
  const p=project(position(name,at),angle,tilt,linear)
  return {...p,name,size:sizes[i]*Math.min(1,w/540+.14)*Math.min(2,Math.sqrt(zoom))}
 })
 const target=points.find(p=>p.name===focus)
 // Zoom toward the selected body, keeping its position continuous at 1x.
 const x0=w/2-target.x*radius*(zoom-1),y0=h/2-target.y*radius*(zoom-1)
 const items=points.map(p=>({...p,x:x0+p.x*scale,y:y0+p.y*scale})).sort((a,b)=>a.z-b.z)
 const occupied=items.map(p=>[p.x,p.y,p.size/2,p.size/2])
 for(const p of [items.find(p=>p.name===focus),...items.filter(p=>p.name!==focus)]){
  const width=p.name.length*3.8+5
  for(const sign of [1,-1]){
   const y=p.y+sign*(p.size/2+13)
   if(p.x-width<0||p.x+width>w||y<9||y>h-9||occupied.some(([x1,y1,dx,dy])=>Math.abs(p.x-x1)<dx+width&&Math.abs(y-y1)<dy+9))continue
   p.label=y-p.y;occupied.push([p.x,y,width,10]);break
  }
 }
 return <Camera {...{view,move,measure}}>
   <svg className="orbitPaths" aria-hidden="true"><g transform={'translate('+x0+' '+y0+') scale('+zoom+')'}>
    {paths.map((d,i)=><path key={i} d={d} fill="none" stroke={focus===planets[i]?'#ffcd85':'#a0badd66'} vectorEffect="non-scaling-stroke" strokeWidth={focus===planets[i]?1.5:1}/>)}
   </g></svg>
   {items.map(p=><button key={p.name} aria-label={'Select '+p.name} className={'spaceBody '+p.name}
     style={{left:p.x,top:p.y,width:p.size,height:p.size}} aria-pressed={p.name===focus} onClick={()=>choose(p.name)}>
     <Body b={find(p.name)} small/>{p.label&&<span style={{top:'calc(50% + '+p.label+'px)'}}>{p.name}</span>}
   </button>)}
 </Camera>
}

export default function SolarSystem({date,b,select,show}){
 const [at,setAt]=useState(()=>new Date(date)),[speed,rate]=useState(12),[running,play]=useState(false)
 const [linear,setLinear]=useState(false),[focus,choose]=useState(names.includes(b.name)?b.name:'Earth')
 const [epoch,resetTracks]=useState(date)
 const paths=useMemo(()=>orbitTracks(epoch),[epoch])
 useEffect(()=>{
  if(!running)return
  let previous=performance.now()
  const timer=setInterval(()=>{
   const now=performance.now(),dt=Math.min(.25,(now-previous)/1000)
   previous=now
   setAt(old=>new Date(clamp(+old+speed*dt*day,first,last)))
  },50)
  return ()=>clearInterval(timer)
 },[running,speed])
 useEffect(()=>{
  if(+at===last||+at===first)play(false)
  if(Math.abs(at-epoch)>365*day)resetTracks(at)
 },[at,epoch])
 function go(d){play(false);setAt(d);resetTracks(d)}
 const body=find(focus)
 return <div className="system">
  <div className="systemBar">
   <label>UTC <input aria-label="Simulation date UTC" type="date" min="1900-01-01" max="2100-12-31" value={at.toISOString().slice(0,10)} onChange={e=>{
    if(e.target.value&&e.target.validity.valid)go(new Date(e.target.value+'T00:00Z'))
   }}/></label>
   <button className="pill" onClick={()=>go(new Date())}>Now</button>
   <select aria-label="Orbit spacing" value={linear?'linear':'compact'} onChange={e=>setLinear(e.target.value==='linear')}><option value="compact">Compact orbits</option><option value="linear">True distances</option></select>
  </div>
  <Scene at={at} tracks={paths} {...{focus,choose,linear}}/>
  <div className="systemBar">
   <button className="round runTime" aria-label={running?'Pause orbits':'Play orbits'} onClick={()=>play(!running)}>{running?<Pause/>:<Play/>}</button>
   <select aria-label="Simulation speed" value={speed} onChange={e=>rate(+e.target.value)}>
    {[-30,-1,1,12,30,120].map(v=><option key={v} value={v}>{v} {Math.abs(v)===1?'day':'days'} / sec</option>)}
   </select>
   <select aria-label="Focus on" value={focus} onChange={e=>choose(e.target.value)}>{names.map(n=><option key={n}>{n}</option>)}</select>
  </div>
  <div className="systemFacts"><div><small>{body.type}</small><h3>{focus}</h3></div>
   <div>{focus==='Sun'?'Center of the model':fmt(position(focus,at).d)+' AU from the Sun'}<span>{focus==='Sun'?'1,392,700 km across':body.period+' per orbit'}</span></div>
   <button className="pill" onClick={()=>focus==='Earth'?show('Sky map'):select(focus)}>{focus==='Earth'?'Sky map':'Explore'} <ArrowUpRight/></button>
  </div>
  <p className="fine">Drag to rotate and tilt. Select a world, then pinch or scroll to zoom toward it. Planet sizes are exaggerated. Compact view compresses distances logarithmically. The true-distance view uses a linear scale. Each path shows one orbit.</p>
 </div>
}
