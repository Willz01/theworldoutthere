import {useLens} from './lens'
import orbitLogo from './orbit.svg'
import React,{useEffect,useRef,useState as state} from 'react'
import {createRoot} from 'react-dom/client'
import {Analytics} from '@vercel/analytics/react'
import {Search,Bookmark,MapPin,Plus,Minus,Scan,ChevronLeft,ChevronRight,ArrowUpRight,X,Orbit,Telescope,LocateFixed,Clock3,Compass} from 'lucide-react'
import {bodies,observe,AU,LY} from './sky'
import {Body,Stars} from './art'
import {follow} from './location'
import './style.css'
import './observatory.css'
import {ArrowLeftRight,MoveHorizontal,Shuffle,Maximize2,Minimize2} from 'lucide-react'
import {maps,photos} from './assets'
import {Profile,CopyLink,Compare,Catalog,SkyMap,linked} from './FieldGuide'
import {slug,objectPath,skyPath} from './shareLinks.js'
import {route,tours} from './journeys'
import {ChevronDown,Sparkles,Camera,Check} from 'lucide-react'
import Discover,{DiscoverPanel} from './Discover.jsx'
import {duration,physics,fixed,dir,find} from './guide'

import Postcard from './Postcard.jsx'
import './finish.css'
import './details.css'
import './atlas.css'
import * as A from 'astronomy-engine'
import {Experiences,ToolPanel} from './Experiences'
import {findTool,experiences} from './experienceLinks'

