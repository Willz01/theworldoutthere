import React,{useState,useMemo,useRef,useEffect} from 'react'
import {Search,ArrowUpRight,Bookmark,Copy,Check,BookOpen,ChevronLeft,Ruler,Sparkles,Telescope,X,Clock3,LocateFixed,ChevronRight,ArrowLeftRight,Compass,Orbit} from 'lucide-react'
import {connections} from './atlas'
import {lookup,catalogRows} from './search'
import {featured,bodies,AU,LY,observe} from './sky'
import {jovianOffset,compareMeasures,dir,stamp,fmt,duration,earth,find,group,groups,fixed,stories,physics,separation,forecast,crossing,hour,phase} from './guide'
import {Body} from './art'
import {photos,jovianMaps,modelSource} from './assets'
import {OrbitStudy} from './OrbitStudy'
import {fieldData,measurements} from './details'

export const places={
 Stockholm:[59.33,18.07,'Europe/Stockholm'],Uyo:[5.04,7.93,'Africa/Lagos'],Lagos:[6.52,3.38,'Africa/Lagos'],
 London:[51.51,-.13,'Europe/London'],'New York':[40.71,-74.01,'America/New_York'],Sydney:[-33.87,151.21,'Australia/Sydney'],
 Tokyo:[35.68,139.69,'Asia/Tokyo'],'Cape Town':[-33.92,18.42,'Africa/Johannesburg'],Singapore:[1.29,103.85,'Asia/Singapore']
}
const magnitude=(b,A,date)=>phase(b,A,date)?.mag||fixed[b.name]?.[3]
const numbers=(b,km)=>b.galaxy?fmt(b.ly/1e6)+' Mly':b.ly?fmt(km/LY)+' ly':km>1e6?fmt(km/AU)+' AU':fmt(km)+' km'
export const slug=n=>encodeURIComponent(n.toLowerCase().replaceAll('’','').replaceAll(' ','-'))
export function linked(){return bodies.find(b=>slug(b.name)===window.location.hash.slice(1))?.name||'Saturn'}
export function CopyLink({b}){
 const [saved,set]=useState(false)
 const url=location.origin+location.pathname+'#'+slug(b.name)
 useEffect(()=>{if(saved){const t=setTimeout(()=>set(false),2300);return()=>clearTimeout(t)}},[saved])
 return <button className="round" title="Copy object link" aria-label="Copy object link" onClick={async()=>{
   try{await navigator.clipboard.writeText(url);set(true)}catch{window.prompt('Copy the link to '+b.name,url)}
 }}>{saved?<Check/>:<Copy/>}{saved&&<span className="toast" role="status">Link copied</span>}</button>
}

