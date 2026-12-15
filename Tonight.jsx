import React,{useState,useMemo} from 'react'
import {ArrowUpRight,CalendarDays,Compass} from 'lucide-react'
import {PlacePicker,useSkyPlace} from './FieldGuide'
import {events,nightPlan,meteorPeaks} from './observatory'
import {LunarDisk} from './Discover.jsx'
import {Body} from './art'
import {dir,stamp,hour} from './guide'

export default function Tonight({date,loc,skyPlace,select,track,...picker}){
 const {here,city,pos,zone}=useSkyPlace(loc,skyPlace)
 const [tab,change]=useState('Solar System')
 const plan=useMemo(()=>nightPlan(date,pos),[date,pos])
 const calendar=useMemo(()=>[...events(date,pos),...meteorPeaks(date)].sort((a,b)=>a.at-b.at),[date,pos])
 const rows=plan&&(tab==='Solar System'?plan.planets:plan.stars)
 const time=d=>d.toLocaleTimeString('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit'})
 return <div className="nightPlan">
  <PlacePicker {...{here,city,loc,...picker}}/>
  {plan?<div className="nightHero">
    <LunarDisk p={plan.phase}/>
    <div><small>{here?'Local sky':city} · {plan.twilight?'Twilight':'Observing window'}</small>
     <h3>{stamp(plan.first,zone)} – {stamp(plan.last,zone)}</h3>
     <span>{plan.phase.name} · {Math.round(plan.phase.fraction*100)}% lit</span>
    </div>
  </div>:<p>The Sun stays above −6° for the next 24 hours here. Try a different city for a darker sky.</p>}
  {plan&&<>
   <div className="nightTabs">{['Solar System','Bright stars'].map(label=><button key={label} aria-pressed={tab===label} onClick={()=>change(label)}>{label}</button>)}</div>
   <div className="nightList">
    {rows.map(({body,alt,az,at})=><div key={body.name} className="nightTarget">
     <button onClick={()=>select(body.name)}><Body b={body} small/><span>{body.name}<ArrowUpRight/></span></button>
     <div><b>{time(at)}</b><span>{Math.round(alt)}° high · {dir(az)}</span></div>
     <button className="round" title={'Map '+body.name} aria-label={'Map '+body.name+' at '+time(at)} onClick={()=>track(body.name,Math.round((at-date)*4/hour))}><Compass/></button>
    </div>)}
    {!rows.length&&<p>No targets in this group rise above 5° during the window.</p>}
   </div>
   <p className="fine">Each time marks the highest point sampled every 15 minutes while the Sun is below {plan.twilight?'−6°':'−12°'}. Tap the compass to see that moment on the map. Clouds, glare and terrain can limit visibility. Uranus and Neptune are best viewed with optics.</p>
  </>}
  <small><CalendarDays/> Coming up · {here?'local time':city}</small>
  <div className="nightEvents">{calendar.map(({at,label,note,approx})=><div key={label}>
   <div><b>{label}</b>{note&&<span>{note}</span>}</div>
   <time dateTime={at.toISOString()}>{at.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:zone})}{!approx&&' · '+time(at)}</time>
  </div>)}</div>
  <p className="fine">Meteor dates use the <a href="https://www.imo.net/files/meteor-shower/cal2026.pdf#page=25" target="_blank" rel="noreferrer">IMO shower calendar</a> as a seasonal guide. Rates and local visibility vary. Never look at the Sun through unfiltered optics.</p>
 </div>
}
