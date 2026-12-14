import orbitLogo from './orbit.svg'
import React,{useEffect,useRef,useState as state} from 'react'
import {createRoot} from 'react-dom/client'
import {Search,Bookmark,MapPin,Plus,Minus,Scan,ChevronLeft,ChevronRight,ArrowUpRight,X,Orbit,Telescope,LocateFixed,Clock3,Compass} from 'lucide-react'
import {bodies,observe,AU,LY} from './sky'
import {Body,Stars} from './art'
import {follow} from './location'
import './style.css'

const config=import.meta.env.VITE_FIREBASE_CONFIG
const num=n=>n.toLocaleString('en-US',{maximumSignificantDigits:4})
function distance(km,unit){
 if(unit==='Auto')return km>LY?num(km/LY)+' ly':km>1e9?num(km/1e9)+' billion km':km>1e6?num(km/1e6)+' million km':Math.round(km).toLocaleString('en-US')+' km'
 if(unit==='km')return Math.round(km).toLocaleString('en-US')+' km'
 return num(km/({km:1,mi:1.609344,AU,ly:LY}[unit]))+' '+unit
}
function Chart({loc,date,A,select}){
 const points=bodies.filter(b=>b.type!=='Moon of Jupiter').map(b=>({...b,...observe(b,date,loc,A)})).filter(b=>b.alt>=0)
 return <><p>Your local sky · North up, east left. The rim is the horizon. Jupiter represents its moons.</p><svg viewBox="-110 -110 220 220" className="chart">
 {[30,60,90].map(r=><circle key={r} r={r} fill="none" stroke="#424751" strokeWidth=".4"/>)}
 <text y="-96">N</text><text x="-99">E</text><text x="99">W</text><text y="102">S</text>
 {points.map(({name,color,alt,az})=><g key={name} transform={'translate('+((alt-90)*Math.sin(az*Math.PI/180))+','+((alt-90)*Math.cos(az*Math.PI/180))+')'} onClick={()=>select(name)}><circle r="2" fill={'#'+color}/><text y="-4">{name}</text></g>)}</svg>
 {points.sort((a,b)=>b.alt-a.alt).map(p=><button className="line" key={p.name} onClick={()=>select(p.name)}>{p.name}<span>{p.alt.toFixed(1)}° high · {p.az.toFixed(1)}° az</span></button>)}</>
}
function App(){
 const [name,choose]=state('Saturn'),[panel,open]=state(''),[q,query]=state(''),[zoom,setZoom]=state(1),[unit,setUnit]=state('Auto'),[date,time]=state(new Date()),[A,engine]=state(null)
 const [saved,save]=state(JSON.parse(localStorage.getItem('saved')||'[]')),[loc,place]=state(null),[finding,setFinding]=state(false),[status,setStatus]=state('Saved on this device'),[msg,message]=state('')
 const cloud=useRef(),rail=useRef(),modal=useRef(),changed=useRef(false)
 const b=bodies.find(o=>o.name===name),fav=saved.includes(name),{km,alt,az}=observe(b,date,loc,A)
 function select(n){choose(n);open('');setZoom(1)}
 function show(p){query('');open(p)}
 function toggle(){
 let next=fav?saved.filter(n=>n!==name):[...saved,name]
 changed.current=true;save(next);localStorage.setItem('saved',JSON.stringify(next))
 cloud.current?.write(next).catch(()=>setStatus('Sync failed · Saved locally'))
 }
 useEffect(()=>{
 let script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.browser.min.js';script.onload=()=>engine(window.Astronomy);document.head.append(script)
 if(config)import('./sync').then(m=>m.connect(config)).then(async c=>{
 cloud.current=c
 let next=changed.current?JSON.parse(localStorage.saved):c.saved??saved
 save(next);localStorage.saved=JSON.stringify(next);await c.write(next);setStatus('Synced with Firestore · Anonymous session')
 }).catch(()=>setStatus('Cloud unavailable · Saved locally'))
 let id=setInterval(()=>time(new Date()),30000)
 return()=>clearInterval(id)},[])
 useEffect(()=>{if(panel){modal.current.showModal();modal.current.scrollTop=0}else modal.current.close()},[panel])
 useEffect(()=>{
   const row=rail.current,active=row.querySelector('.active')
   if(!active)return
   const frame=row.getBoundingClientRect(),tile=active.getBoundingClientRect()
   row.scrollBy({left:tile.left-frame.left+(tile.width-frame.width)/2,behavior:'smooth'})
 },[name])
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
 function locationPanel(sky){
   open(sky?'Sky map':'Live location')
   if(!loc&&!finding&&!msg)requestLocation()
 }
 
 const list=bodies.filter(o=>(panel!=='Saved'||saved.includes(o.name))&&(o.name+' '+o.type+(o.ly&&o.ly<1000?' star sun':'')).toLowerCase().includes(q.toLowerCase()))
 return <>
 <Stars/>
 <header><div className="brand"><img src={orbitLogo} alt=""/>The World Out Here</div>
 <nav><button className="on" onClick={()=>select('Saturn')}><Telescope/>Explore</button><button onClick={()=>locationPanel(true)}><Compass/>Sky map</button><button onClick={()=>show('Saved')}><Bookmark/>Saved</button></nav>
 <div className="tools"><button aria-label="Search catalog" onClick={()=>show('Catalog')}><Search/></button><button className={'pill geo '+(loc?'tracking':'')} onClick={()=>locationPanel(false)}>{loc?<LocateFixed/>:<MapPin/>}{loc?'Live location':finding?'Locating…':msg?'Location off':'Use my location'}</button></div></header>
 <main>
 <div className="scene" onWheel={e=>setZoom(z=>Math.max(.5,Math.min(3,z-Math.sign(e.deltaY)*.1)))}>
 <div className="scope">{Array.from({length:120},(_,i)=><i key={i} style={{transform:'rotate('+i*3+'deg)'}}/>)}</div>
 <div className="model" key={name} style={{scale:zoom}}><Body b={b}/></div>
 </div>
 <section><small><em/>{b.type} <b>·</b> {b.ly?'Milky Way':'Solar System'}</small>
 <h1 className={name.length>8?'long':''}>{name}</h1>
 <div className="label">Distance from {loc?'your location':'Earth'}</div>
 <div className="distance"><Orbit/>{distance(km,unit)}<select aria-label="Distance units" value={unit} onChange={e=>setUnit(e.target.value)}>{['Auto','km','mi','AU','ly'].map(u=><option key={u}>{u}</option>)}</select></div>
 <p className="light"><Clock3/>Light travel time · {km>LY?num(km/LY)+' years':km<1e6?num(km/299792.458)+' sec':Math.floor(km/1079252820)+'h '+Math.floor(km/17987547.48%60)+'m'}</p>
 <div className="actions"><button className="gold" onClick={()=>show(name)}>View details <ArrowUpRight/></button><button className="round" aria-label={fav?'Unsave':'Save'} onClick={toggle}><Bookmark fill={fav?'#efc892':'none'}/></button></div>
 </section>
 <aside><button aria-label="Zoom in" onClick={()=>setZoom(Math.min(3,zoom+.25))}><Plus/></button>{zoom.toFixed(1)}×<button aria-label="Zoom out" onClick={()=>setZoom(Math.max(.5,zoom-.25))}><Minus/></button><button aria-label="Reset zoom" onClick={()=>setZoom(1)}><Scan/></button></aside>
 </main>
 <footer><div className="row"><small><Orbit/> Explore nearby</small><button onClick={()=>show('Catalog')}>View all <ArrowUpRight/></button></div>
 <div className="strip"><button className="round" aria-label="Previous objects" onClick={()=>rail.current.scrollBy({left:-400,behavior:'smooth'})}><ChevronLeft/></button>
 <div ref={rail} className="rail">{bodies.map(o=><button key={o.name} className={name===o.name?'active':''} onClick={()=>select(o.name)}><Body b={o} small/>{o.name}</button>)}</div>
 <button className="round" aria-label="Next objects" onClick={()=>rail.current.scrollBy({left:400,behavior:'smooth'})}><ChevronRight/></button></div></footer>
 <dialog ref={modal} onCancel={()=>open('')} onClick={e=>{if(e.target===modal.current)open('')}}><article>
 <div className="row"><h2>{panel}</h2><button aria-label="Close" onClick={()=>open('')}><X/></button></div>
 {panel===name&&<><small>{b.type}</small><p>{b.info}</p>
 {Object.entries({'Distance':distance(km,'km'),'Light-years':distance(km,'ly'),'Discovery':b.discovery,'Diameter':b.size&&'≈ '+b.size.toLocaleString()+' km','Temperature':b.temp&&b.temp+' °C','Orbital period':b.period,'Altitude / azimuth':loc&&alt.toFixed(2)+'° / '+az.toFixed(2)+'°','Observed at':date.toUTCString()}).map(([k,v])=>v&&<div className="line" key={k}>{k}<span>{v}</span></div>)}
 <p>{b.type==='Moon of Jupiter'&&!A?'Offline estimate uses Jupiter’s center.':b.ly?'Approximate catalog values and fixed J2000 coordinates.':A?'Astronomy Engine ephemeris.':'Approximate orbital model. Perturbations omitted.'} Illustrative lighting, orientation and scale. Temperatures are approximate surface, photosphere or atmospheric values.</p><p className="credit">Rendered maps adapted from <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>). Galileo and Spitzer imagery from NASA/JPL, DLR and Caltech. Other stars are artist’s impressions.</p><button className="gold" onClick={toggle}>{fav?'Remove from saved':'Save object'}</button></>}
 {['Catalog','Saved'].includes(panel)&&<>{panel==='Saved'&&<p>{status}</p>}<input type="search" placeholder="Search planets, stars and more" value={q} onChange={e=>query(e.target.value)}/>{list.map(o=><button key={o.name} className="line" onClick={()=>select(o.name)}><Body small b={o}/>{o.name}<span>{distance(observe(o,date,loc,A).km,'Auto')}</span></button>)}{!list.length&&<p>{q?'No matching objects.':'Use the bookmark beside View details to save an object.'}</p>}</>}
 {panel==='Sky map'&&loc&&<Chart {...{loc,date,A,select}}/>}
 {(panel==='Live location'||(panel==='Sky map'&&!loc))&&<>
 <p role="status">{loc?'Your sky and nearby distances follow your device while this page is open.':finding?'Allow location access in your browser to see the sky above you.':msg||'Use your device’s location to see your local sky.'}</p>
 <p>Your position stays on this device. {loc?'':'Distances use Earth’s center until a location is available.'}</p>
 {!loc&&!finding&&<button className="gold" onClick={requestLocation}><LocateFixed/>Try again</button>}
 <button className="pill" onClick={()=>{stopLocation();message('');open('')}}>{loc?'Stop using location':'Continue from Earth'}</button>
 </>}
 </article></dialog></>
}
createRoot(document.getElementById('root')).render(<App/>)
