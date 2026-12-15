import React from 'react'
import {ArrowUpRight} from 'lucide-react'
import {Body} from './art'
import {find} from './guide'
import {LunarDisk} from './Discover.jsx'
import {phaseAt} from './discover'
import Tonight from './Tonight'
import Birthday from './Birthday'
import SolarSystem from './SolarSystem'
import './experiences.css'

import {experiences} from './experienceLinks'
export function ToolPanel({panel,...props}){
 if(panel==='Tonight’s sky')return <Tonight {...props}/>
 if(panel==='Cosmic birthday')return <Birthday {...props}/>
 if(panel==='3D Solar System')return <SolarSystem {...props}/>
 return null
}
export function Experiences({show,date,A}){
 return <div className="experiences" role="region" aria-label="Interactive sky tools">
  {experiences.map(([label,Icon,tip,slug],i)=><button key={slug} onClick={()=>show(label)}>
   <div className={'toolImage '+slug} aria-hidden="true">
    {i===0?<LunarDisk p={phaseAt(date,A)}/>:i===1?
     <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="36" strokeDasharray="1 4"/>
      <path d="M24 37L43 50L49 46L55 43L68 22M43 50L34 71L72 66L55 43M24 37L68 22"/>
      {[[24,37],[43,50],[49,46],[55,43],[68,22],[34,71],[72,66]].map(([x,y])=><circle key={x} cx={x} cy={y} r="2" fill="#fff"/>)}</svg>
     :<Body b={find('Saturn')} small/>}
   </div>
   <div><small><Icon/>{['Observe','Personal','Simulate'][i]}</small><h3>{label}</h3><span>{tip}</span></div><ArrowUpRight/>
  </button>)}
 </div>
}