function Pairs({rows}){
 return <dl className="pairs">{Object.entries(rows).filter(([,v])=>v!==undefined&&v!==null&&v!==false&&v!=='').map(([key,v])=><div key={key}><dt>{key}</dt><dd>{v}</dd></div>)}</dl>
}
function Credit({b}){
 if(b.exo)return <details className="sources"><summary>NASA Exoplanet Archive &amp; estimates</summary>
  <p>Planetary Systems Composite Parameters, NASA Exoplanet Archive at Caltech/IPAC. The archive combines publications and some calculated values. Radius and mass may be inferred from each other. Equilibrium temperature is a model estimate, distinct from a measured surface temperature.</p>
  <p>The host system supplies the distance and coordinates. Colors and surface features are illustrative. The reported orbit can include assumed parameters.</p>
  <a href={'https://exoplanetarchive.ipac.caltech.edu/overview/'+encodeURIComponent(b.name)} target="_blank" rel="noreferrer">NASA · {b.name} ↗</a></details>
 if(b.galaxy)return <details className="sources"><summary>Image credits &amp; catalog data</summary>
 <Reference b={b}/><p>{b.credit}. Cropped and vignetted for the telescope.</p>
 <a href={'https://esahubble.org/images/'+b.image+'/'} target="_blank" rel="noreferrer">ESA/Hubble image ↗</a>
 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0 ↗</a>
 <p>Distances and visual magnitudes use NASA’s Messier catalog and may vary by measurement method. Angular extents are approximate. These images may show only part of the galaxy.</p>
 <a href={b.source} target="_blank" rel="noreferrer">NASA · Messier {b.m} ↗</a>
 <a href={'https://simbad.cds.unistra.fr/simbad/sim-id?Ident=M'+b.m} target="_blank" rel="noreferrer">SIMBAD ↗</a></details>
 const id=photos[b.name]
 const source=b.ly?'https://simbad.cds.unistra.fr/simbad/sim-id?Ident='+encodeURIComponent(b.stellar?.hip?'HIP '+b.stellar.hip:b.name==='Galactic Center'?'Sgr A*':b.name==='Helix Nebula'?'NGC 7293':b.name):b.type==='Moon of Jupiter'?'https://science.nasa.gov/jupiter/jupiter-moons/'+slug(b.name)+'/':'https://science.nasa.gov/'+slug(b.name)+'/facts/'
 return <details className="sources"><summary>Sources & accuracy</summary>
 <Reference b={b}/><p>Rounded values. Stellar distances and physical sizes are estimates. Temperatures refer to the surface, photosphere or upper atmosphere. Giant planets have no solid surface. The close-up uses illustrative light, orientation and scale.</p>
 <a href={source} target="_blank" rel="noreferrer">{b.ly?'SIMBAD catalog':'NASA Science'} ↗</a>
 {!b.ly&&<a href={group(b)==='Moons'?'https://ssd.jpl.nasa.gov/sats/phys_par/':'https://ssd.jpl.nasa.gov/planets/phys_par.html'} target="_blank" rel="noreferrer">JPL physical data ↗</a>}
 <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">Astronomy Engine ↗</a>
 {jovianMaps[b.name]?<p>Surface map from the <a href={modelSource(b.name)} target="_blank" rel="noreferrer">NASA VTAD {b.name} 3D model ↗</a>. The telescope renders the globe with simulated sunlight.</p>:
 <p>Solar System maps adapted from <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">Solar System Scope</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Other stars are artist’s impressions.</p>}
 {id&&<p><a href={'https://images.nasa.gov/details/PIA'+id} target="_blank" rel="noreferrer">NASA · PIA{id} ↗</a> {b.name==='Crab Nebula'?'NASA, ESA, G. Dubner and collaborators, VLA, Chandra, Spitzer, XMM-Newton and Hubble.':'NASA/JPL, Caltech and DLR.'}</p>}
 </details>
}
function LunarCycle({A,date}){
 const phases=useMemo(()=>[0,90,180,270].map((angle,i)=>({
   name:['New moon','First quarter','Full moon','Last quarter'][i],
   time:A.SearchMoonPhase(angle,date,32)?.date,i
 })).filter(p=>p.time).sort((a,b)=>a.time-b.time),[A,date])
 return <div className="moonPanel">
 <h3>Next lunar phases</h3>
 {phases.map(({name,time,i})=><div key={i} className="moonEvent">
 <svg viewBox="-12 -12 24 24" aria-hidden="true">
 <circle r="10" stroke="#847969" fill={i===2?'#f7e6cb':'#1c202c'}/>
 {i%2===1&&<path d={'M0 -10A10 10 0 0 '+(i===1?1:0)+' 0 10Z'} fill="#f7e6cb"/>}
 </svg>{name}<time dateTime={time.toISOString()}>{time.toLocaleString('en-GB',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</time></div>)}
 <div className="fine">Device time · Phase icons use a northern view.</div></div>
}

function MoonTracker({date,A,loc,select,b}){
 const [step,move]=useState(0)
 const at=new Date(+date+step*hour/2),center=observe(find('Jupiter'),at,loc,A)
 const moons=featured.filter(o=>o.type==='Moon of Jupiter').map(o=>({...o,...jovianOffset(center,observe(o,at,loc,A))}))
 return <div className="moonPanel">
 <h3>Jupiter’s four largest moons</h3>
 <div className="row meta"><strong>{stamp(at)} · local</strong><button className="pill" onClick={()=>move(0)}>Now</button></div>
 <svg className="jovian" viewBox="-240 -112 480 224" role="img" aria-label="Apparent positions of Jupiter’s moons with north up and east left">
 <path d="M-210 0H210M0 -84V84" stroke="#ffffff26" strokeDasharray="3 5"/>
 <text y="-91">N</text><text x="-226" y="5">E</text><text x="226" y="5">W</text>
 <circle r="8" fill="#edc19a"/><path d="M-7 -3H7M-7 3H7" stroke="#915041" strokeWidth="2"/>
 {moons.map((m,i)=>{
   const x=m.x*8,y=m.y*8,tx=(i-1.5)*112,ty=i%2?92:-72
   return <g key={m.name}>
    <path d={`M${x} ${y} L${tx} ${ty+(i%2?-15:6)}`} stroke={'#'+m.color} opacity=".45"/>
    <circle cx={x} cy={y} r={m.name===b.name?5:3.5} fill={'#'+m.color} stroke="#141414"/>
    <text x={tx} y={ty} style={{fill:'#'+m.color}}>{m.name}</text>
   </g>
 })}
 </svg>
 <div className="row fine"><span>Now</span><span>+12 h</span><span>+24 h</span></div>
 <input className="slider" aria-label="Jupiter moon forecast" aria-valuetext={stamp(at)} type="range" min="0" max="48" value={step} onChange={e=>move(+e.target.value)}/>
 <p className="fine">Move forward in half-hour steps. North is up and east is left. Dots are enlarged. The angles below measure separation from Jupiter’s center in arcminutes. Eclipses and occultations are not modeled.</p>
 <div className="moonLinks">{moons.map(m=><button key={m.name} onClick={()=>select(m.name)}>{m.name} · {m.arcmin.toFixed(2)}′ <ArrowUpRight/></button>)}</div>
 </div>
}

export function useSkyPlace(loc,skyPlace){
 const here=skyPlace==='Live'&&!!loc
 const city=skyPlace==='Live'?'Stockholm':skyPlace
 const pos=useMemo(()=>here?loc:places[city].slice(0,2),[here,loc,city])
 return {here,city,pos,zone:here?undefined:places[city][2]}
}

export function PlacePicker({here,loc,city,setSkyPlace,requestLocation,finding,msg}){
 return <>
  <div className="row preview">
   <select aria-label="Preview city" value={here?'Live':city} onChange={e=>setSkyPlace(e.target.value)}>
    {loc&&<option value="Live">My location</option>}{Object.keys(places).map(c=><option key={c}>{c}</option>)}
   </select>
   <button className="pill" disabled={finding||here} onClick={()=>{setSkyPlace('Live');if(!loc)requestLocation()}}><LocateFixed/>{here?'Live location':finding?'Locating…':'Use my location'}</button>
  </div>
  {!loc&&msg&&<p role="status">{msg}</p>}
 </>
}

function Observing({b,date,A,loc,show,select,skyPlace,...picker}){
 const {here,city,pos,zone}=useSkyPlace(loc,skyPlace)
 const [offset,change]=useState(0)
 const rows=useMemo(()=>forecast(b,date,pos,A),[b,date,pos,A])
 const at=rows[offset].at
 const {ra,dec,alt,az}=observe(b,at,pos,A)
 const light=phase(b,A,at)
 const n=b.name
 return <>
  <div className="guideColumns viewing">
   <div>
    <h3>{n==='Sun'?'Solar observing':n==='Galactic Center'?'Looking toward the center':'How to spot '+(n==='Moon'?'the ':'')+n}</h3>
    <p className={n==='Sun'?'warning':''}>{stories[n][2]}</p>
    <div className="viewTime"><Clock3/>{stamp(at,zone)} · {here?'device time':city}</div>
    <Pairs rows={{'Right ascension':(ra/15).toFixed(3)+' h',Declination:dec.toFixed(2)+'°',[b.exo?'Host magnitude':'Visual magnitude']:magnitude(b,A,at),'Illuminated disk':light?.fraction,'Lunar phase':light?.moon,'Altitude':alt.toFixed(1)+'°','Azimuth':az.toFixed(1)+'° '+dir(az)}}/>
    <button className="pill" onClick={()=>show('Sky map',offset)}><Compass/>Find in the sky</button>
   </div>
   <div className="guideForecast">
    <small>{here?'Your sky':'City preview'}</small>
    <PlacePicker {...{here,city,loc,...picker}}/>
    <div className="row meta"><strong>{stamp(at,zone)} · {daylight(rows[offset].sun)}</strong><button className="pill" onClick={()=>change(0)}>Now</button></div>
    <input className="slider" type="range" min="0" max="96" value={offset} aria-label="Observing time" aria-valuetext={stamp(at,zone)} onChange={e=>change(+e.target.value)}/>
    <Altitude rows={rows} value={offset} change={change} zone={zone}/>
    <div className="fine forecastNote">Estimated every 15 minutes. Dark windows require the Sun below −12°. Weather, glare and terrain can affect visibility.</div>
   </div>
  </div>
  {A?.SearchMoonPhase&&n==='Moon'&&<LunarCycle A={A} date={date}/>}
  {A?.JupiterMoons&&(n==='Jupiter'||b.type==='Moon of Jupiter')&&<MoonTracker {...{A,date,b,loc,select}}/>}
 </>
}

const guideTabs=[['Overview',BookOpen],['Numbers',Ruler],['Observing',Telescope]]

export function Profile(props){
 const {b,date,A,loc,toggle,fav,show,close,path,browse}=props
 const n=b.name,s=fixed[n],story=stories[n]
 const {km}=observe(b,date,loc,A)
 const {range,light,overview,distance,properties}=fieldData(b,km,magnitude(b,A,date))
 const [tab,set]=useState('Overview')
 const tabs=useRef(null)
 const moon=n==='Moon',jovian=n==='Jupiter'||b.type==='Moon of Jupiter'
 function openTab(label,jumpToMoons=false){
  set(label)
  const bar=tabs.current,dialog=bar.closest('dialog')
  if(jumpToMoons){
   requestAnimationFrame(()=>{
    const panel=dialog.querySelector('.moonPanel')
    if(!panel||!bar.isConnected)return
    panel.tabIndex=-1
    panel.focus({preventScroll:true})
    panel.scrollIntoView({block:'start',behavior:'instant'})
   })
  }else if(dialog.scrollTop>0){
   // Keep the new section immediately below the pinned controls.
   requestAnimationFrame(()=>{
    if(bar.isConnected)dialog.scrollTop=bar.previousElementSibling.offsetHeight
   })
  }
 }
 function cycle(step){
   set('Overview')
   browse(step)
 }
 return <div className="fieldGuide" style={{'--tint':'#'+b.color}}>
  <div className="guideToolbar">
   <div className="guideStepper">
    <button title={'Previous · '+path.at(-1)} aria-label={'Previous details · '+path.at(-1)} onClick={()=>cycle(-1)}><ChevronLeft/></button>
    <span><b>{String(path.index+1).padStart(2,'0')}</b> / {String(path.names.length).padStart(2,'0')}</span>
    <button title={'Next · '+path.at(1)} aria-label={'Next details · '+path.at(1)} onClick={()=>cycle(1)}><ChevronRight/></button>
   </div>
   <div className="guideTools">
    <button className="guideSave" aria-pressed={fav} onClick={toggle} title={fav?'Remove from saved':'Save object'}><Bookmark fill={fav?'currentColor':'none'}/>{fav?'Saved':'Save'}</button>
    <CopyLink key={n} b={b}/>
    <button aria-label="Close" onClick={close}><X/></button>
   </div>
  </div>
  <div className="guideHero" key={n}>
   <div className={b.galaxy||group(b)==='Deep sky'?'guideArt deep':'guideArt'} aria-hidden="true"><i/><Body b={b} small detail/></div>
   <div className="guideIntro">
    <small>{b.type} <span>·</span> {b.exo?b.exo.host:b.galaxy?'M'+b.m:b.ly?s[1]:'Solar System'}</small>
    <h2 aria-live="polite" className={n.length>9?'long':''}>{n}</h2>
    <p>{b.info}</p>
   </div>
   <div className="guideMetrics">
    <div><small><Orbit/>{b.exo?'System distance':loc?'Distance from you':'Distance from Earth'}</small><strong>{range}</strong></div>
    <div><small><Clock3/>Light travel time</small><strong>{light}</strong></div>
   </div>
  </div>
  <div className="guideTabs" ref={tabs} role="group" aria-label="Detail sections">
   {guideTabs.map(([label,Icon])=><button key={label} data-tab={label} aria-pressed={tab===label} onClick={()=>openTab(label)}><Icon/>{label}</button>)}
  </div>
  <div className="guidePage" key={n+tab} role="region" aria-label={tab}>
   {tab==='Overview'&&<div className="guideColumns">
    <div className="guideStory">
     <h3>{story[0]}</h3><p>{story[1]}</p>
     <div className="guideNote"><Sparkles/>{story[3]}</div>
     {((moon&&A?.SearchMoonPhase)||(jovian&&A?.JupiterMoons))&&<button className="pill" onClick={()=>openTab('Observing',true)}><Clock3/>{moon?'Upcoming lunar phases':'Track Jupiter’s moons'}</button>}
    </div>
    <div className="guideFacts"><small>At a glance</small><Pairs rows={overview}/></div>
   </div>}
   {tab==='Overview'&&<Related b={b} select={props.select}/>}
   {tab==='Numbers'&&<>
    <div className="guideColumns">
     <div><h3>Distance &amp; appearance</h3><Pairs rows={distance}/></div>
     <div><h3>{b.size?'Physical properties':'Catalog details'}</h3>
      <Pairs rows={b.size?properties:{...overview,...properties}}/>
     </div>
    </div>
    {b.orbit?.ecc!=null&&<OrbitStudy b={b}/>}
    <div className="guideColumns extraData">{measurements(b).map(([title,data])=><div key={title}><h3>{title}</h3><Pairs rows={data}/></div>)}</div>
    {b.exo&&<p className="fine">The archive combines measured and modeled values. Equilibrium temperature estimates energy balance. The surface temperature may differ.</p>}
    <button className="gold" onClick={()=>show('Compare')}>Compare with another object <ArrowLeftRight/></button>
   </>}
   {tab==='Observing'&&<Observing {...props}/>}
   <div className="guideFoot">
    <Credit b={b}/>
    <span className="fine">{b.ly?'Catalog estimate':A?'Astronomy Engine':b.type==='Moon of Jupiter'?'Jupiter center estimate':'Approximate orbit'} · {date.toLocaleTimeString('en-GB',{timeZone:'UTC',hour:'2-digit',minute:'2-digit'})} UTC</span>
   </div>
  </div>
 </div>
}

export function Compare({b,date,A,select}){
 const [scale,scaleMode]=useState(false)
 const [left,L]=useState(b.name),[right,R]=useState('Earth'),[speed,V]=useState(17)
 const a=find(left),c=find(right),both=!!a.size&&!!c.size
 const span=separation(a,c,date,A)
 const farther=Math.max(a.size,c.size)
 const real=scale&&both
 const ratio=both?fmt(farther/Math.min(a.size,c.size)):null
 const [big,little]=a.size>c.size?[a,c]:[c,a]
 const measures=compareMeasures.filter(([,fn])=>fn(a)||fn(c))
 return <>
 <div className="pickers"><TargetPicker label="First object" value={left} exclude={right} includeEarth change={L}/><button aria-label="Swap objects" onClick={()=>{L(right);R(left)}}><ArrowLeftRight/></button><TargetPicker label="Second object" value={right} exclude={left} includeEarth change={R}/></div>
 {both&&<div className="tabs sizeTabs"><button aria-pressed={!real} onClick={()=>scaleMode(false)}>Close-ups</button><button aria-pressed={real} onClick={()=>scaleMode(true)}>True scale</button></div>}
 <div className={'scales '+(real?'actual':'closeups')}>{[a,c].map(o=><div key={o.name}>
 <div className="diameter"><div style={{width:real?(100*o.size/farther)+'%':'100%'}} className={o.name==='Saturn'?'rings':''}><Body b={o} small detail/></div></div>
 <div className="sizeLabel"><b>{o.name}</b><span>{o.size?o.size.toLocaleString('en-US')+' km':o.extent||o.type}</span></div>
 </div>)}</div>
 {(a.exo||c.exo)&&<p className="fine">Exoplanet sizes may be estimated. Separation uses host system positions. Orbits within a system are unresolved.</p>}
 <p className="caption">{both?<>The diameter of {big.name} is {ratio} times that of {little.name}. <br/>{real?'Disks shown to scale. Rings do not count toward diameter.':'Close-ups are scaled independently.'}</>:'Close-ups are scaled independently. A disk diameter is unavailable for this pair.'}</p>
 {(a.exo&&(a.exo.host===c.exo?.host||a.exo.primary===c.name)||c.exo?.primary===a.name)?<div className="readout"><small>Same system</small><p>Individual positions within the system are unavailable.</p></div>:<div className="readout"><small>Separation now</small><strong>{span>LY/10?fmt(span/LY)+' light-years':fmt(span)+' km'}</strong>
 <p>Light would take {duration(span/299792.458)} to cross this gap.</p>
 <label>Travel speed<select value={speed} onChange={e=>V(Number(e.target.value))}><option value={.25}>Airliner · 900 km/h</option><option value={17}>Space probe · 17 km/s</option><option value={29979.2458}>10% of light speed</option><option value={149896.229}>50% of light speed</option></select></label>
 <h3>{duration(span/speed)}</h3><div className="fine">Straight-line estimate at constant speed in Earth’s frame. No acceleration or orbital motion. {(!A&&[a,c].some(o=>o.type==='Moon of Jupiter'))?'Offline moon estimates use Jupiter’s center.':''}</div></div>}
 {measures.map(([title,fn])=><div className="compareLine" key={title}><span>{fn(a)||'—'}</span><b>{title}</b><span>{fn(c)||'—'}</span></div>)}
 <div className="row">{[a,c].filter(o=>o!==earth).map(o=><button key={o.name} onClick={()=>select(o.name)}>Explore {o.name}<ArrowUpRight/></button>)}</div>
 </>
}

function Reference({b}){
 if(b.stellar)return <p>Photometry and motion from David Nash’s <a href="https://github.com/astronexus/HYG-Database/tree/main/hyg" target="_blank" rel="noreferrer">HYG v4.1</a>. Positions use J2000 without proper motion correction. Absolute magnitudes use a standard distance of 10 parsecs. The visual luminosity estimate uses the Sun’s absolute magnitude of 4.85. Adapted under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.</p>
 if(b.ngcData)return <p>Angular sizes and additional measurements from <a href="https://github.com/mattiaverga/OpenNGC" target="_blank" rel="noreferrer">OpenNGC · Mattia Verga</a>, adapted under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Survey boundaries differ. The projected span uses the OpenNGC major axis and catalog distance.</p>
 if(b.orbit)return <p><a href={b.orbit.frame?'https://ssd.jpl.nasa.gov/sats/elem/':'https://ssd.jpl.nasa.gov/planets/approx_pos.html'} target="_blank" rel="noreferrer">JPL orbital elements ↗</a> Distances at the ends of the orbit use a fixed reference ellipse. Inclination is relative to the indicated plane.</p>
 if(b.name==='Galactic Center')return <a href="https://science.nasa.gov/svs/the-milky-way-galaxys-circumnuclear-ring/" target="_blank" rel="noreferrer">NASA · Circumnuclear ring ↗</a>
 return null
}

function Related({b,select}){
 const targets=connections(b)
 if(!targets.length)return null
 return <div className="related"><small>{b.exo?'Same system':b.stellar?'Orbiting planets':'Explore this system'}</small>
 <div>{targets.map(name=><button key={name} onClick={()=>select(name)}><i style={{'--tint':'#'+find(name).color}}/>{name}<ArrowUpRight/></button>)}</div></div>
}

function TargetPicker({label,value,exclude,change,includeEarth=false}){
 const [open,setOpen]=useState(false),[q,setQ]=useState('')
 const root=useRef(null)
 useEffect(()=>{
  if(!open)return
  const outside=e=>{if(!root.current?.contains(e.target))setOpen(false)}
  document.addEventListener('pointerdown',outside)
  return ()=>document.removeEventListener('pointerdown',outside)
 },[open])
 const matches=open?lookup(q).filter(o=>o.name!==exclude).slice(0,30):[]
 if(includeEarth&&exclude!=='Earth'&&'earth'.includes(q.toLowerCase()))matches.unshift(earth)
 function commit(o){change(o.name);setOpen(false);setQ('');root.current.querySelector('button').focus()}
 return <div className="targetPicker" ref={root} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
   onKeyDown={e=>{if(e.key==='Escape'&&open){e.preventDefault();setOpen(false);root.current.querySelector('button').focus()}}}>
  <button type="button" aria-label={label+' · '+value} aria-expanded={open} onClick={()=>{setOpen(!open);setQ('')}}><span>{value}</span><Search size={15}/></button>
  {open&&<div className="targetResults">
   <input type="search" autoFocus aria-label={'Search '+label.toLowerCase()} placeholder="Find an object" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&matches.length)commit(matches[0])}}/>
   <div>{matches.map(o=><button key={o.name} onMouseDown={e=>e.preventDefault()} onClick={()=>commit(o)}>{o.name}</button>)}{!matches.length&&<p>No results</p>}</div>
  </div>}
 </div>
}