const config=import.meta.env.VITE_FIREBASE_CONFIG
const num=n=>n.toLocaleString('en-US',{maximumSignificantDigits:4})
function distance(km,unit){
 if(unit==='Auto')return km>LY*999999?num(km/LY/1e6)+' million ly':km>LY?num(km/LY)+' ly':km>1e9?num(km/1e9)+' billion km':km>1e6?num(km/1e6)+' million km':Math.round(km).toLocaleString('en-US')+' km'
 if(['km','mi'].includes(unit)&&km>1e14)return (km/(unit==='mi'?1.609344:1)).toExponential(3)+' '+unit
 if(unit==='km')return Math.round(km).toLocaleString('en-US')+' km'
 return num(km/({km:1,mi:1.609344,AU,ly:LY}[unit]))+' '+unit
}
function App(){
 const [name,choose]=state(linked),[panel,open]=state(()=>findTool()||''),[full,expand]=state(false),[unit,setUnit]=state('Auto'),[date,time]=state(new Date())
 const {scene,zoom,pan,setZoom}=useLens()
 const [saved,save]=state(JSON.parse(localStorage.getItem('saved')||'[]')),[loc,place]=state(null),[finding,setFinding]=state(false),[status,setStatus]=state('Saved on this device'),[msg,message]=state('')
 const cloud=useRef(),rail=useRef(),modal=useRef(),changed=useRef(false)
 const b=find(name),fav=saved.includes(name),{km,alt,az,ra,dec}=observe(b,date,loc,A)
 const [notice,announce]=state('')
 useEffect(()=>{
   if(!notice)return
   const timeout=setTimeout(()=>announce(''),1800)
   return()=>clearTimeout(timeout)
 },[notice])
 const [tour,setTour]=state(null),tourShelf=useRef(null)
 const path=route(name,tour)
 function browseTours(){
   expand(false)
   requestAnimationFrame(()=>{
    tourShelf.current.focus({preventScroll:true})
    tourShelf.current.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   })
 }
 function visit(n,sequence=null,keepFull=false,view=''){
  announce('')
  if(name!==n||findTool())history.pushState(null,'',objectPath(find(n)))
  setTour(sequence);choose(n);open(view);setZoom(1);expand(keepFull)
  if(!keepFull&&!view)window.scrollTo({top:0,behavior:'instant'})
 }
 function select(n){visit(n)}
 function browseProfile(step){
   const next=path.at(step)
   visit(next,tour,full,next)
 }
 function advance(step){visit(path.at(step),tour,full)}
 function finishTour(){
   setTour(null);browseTours()
 }
 useEffect(()=>{
   function back(){setTour(null);choose(linked());open(findTool()||'');setZoom(1);expand(false);window.scrollTo(0,0)}
   function keys(e){
     if(e.target.closest?.('input,select,textarea,.discovery')||e.ctrlKey||e.metaKey||e.altKey||panel)return
     if(e.key==='Escape'){expand(false);setZoom(1)}
     if(e.key==='/'){e.preventDefault();show('Catalog')}
     if(e.key==='ArrowRight'){e.preventDefault();advance(1)}
     if(e.key==='ArrowLeft'){e.preventDefault();advance(-1)}
     if(e.key==='+'||e.key==='=')setZoom(z=>Math.min(8,z*1.5))
     if(e.key==='-')setZoom(z=>Math.max(.5,z/1.5))
   }
   window.addEventListener('keydown',keys)
   window.addEventListener('hashchange',back)
   window.addEventListener('popstate',back)
   // Upgrade old bookmarks so copying the address also shares the object's card.
   if(location.hash){
     const tool=experiences.find(x=>x[3]===location.hash.slice(1))
     if(tool)history.replaceState(null,'',skyPath(tool[3]))
     else if(!b.extended&&location.hash==='#'+slug(name))history.replaceState(null,'',objectPath(b))
   }
   document.title=(findTool()||name)+' · The World Out There'
   return()=>{window.removeEventListener('keydown',keys);window.removeEventListener('hashchange',back);window.removeEventListener('popstate',back)}
 },[name,panel,tour,full])
 const [mapOffset,setMapOffset]=state(0)
 function show(p,offset=0){
   const tool=experiences.find(([label])=>label===p)
   if(tool)history.replaceState(null,'',skyPath(tool[3]))
   else if(findTool())history.replaceState(null,'',objectPath(b))
   if(p==='Sky map')setMapOffset(offset)
   open(p)
 }
 function toggle(){
 announce(fav?'Removed from saved':'Saved to collection')
 let next=fav?saved.filter(n=>n!==name):[...saved,name]
 changed.current=true;save(next);localStorage.setItem('saved',JSON.stringify(next))
 cloud.current?.write(next).catch(()=>setStatus('Sync failed · Saved locally'))
 }
 useEffect(()=>{
 if(config)import('./sync').then(m=>m.connect(config)).then(async c=>{
 cloud.current=c
 let next=changed.current?JSON.parse(localStorage.saved):c.saved??saved
 save(next);localStorage.saved=JSON.stringify(next);await c.write(next);setStatus('Synced with Firestore · Anonymous session')
 }).catch(()=>setStatus('Cloud unavailable · Saved locally'))
 let id=setInterval(()=>time(new Date()),30000)
 return()=>clearInterval(id)},[])
 useEffect(()=>{if(panel){if(!modal.current.open)modal.current.showModal();modal.current.scrollTop=0}else modal.current.close()},[panel])
 useEffect(()=>{
   const row=rail.current,active=row.querySelector('.active')
   if(!active)return
   const scroll=animate=>{
     const frame=row.getBoundingClientRect(),tile=active.getBoundingClientRect()
     row.scrollBy({left:tile.left-frame.left+(tile.width-frame.width)/2,
       behavior:animate&&path.names.length<=21&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})
   }
   scroll(row.dataset.ready==='yes')
   row.dataset.ready='yes'
   const resize=new ResizeObserver(()=>{if(row.clientWidth!==Number(row.dataset.width)){
     row.dataset.width=row.clientWidth;scroll(false)
   }})
   resize.observe(row)
   return ()=>resize.disconnect()
 },[name,tour,full])
 const watcher=useRef(null)
 function stopLocation(){
   watcher.current?.()
   watcher.current=null
   localStorage.removeItem('followSky')
   setFinding(false);place(null)
 }
 function requestLocation(){
   if(watcher.current)return
   message('');setFinding(true)
   watcher.current=follow(navigator.geolocation,coords=>{
     localStorage.setItem('followSky','yes')
     place(coords);setFinding(false);time(new Date())
     open(p=>p==='Live location'?'':p)
   },reason=>{
     watcher.current=null
     localStorage.removeItem('followSky')
     place(null);setFinding(false);message(reason)
   })
 }
 useEffect(()=>{
   localStorage.removeItem('place')
   if(localStorage.getItem('followSky')==='yes')requestLocation()
   return ()=>watcher.current?.()
 },[])
 function locationPanel(){
   open('Live location')
   if(!loc&&!finding&&!msg)requestLocation()
 }

 const phys=physics[name],star=fixed[name]
 const stats=b.exo?[['Discovery',b.exo.year],['Orbit',b.period||'Unknown'],[b.exo.estimated?'Est. radius':'Radius',b.exo.radius?num(b.exo.radius)+' R⊕':'Unknown']]:phys?[['Diameter',b.size.toLocaleString('en-US')+' km'],['Temperature',b.temp+' °C'],['Rotation',phys[3].split(' ·')[0]]]:[['Constellation',star[1]],['Magnitude',star[3].split(' ·')[0]],[b.temp?'Temperature':'Catalog',b.temp?b.temp+' °C':star[0].split(' ·')[0]]]
 const context={b,A,date,loc,select,fav,toggle,show}
 const [skyPlace,setSkyPlace]=state('Live')
 const skyOptions={skyPlace,setSkyPlace,requestLocation,finding,msg}
 return <>
 <Stars/>
 <div className="home" id="top" tabIndex={-1}>
 <header><div className="brand"><img src={orbitLogo} alt=""/>The World Out There</div>
 <nav className="primaryNav"><button className="on" onClick={()=>show('Catalog')}><Telescope/>Explore</button><button onClick={()=>show('Discover')}><Sparkles/>Discover</button><button onClick={()=>show('Sky map')}><Compass/>Sky map</button><button onClick={()=>show('Compare')}><ArrowLeftRight/>Compare</button><button onClick={()=>show('Saved')}><Bookmark/>Saved</button></nav>
 <div className="tools"><button aria-label="Search catalog" onClick={()=>show('Catalog')}><Search/></button><button className={'pill geo '+(loc?'tracking':'')} onClick={()=>locationPanel()}>{loc?<LocateFixed/>:<MapPin/>}{loc?'Live location':finding?'Locating…':msg?'Location off':'Use my location'}</button></div></header>
 {tour&&<div className="tourBar" aria-live="polite"><div><small>{tour.title} · {path.index+1} / {path.names.length}</small><p>{path.tip}</p></div><button className="pill" onClick={path.last?finishTour:()=>setTour(null)}>{path.last?'More tours':'Exit tour'}{path.last?<ChevronDown/>:<X/>}</button></div>}
 <main style={{'--tint':'#'+b.color}} className={full?'immersive':''}>
 {full&&<div className="fullLabel"><small>{b.type}</small><h2>{name}</h2></div>}
 <div ref={scene} className={'scene'+(zoom>1?' zoomed':'')} aria-label="Telescope. Scroll, pinch or double tap to zoom. Drag to pan when magnified.">
 <div className="scope" aria-hidden="true">{Array.from({length:120},(_,i)=><i key={i} style={{transform:'rotate('+i*3+'deg)'}}/>)}</div>
 <div className="model" key={name} style={{scale:zoom,translate:pan,transform:b.galaxy?'none':undefined}}><Body b={b} rotate={!!maps[name]}/></div>
 </div>
 <div className="coordinates"><span title="Right ascension">RA {Math.floor(ra/15)}h {String(Math.floor(ra*4%60)).padStart(2,'0')}m</span><span title="Declination">DEC {dec>0?'+':''}{dec.toFixed(2)}°</span></div>
 <div className="sceneHint"><MoveHorizontal/>{zoom>1?'Drag to pan · Double tap to reset':(b.exo?'Artist’s impression · ':maps[name]?'Drag to rotate · ':b.galaxy?'ESA/Hubble · ':photos[name]?'NASA imagery · ':'')+'Scroll or pinch to zoom'}</div>
 <section><small><em/>{b.type} <b>·</b> {b.galaxy?'Beyond the Milky Way':b.ly?'Milky Way':'Solar System'}</small>
 <h1 key={name} aria-live="polite" className={name.length>14?'catalogTitle':name.length>8?'long':''}>{name}</h1>
 <div className="dataRow">{stats.map(([label,value])=><div key={label}><div className="label">{label}</div><strong>{value}</strong></div>)}</div>
 <div className="label">{b.exo?'System distance from ':'Distance from '}{loc?'your location':'Earth'}</div>
 <div className="distance"><Orbit/><span>{distance(km,unit)}</span><select aria-label="Distance units" value={unit} onChange={e=>setUnit(e.target.value)}>{['Auto','km','mi','AU','ly'].map(u=><option key={u}>{u}</option>)}</select></div>
 <p className="light"><Clock3/>Light travel time · {duration(km/299792.458)}</p>
 {loc&&<button className="where" onClick={()=>show('Sky map')}><Compass/>{Math.abs(alt).toFixed(1)}° {alt>=0?'above':'below'} horizon · {dir(az)} {Math.round(az)}°</button>}
 <div className="actions">
   <button className="gold" onClick={()=>show(name)}>View details <ArrowUpRight/></button>
   <button className="round" title={fav?'Unsave':'Save'} aria-label={fav?'Unsave':'Save'} aria-pressed={fav} onClick={toggle}>
    <Bookmark fill={fav?'currentColor':'none'}/>
    {notice&&<span className="toast" role="status"><Check/>{notice}</span>}
   </button>
   <button className="round camera" aria-label="Create postcard" title="Create postcard" onClick={()=>show('Postcard')}><Camera/></button>
   <CopyLink key={name} b={b}/>
 </div>
 </section>
 <div className="mobileStep"><button aria-label={'Previous object · '+path.at(-1)} onClick={()=>advance(-1)}><ChevronLeft/>Prev</button><span>{path.index+1} / {path.names.length}</span><button aria-label={'Next object · '+path.at(1)} onClick={()=>advance(1)}>Next<ChevronRight/></button></div>
 <aside><button aria-label={full?'Exit telescope':'Expand telescope'} title={full?'Exit telescope':'Expand telescope'} onClick={()=>{expand(!full);setZoom(1)}}>{full?<Minimize2/>:<Maximize2/>}</button><button title="Zoom in" disabled={zoom>=8} aria-label="Zoom in" onClick={()=>setZoom(Math.min(8,zoom*1.5))}><Plus/></button><output>{Number(zoom.toFixed(2))}×</output><button title="Zoom out" disabled={zoom<=.5} aria-label="Zoom out" onClick={()=>setZoom(Math.max(.5,zoom/1.5))}><Minus/></button><button title="Reset zoom" aria-label="Reset zoom" onClick={()=>setZoom(1)}><Scan/></button></aside>
 {full&&<div className="fullControls"><button aria-label="Previous target" onClick={()=>advance(-1)}><ChevronLeft/></button><button onClick={()=>show(name)}>View details <ArrowUpRight/></button><button aria-label="Next target" onClick={()=>advance(1)}><ChevronRight/></button></div>}
 </main>
 <div className="objectShelf">
 <div className="row exploreRow">
 <div className="browseGroup"><button className="browseTitle" onClick={()=>show('Catalog')}><Orbit/>Explore the sky<ChevronRight/></button><span className="upNext" aria-live="polite">{String(path.index+1).padStart(2,'0')} / {String(path.names.length).padStart(2,'0')}<span className="positionTrack"><i style={{width:(path.index+1)/path.names.length*100+'%'}}/></span></span></div>
 <div className="railActions"><button className="tourLink" onClick={browseTours}>Guided tours <ChevronDown/></button><button onClick={()=>show('Galaxies')}>Galaxies</button><button aria-label="Surprise me" title="Surprise me" onClick={()=>advance(1+Math.floor(Math.random()*(path.names.length-1)))}><Shuffle/></button><button onClick={()=>show('Catalog')}>View all {bodies.length.toLocaleString('en-US')} <ArrowUpRight/></button></div>
 </div>
 <div className="strip">
 <button className="step prev" title={'Previous · '+path.at(-1)} aria-label={'Previous · '+path.at(-1)} onClick={()=>advance(-1)}><ChevronLeft/><span>Previous</span></button>
 <div ref={rail} className="rail">{path.names.slice(Math.max(0,path.index-10),path.index+11).map(n=><button key={n} aria-current={name===n?'true':undefined} style={{'--tint':'#'+find(n).color}} className={name===n?'active':''} onClick={()=>visit(n,tour)}>{find(n).extended?<span className={find(n).exo?'atlasPlanet':'atlasStar'} aria-hidden="true"/>:<Body b={find(n)} small/>}<span>{n}</span></button>)}</div>
 <button className="step next" title={'Next · '+path.at(1)} aria-label={'Next · '+path.at(1)} onClick={()=>advance(1)}><ChevronRight/><span>Next</span></button>
 </div>
 </div>
 </div>
 {!full&&<Experiences {...{show,date,A}}/>}
 <div id="tours" className="tours" ref={tourShelf} tabIndex={-1} role="region" aria-label="Guided tours">
 <div className="tourHeader"><div><small><Orbit/> Explore by theme</small><h2>Guided tours</h2></div><button className="pill" onClick={()=>show('Sky map')}><Compass/>Sky map</button></div>
 <div className="tourGrid">{tours.map(t=><button className="tourCard" key={t.title} onClick={()=>visit(t.stops[0][0],t)}>
 <div aria-hidden="true" className="tourArt" style={{'--tint':'#'+find(t.cover).color}}><Body b={find(t.cover)} small detail/></div>
 <small>{t.stops.length} stops</small><h3>{t.title}</h3><p>{t.intro}</p>
 <strong>Start tour <ArrowUpRight/></strong></button>)}</div>
 </div>
 <Discover {...{date,A,loc,select,show}}/>
 <dialog aria-label={panel} className={panel===name?'objectDialog':panel==='Sky map'||experiences.some(([label])=>label===panel)?'wide':''} ref={modal} onCancel={()=>show('')} onClick={e=>{if(e.target===modal.current)show('')}}><article>
 {panel!==name&&<div className="row"><h2>{panel}</h2><button aria-label="Close" onClick={()=>show('')}><X/></button></div>}
 <ToolPanel {...context} {...skyOptions} panel={panel} track={(target,offset)=>{
   setMapOffset(offset)
   visit(target,null,false,'Sky map')
 }}/>
 <DiscoverPanel {...{panel,show,status}}/>
 {panel==='Postcard'&&<Postcard b={b} source={scene.current.querySelector('canvas')} distance={distance(km,unit)} travel={duration(km/299792.458)} local={!!loc} date={date} filename={slug(name)+'-postcard.png'}/>}
 {panel===name&&<Profile {...context} {...skyOptions} path={path} browse={browseProfile} close={()=>open('')}/>}
 {panel==='Compare'&&<Compare {...context}/>}
 {['Catalog','Saved','Galaxies'].includes(panel)&&<Catalog key={panel} {...{date,A,loc,saved,status,panel,select}}/>}
 {panel==='Sky map'&&<SkyMap {...context} {...skyOptions} initialOffset={mapOffset}/>}
 {panel==='Live location'&&<>
 <p role="status">{loc?'Your sky and nearby distances follow your device while this page is open.':finding?'Allow location access in your browser to see the sky above you.':msg||'Use your device’s location to see your local sky.'}</p>
 <p>Your position stays on this device. {loc?'':'Distances use Earth’s center until a location is available.'}</p>
 {!loc&&!finding&&<button className="gold" onClick={requestLocation}><LocateFixed/>Try again</button>}
 <button className="pill" onClick={()=>{stopLocation();message('');open('')}}>{loc?'Stop using location':'Continue from Earth'}</button>
 </>}
 </article></dialog></>
}
function cleanPageUrl(event){
 const {origin,pathname}=new URL(event.url,window.location.origin)
 return {...event,url:origin+pathname}
}

createRoot(document.getElementById('root')).render(<>
 <App/>
 {import.meta.env.PROD && <Analytics beforeSend={cleanPageUrl}/>}
</>)
