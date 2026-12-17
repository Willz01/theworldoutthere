import React,{useState,useEffect,useRef,useMemo} from 'react'
import {ArrowUpRight,Download,Share2,Stars} from 'lucide-react'
import {places} from './FieldGuide'
import {LunarDisk} from './Discover.jsx'
import {birthday,dateKey} from './observatory'
import {certificate} from './certificate'
import {fmt} from './guide'

// Read before the router rewrites the address after Stripe returns.
const returned=new URLSearchParams(location.search).get('session_id')
if(returned)try{sessionStorage.setItem('paid-session',returned)}catch{}
const session=()=>{try{return returned||sessionStorage.getItem('paid-session')}catch{return returned}}
const saved=()=>{try{return JSON.parse(sessionStorage.getItem('poster'))||{}}catch{return {}}}

export default function Birthday({date,select,skyPlace}){
 const [iso,setDate]=useState(()=>saved().iso||''),[city,setCity]=useState(()=>saved().city||(skyPlace==='Live'?'Stockholm':skyPlace))
 const [name,setName]=useState(()=>saved().name||''),[line,setLine]=useState(()=>saved().line||'')
 const [shop,setShop]=useState({}),[paid,setPaid]=useState(false),[busy,setBusy]=useState(false)
 const [error,setError]=useState(''),[file,setFile]=useState(null)
 const canvas=useRef(null)
 const today=dateKey(date)
 const info=useMemo(()=>birthday(iso,new Date(today+'T12:00'),places[city][2]),[iso,today,city])
 useEffect(()=>{try{sessionStorage.setItem('poster',JSON.stringify({iso,city,name,line}))}catch{}},[iso,city,name,line])
 useEffect(()=>{
  const id=session()
  fetch('/api/checkout').then(r=>r.json()).then(setShop).catch(()=>{})
  if(!id)return
  fetch('/api/checkout?session_id='+encodeURIComponent(id)).then(r=>r.json()).then(r=>setPaid(!!r.paid)).catch(()=>setError('We could not confirm your payment. Reload this page to try again.'))
 },[])
 async function buy(){
  setBusy(true)
  try{const r=await (await fetch('/api/checkout',{method:'POST'})).json();if(!r.url)throw 0;location.assign(r.url)}
  catch{setError('Checkout did not open. Try again.');setBusy(false)}
 }
 function printFile(){
  const c=document.createElement('canvas')
  certificate(c,info,city,places[city].slice(0,2),{name,line,print:true})
  c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='cosmic-birthday-print.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)})
 }
 useEffect(()=>{
  setFile(null)
  if(!info)return
  let dead=false,url
  certificate(canvas.current,info,city,places[city].slice(0,2),{name,line})
  canvas.current.toBlob(blob=>{
   if(dead||!blob)return
   const png=new File([blob],'cosmic-birthday.png',{type:'image/png'})
   url=URL.createObjectURL(blob)
   setFile({url,png})
  })
  return ()=>{dead=true;if(url)URL.revokeObjectURL(url)}
 },[info,city,name,line])
 async function share(){
  try{await navigator.share({files:[file.png],title:'My cosmic birthday'})}
  catch(e){if(e.name!=='AbortError')setError('Sharing is unavailable. Save the PNG instead.')}
 }
 return <div className="birthday">
  <div className="birthForm">
   <label>Birth date<input aria-label="Birth date" type="date" min="1900-01-01" max={today} value={iso} onChange={e=>{setDate(e.target.value);setError('')}}/></label>
   <label>Sky above<select value={city} onChange={e=>setCity(e.target.value)}>{Object.keys(places).map(c=><option key={c}>{c}</option>)}</select></label>
   <label>Name on the poster<input maxLength={24} value={name} onChange={e=>setName(e.target.value)} placeholder="Ada"/></label>
   <label>Your message<input maxLength={52} value={line} onChange={e=>setLine(e.target.value)} placeholder="The night everything began"/></label>
  </div>
  {!info?<div className="birthIntro">
   <div className="birthOrbit"><Stars/></div>
   <h3>What did the sky look like the night you were born?</h3>
   <p>Pick a date and city to chart the stars at 9 pm, find your birth Moon and see your age on eight planets.</p>
   {iso&&<p role="alert">Pick a real date between 1 January 1900 and today.</p>}
   <button className="pill" onClick={()=>setDate('2000-01-01')}>Try 1 January 2000</button>
   <p className="fine">Your birth date stays in this tab. The certificate includes the date and city you choose.</p>
  </div>:<div className="birthResult">
   <div>
    <canvas ref={canvas} aria-label={'Birthday sky over '+city+' at 21:00 local time, north up, east left'}/>
    <div className="cardActions">
     {file&&<a className="pill" href={file.url} download="cosmic-birthday.png"><Download/> Save PNG</a>}
     {file&&navigator.canShare?.({files:[file.png]})&&<button className="pill" onClick={share}><Share2/> Share</button>}
    </div>
    {(paid||shop.enabled)&&<div className="cardActions">
     {paid?<button className="pill" onClick={printFile}><Download/> Download print file</button>
      :<button className="pill" disabled={busy} onClick={buy}>Buy print file, {shop.price} kr</button>}
    </div>}
    {(paid||shop.enabled)&&<p className="fine">High resolution for A4 or A3, without the web address. It is a digital file; printing is not included.</p>}
    {error&&<p role="status">{error}</p>}
    <p className="fine">The certificate includes your chosen date and city. The sky chart shows the geometric horizon at 21:00 local time, even in daylight. Star positions omit proper motion.</p>
   </div>
   <div>
    <div className="birthMoon"><LunarDisk p={info.phase}/><div><small>Birth Moon</small><h3>{info.phase.name}</h3><span>{Math.round(info.phase.fraction*100)}% lit at noon UTC</span></div></div>
    <p>In {info.days.toLocaleString('en-US')} days, light has traveled <b>{fmt(info.years)} light-years</b>. The closest match in the star catalog is <button className="inlineStar" onClick={()=>select(info.nearest.name)}>{info.nearest.name} <ArrowUpRight/></button> at {fmt(info.nearest.ly)} light-years.</p>
    <small>Your age in planetary years</small>
    <div className="ageGrid">{info.ages.map(({name,age})=><div key={name}><span>{name}</span><b>{age>0&&age<.01?'<0.01':age.toFixed(2)}</b></div>)}</div>
    <p className="fine">One year equals one orbit of the Sun. Ages use elapsed calendar days and average orbital periods. Your date is never saved by the telescope.</p>
   </div>
  </div>}
 </div>
}