export function Catalog({date,loc,A,saved,status,panel,select}){
 const [q,setQ]=useState(''),[filter,setFilter]=useState(panel==='Galaxies'?'Galaxies':'All'),[sort,sortBy]=useState('Featured')
 const [limit,more]=useState(28)
 const pool=useMemo(()=>panel==='Saved'?saved.map(find).filter(Boolean):bodies,[panel,saved])
 const list=useMemo(()=>catalogRows(q,filter,pool,sort,date,loc,A),[q,filter,pool,sort,date,loc,A])
 return <>
 {panel==='Saved'&&<p>{status}</p>}
 <input type="search" autoFocus aria-label="Search catalog" placeholder={panel==='Galaxies'?'Find a galaxy by name, Messier or NGC number':'Try Proxima b, TRAPPIST-1, Orion or HIP 32349'} value={q} onChange={e=>{setQ(e.target.value);more(28)}}/>
 {panel!=='Galaxies'&&<div className="filters">{groups.map(g=><button key={g} aria-pressed={filter===g} onClick={()=>{setFilter(g);more(28)}}>{g}</button>)}</div>}
 <div className="row meta"><span aria-live="polite">{list.length.toLocaleString('en-US')} {list.length===1?'object':'objects'}</span><select aria-label="Sort objects" value={sort} onChange={e=>{sortBy(e.target.value);more(28)}}><option>Featured</option><option>Nearest</option><option>A–Z</option></select></div>
 {panel==='Galaxies'&&<p className="fine">Mly means million light-years. Select a galaxy to explore its image and field guide.</p>}
 {filter==='Exoplanets'&&<p className="fine">NASA Exoplanet Archive · Distances refer to host systems. Search by planet, star, discovery method or year.</p>}
 {filter==='Stars'&&<p className="fine">Search by name, constellation, HIP or HD number. Distances are catalog estimates.</p>}
 {list.slice(0,limit).map(o=><button key={o.name} className="line result" onClick={()=>select(o.name)}>
 {o.extended?<i className="resultArt" style={{'--tint':'#'+o.color}}><i className={o.exo?'atlasPlanet':'atlasStar'}/></i>:<Body small b={o}/>}
 <div>{o.name}<div className="fine">{o.exo?'Exoplanet · '+o.exo.method+' · '+o.exo.year:o.stellar?o.stellar.con+' · mag '+o.stellar.mag:(o.galaxy?'M'+o.m+' · ':'')+o.type}</div></div>
 <span>{numbers(o,o.ly?o.ly*LY:observe(o,date,loc,A).km)}</span></button>)}
 {list.length>limit&&<button className="pill loadMore" onClick={()=>more(limit+40)}>Show more · {limit} of {list.length.toLocaleString('en-US')}</button>}
 {!list.length&&<p>{panel==='Saved'&&!saved.length?'Use the bookmark beside View details to save an object.':'No matches. Try a different category or name.'}</p>}
 </>
}

