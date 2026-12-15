import React,{useState} from 'react'
import {orbitPoint} from './details.js'
import {fmt} from './guide.js'

export function OrbitStudy({b}){
 const [percent,setPercent]=useState(25)
 const {ecc,frame}=b.orbit
 const {x,y,radius}=orbitPoint(b.orbit,percent/100)
 const center=b.exo?.host||(frame?(b.name==='Moon'?'Earth':'Jupiter'):'Sun')
 const distance=fmt(radius)+(frame?' km':' AU')
 return <div className="orbitStudy">
  <svg viewBox="-110 -110 220 220" role="img" aria-label={b.name+' orbit around '+center+', viewed from above its orbital plane'}>
   <circle r="102" fill="none" stroke="#8594ac44" strokeDasharray="1 6"/>
   <ellipse rx="87" ry={87*Math.sqrt(1-ecc**2)} stroke="#b3c2db91" fill="none"/>
   <line x1={87*ecc} x2={87*x} y2={87*y} stroke="#efd3a7" strokeDasharray="3 3"/>
   <circle cx={87*ecc} r="8" fill={frame?'#b9d1ff':'#ffdf9a'} style={{filter:'drop-shadow(0 0 7px #ffc78599)'}}/>
   <circle cx={87*x} cy={87*y} r="5" fill={'#'+b.color} stroke="white"/>
  </svg>
  <div><small>Orbit simulator</small>
   <h3>{distance} from {center}</h3>
   <label>Time through one orbit <output>{percent}%</output>
    <input type="range" className="slider" value={percent} min="0" max="100" aria-label="Time through one orbit" aria-valuetext={percent+' percent, '+distance+' from '+center} onChange={e=>setPercent(Number(e.target.value))}/>
   </label>
   <p className="fine">Start at the closest point and move through one orbit. This model uses a fixed ellipse. Sizes are exaggerated and the position is illustrative.</p>
  </div>
 </div>
}
