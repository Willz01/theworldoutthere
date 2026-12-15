import * as A from 'astronomy-engine'
import {bodies,observe} from './sky.js'
import {find,hour} from './guide.js'
import {phaseAt} from './discover.js'

export const planets=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune']
export const day=24*hour
export const stars=bodies.filter(o=>o.stellar&&o.ly>0)
const targets=['Moon',...planets.filter(n=>n!=='Earth')].map(find)
const bright=stars.filter(o=>o.stellar.mag<=1.6)
const pad=n=>String(n).padStart(2,'0')
export const dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')

// Convert a wall-clock reading in a preview city, including its historical UTC offset.
export function localTime(iso,h,zone){
 const wall=Date.parse(iso+'T'+pad(h)+':00:00Z')
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23',minute:'numeric',second:'numeric'})
 let t=wall
 for(let i=0;i<3;i++){
  const p=Object.fromEntries(fmt.formatToParts(t).map(part=>[part.type,+part.value]))
  const delta=wall-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)
  if(delta===0)break
  t+=delta
 }
 return new Date(t)
}
export function birthday(iso,today,zone){
 if(!/^\d{4}-\d\d-\d\d$/.test(iso)||iso<'1900-01-01'||iso>dateKey(today))return null
 const noon=new Date(iso+'T12:00Z')
 if(!Number.isFinite(+noon)||noon.toISOString().slice(0,10)!==iso)return null
 const days=(Date.parse(dateKey(today)) - Date.parse(iso))/day
 const years=days/365.25
 const nearest=stars.reduce((pick,s)=>Math.abs(s.ly-years)<Math.abs(pick.ly-years)?s:pick)
 return {days,years,nearest,noon,phase:phaseAt(noon,A),evening:localTime(iso,21,zone),
  ages:planets.map(name=>({name,age:days/A.PlanetOrbitalPeriod(name)}))}
}

export function nightPlan(date,pos){
 // Take the remaining night before dawn, or the next evening after local sunrise.
 const samples=Array.from({length:97},(_,i)=>{
  const at=new Date(+date+i*hour/4)
  return {at,sun:observe(find('Sun'),at,pos,A).alt}
 })
 let start=samples.findIndex(row=>row.sun<=-6)
 if(start<0||start>96)return null
 let end=start
 while(end+1<samples.length&&samples[end+1].sun<=-6)end++
 const times=samples.slice(start,end+1)
 const dark=times.filter(row=>row.sun<=-12)
 const window=dark.length?dark:times
 function rank(list){
  return list.map(body=>{
   let best=null
   for(const {at} of window){
    const p=observe(body,at,pos,A)
    if(!best||p.alt>best.alt)best={body,at,...p}
   }
   return best
  }).filter(r=>r.alt>=5).sort((a,b)=>b.alt-a.alt)
 }
 return {first:window[0].at,last:window.at(-1).at,twilight:!dark.length,
  planets:rank(targets),stars:rank(bright).slice(0,8),phase:phaseAt(window[0].at,A)}
}
export function events(date,pos){
 const phases=[]
 let q=A.SearchMoonQuarter(date)
 for(let i=0;i<4;i++){
  phases.push({label:['New moon','First quarter','Full moon','Last quarter'][q.quarter],at:q.time.date})
  q=A.NextMoonQuarter(q)
 }
 const lunar=A.SearchLunarEclipse(date)
 const moon=observe(find('Moon'),lunar.peak.date,pos,A)
 const solar=A.SearchLocalSolarEclipse(date,new A.Observer(...pos,0))
 return [...phases,
  {label:lunar.kind+' lunar eclipse',at:lunar.peak.date,note:'Global peak · Moon '+(moon.alt>0?'above':'below')+' your horizon'},
  {label:solar.kind+' solar eclipse',at:solar.peak.time.date,note:solar.peak.altitude>0?'Local peak':'Local peak below horizon · part of event visible'}
 ].sort((a,b)=>a.at-b.at)
}

const rotation=A.Rotation_EQJ_ECL()
export function position(name,date){
 const {x,y,z}=A.RotateVector(rotation,A.HelioVector(name,date))
 return {x,y,z,d:Math.hypot(x,y,z)}
}
// One sampled revolution per planet. Rebuild around the requested date when jumping in time.
export function orbitTracks(date){
 return planets.map(name=>{
  const period=A.PlanetOrbitalPeriod(name)*day
  return Array.from({length:181},(_,i)=>position(name,new Date(+date+period*(i/180-.5))))
 })
}
export function project(p,angle,tilt,linear){
 const scale=linear?1/31:Math.log1p(5*p.d)/(p.d||1)/Math.log1p(5*31)
 const u=p.x*Math.cos(angle)-p.y*Math.sin(angle)
 const v=p.x*Math.sin(angle)+p.y*Math.cos(angle)
 return {x:u*scale,y:-(v*Math.sin(tilt)+p.z*Math.cos(tilt))*scale,z:(p.z*Math.sin(tilt)-v*Math.cos(tilt))*scale}
}

// IMO working list (2026, Table 5). Annual maxima use approximate J2000 solar longitudes.
const showers=[['Quadrantids',283.15],['April Lyrids',32.32],['Eta Aquariids',45.5],
 ['Perseids',140],['Orionids',208],['Leonids',235.27],['Geminids',262.2]]
export function meteorPeaks(date){
 function longitude(t){
  const {x,y}=position('Earth',new Date(t))
  return 180+Math.atan2(y,x)*180/Math.PI
 }
 const start=+date
 const base=longitude(start)
 return showers.map(([label,angle])=>{
  let t=start+((angle-base+360)%360)*day/360*365.25
  for(let i=0;i<4;i++)t+=((angle-longitude(t)+540)%360-180)*day
  return {label,at:new Date(t),note:'Meteor shower · approximate annual peak',approx:true}
 }).sort((a,b)=>a.at-b.at).slice(0,2)
}