const D=Math.PI/180
function projection(alt,az){
 const r=90-alt
 return [-r*Math.sin(az*D),-r*Math.cos(az*D)]
}
let atlas
async function getAtlas(){
 async function get(name){
  for(const root of ['/','https://cdn.jsdelivr.net/gh/ofrohn/d3-celestial@master/data/','https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/']){
   try{
    const response=await fetch(root+name+'.json',{signal:AbortSignal.timeout(6000)})
    const data=await response.json()
    if(Array.isArray(data.features))return data.features
   }catch{}
  }
  return []
 }
 return Promise.all([get('stars.6'),get('constellations.lines')])
}
function StarField({date,loc,lines,setCount}){
 const ref=useRef()
 useEffect(()=>{
  let dead=false
  atlas??=getAtlas()
  atlas.then(([stars,paths])=>{
    if(dead)return
    const c=ref.current,g=c.getContext('2d')
    c.width=c.height=1200
    g.translate(600,600);g.scale(6,6)
    g.beginPath();g.arc(0,0,90,0,Math.PI*2);g.clip()
    const lat=loc[0]*D,lst=(280.46061837+360.98564736629*(date.getTime()/86400000-10957.5)+loc[1])*D
    function position([ra,dec]){
      const h=lst-ra*D,d=dec*D
      const x=Math.cos(d)*Math.sin(h)
      const y=Math.sin(lat)*Math.cos(d)*Math.cos(h)-Math.cos(lat)*Math.sin(d)
      const z=Math.cos(lat)*Math.cos(d)*Math.cos(h)+Math.sin(lat)*Math.sin(d)
      const r=Math.hypot(x,y)||1
      const factor=Math.atan2(r,z)/D/r
      return [x*factor,y*factor,z]
    }
    if(lines){
      g.strokeStyle='#92bdea60';g.lineWidth=.25
      for(const path of paths){
        for(const segment of path.geometry.coordinates){
          g.beginPath()
          let last
          for(const pt of segment){
            const [x,y,z]=position(pt)
            if(last&&z>-.3&&last[2]>-.3)g.lineTo(x,y)
            else g.moveTo(x,y)
            last=[x,y,z]
          }
          g.stroke()
        }
      }
    }
    let count=0
    for(const star of stars){
      const [x,y,z]=position(star.geometry.coordinates)
      if(z<0)continue
      count++
      const {mag,ci}=star.properties
      g.globalAlpha=Math.min(.91,Math.max(.22,1-mag*.12))
      g.fillStyle=ci>1?'#ffd4a2':ci<.1?'#b9d7ff':'white'
      g.beginPath();g.arc(x,y,Math.max(.16,.88-mag*.13),0,Math.PI*2);g.fill()
    }
    setCount(count)
  })
  return ()=>{dead=true}
 },[date,loc,lines,setCount])
 return <canvas aria-hidden="true" ref={ref}/>
}
const daylight=alt=>alt>=0?'Daylight':alt>=-6?'Civil twilight':alt>=-12?'Nautical twilight':alt>=-18?'Astronomical twilight':'Night'
function Altitude({rows,value,change,zone}){
 const pick=rows[value],max=rows.reduce((best,p)=>p.alt>best.alt?p:best)
 const clock=t=>typeof t==='string'?t:stamp(t,zone)
 const best=rows.filter(p=>p.alt>0&&p.sun<-12).sort((a,b)=>b.alt-a.alt)[0]
 return <>
 <div className="row meta"><b>Altitude · next 24 hours</b><span>{pick.alt.toFixed(1)}°</span></div>
 <svg viewBox="0 0 384 128" className="elevation" role="img" aria-label="Altitude above and below the horizon. Gold shading represents daylight.">
 {rows.slice(0,-1).map((r,i)=><rect key={i} x={i*4} width="4.1" height="112" fill={r.sun>=0?'#372c22':r.sun>=-12?'#28283d':'#111827'}/>)}
 <path d="M0 56H384" stroke="#9195a7" strokeDasharray="3 4"/>
 <polyline fill="none" stroke="#edc791" strokeWidth="2" points={rows.map((r,i)=>[i*4,56-r.alt*.6].join(',')).join(' ')}/>
 <path d={'M'+value*4+' 0v112'} stroke="white" opacity=".7"/>
 <circle r="3" cx={value*4} cy={56-pick.alt*.6} fill="white"/>
 {[0,6,12,18,24].map((h,i)=><text key={h} fill="#b9bbcc" fontSize="10" x={i*96} y="125" textAnchor={i===0?'start':i===4?'end':'middle'}>{h?'+'+h+' h':'Now'}</text>)}
 </svg>
 <div className="fine">The dashed line is the horizon. Gold marks daylight. Drag the time slider to move the white marker.</div>
 <Pairs rows={{'Next rise':clock(crossing(rows,true)),'Next set':clock(crossing(rows,false)),'Highest point':max.alt.toFixed(1)+'° · '+clock(max.at),'Highest in dark sky':best?clock(best.at):'No dark window'}}/>
 {best&&<button className="pill" onClick={()=>change(rows.indexOf(best))}><Clock3/>Jump to dark window</button>}
 </>
}
export function SkyMap({b,date,A,loc,select,requestLocation,finding,msg,skyPlace,setSkyPlace,initialOffset=0}){
 const [offset,change]=useState(initialOffset),[lines,toggleLines]=useState(true),[count,setCount]=useState(null)
 const parent=b.type==='Moon of Jupiter'?'Jupiter':b.name
 const [target,focus]=useState(parent)
 const object=find(target)
 const named=featured.filter(o=>o.type!=='Moon of Jupiter')
 if(object.extended)named.push(object)
 const {here,city,pos,zone}=useSkyPlace(loc,skyPlace)
 const at=useMemo(()=>new Date(+date+offset*hour/4),[date,offset])
 const rows=useMemo(()=>forecast(object,date,pos,A),[object,date,pos,A])
 const list=named.map(o=>({...o,...observe(o,at,pos,A)})).sort((a,b)=>b.alt-a.alt)
 const above=list.filter(o=>o.alt>=0),chosen=list.find(o=>o.name===target)
 const labelPos=[]
 const markers=[...above].sort((a,b)=>Number(b.name===target)-Number(a.name===target)).map(o=>{
   const [x,y]=projection(o.alt,o.az),w=1.48*o.name.length+1
   const lx=Math.max(-85+w,Math.min(85-w,x))
   const ly=[y-4,y+8,y-11,y+15].find(yy=>Math.hypot(lx,yy)<88&&labelPos.every(([a,b,c])=>Math.abs(a-lx)>w+c||Math.abs(b-yy)>6))
   if(ly!==undefined)labelPos.push([lx,ly,w])
   return <g key={o.name} onClick={()=>focus(o.name)}><title>{o.name}</title>
   <circle cx={x} cy={y} r={o.name===target?4.1:2.4} stroke={o.name===target?'#fedcab':'#0b1021'} fill={'#'+o.color} strokeWidth=".8"/>
   {ly!==undefined&&<text x={lx} y={ly}>{o.name}</text>}</g>
 })
 return <>
 <PlacePicker {...{here,loc,city,setSkyPlace,requestLocation,finding,msg}}/>
 <div className="skyLayout">
 <div>
 <div className="row meta"><small>{here?'Local sky':'City preview'}</small><span>{daylight(rows[offset].sun)}</span></div>
 <div className="dial">
 <StarField date={at} loc={pos} lines={lines} setCount={setCount}/>
 <svg className="chart" viewBox="-100 -100 200 200">
 {[30,60,90].map(r=><circle key={r} r={r} fill="none" stroke="#7793c266" strokeWidth=".35"/>)}
 <path d="M0 -90V90M-90 0H90" stroke="#9ab4e23b" strokeWidth=".35"/>
 <text y="-93">N</text><text x="-96" y="2">E</text><text x="96" y="2">W</text><text y="98">S</text>
 {markers}</svg>
 </div>
 <div className="row fine"><span>{count?count.toLocaleString()+' catalog stars above horizon':'Catalog targets above horizon'}</span><button aria-pressed={lines} onClick={()=>toggleLines(!lines)}>{lines?'Hide':'Show'} lines</button></div>
 <p className="fine">Look up with north at the top and east to the left. The rim is the horizon. Labels show featured targets and your selection. Jupiter represents its moons.</p>
 </div>
 <div>
 <div className="row meta"><strong>{stamp(at,zone)} · {here?'local':city}</strong><button className="pill" onClick={()=>change(0)}>Now</button></div>
 <input className="slider" type="range" min="0" max="96" value={offset} aria-label="Hours ahead in 15 minute steps" aria-valuetext={stamp(at,zone)} onChange={e=>change(+e.target.value)}/>
 <div className="row pickTarget"><TargetPicker label="Track object" value={target} change={name=>focus(find(name).type==='Moon of Jupiter'?'Jupiter':name)}/><button title="Open object" onClick={()=>select(target)}>Explore <ArrowUpRight/></button></div>
 <p className="skyStatus">{object.exo?object.exo.host+' · host system · ':''}{chosen.alt>=0?'Above':'Below'} horizon · {Math.abs(chosen.alt).toFixed(1)}° · {dir(chosen.az)} {chosen.az.toFixed(0)}°</p>
 {target==='Sun'&&<p className="warning">{stories.Sun[2]}</p>}
 <Altitude rows={rows} value={offset} change={change} zone={zone}/>
 </div>
 </div>
 <details className="sources"><summary>Above the horizon · {above.length} plotted targets</summary>
 {above.map(o=><button className="line" key={o.name} onClick={()=>{focus(o.name);document.querySelector('dialog').scrollTop=0}}>{o.name}<span>{o.alt.toFixed(1)}° high · {dir(o.az)}</span></button>)}</details>
 <div className="fine">Times are approximate, in {here?'your device time zone':zone.replaceAll('_',' ')}. Sampled every 15 minutes. Dark windows require the Sun below −12°. Terrain, refraction, weather, glare and light pollution can change visibility. Background stars use J2000 positions from XHIP via <a href="https://github.com/ofrohn/d3-celestial" target="_blank" rel="noreferrer">D3-Celestial</a>.</div>
 </>
}
