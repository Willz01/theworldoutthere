import React,{useEffect,useRef,useState as state} from 'react'
import {createRoot} from 'react-dom/client'
import {Search,Bookmark,MapPin,Plus,Minus,Scan,ChevronLeft,ChevronRight,ArrowUpRight,X,Orbit,Telescope,LocateFixed,Clock3,Compass} from 'lucide-react'
import {bodies,observe,AU,LY} from './sky'
import {Body,Stars} from './art'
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
 return <><p>Sky above {loc.join(', ')} · North up, east left. The rim is the horizon. Jupiter represents its moons.</p><svg viewBox="-110 -110 220 220" className="chart">
 {[30,60,90].map(r=><circle key={r} r={r} fill="none" stroke="#424751" strokeWidth=".4"/>)}
 <text y="-96">N</text><text x="-99">E</text><text x="99">W</text><text y="102">S</text>
 {points.map(({name,color,alt,az})=><g key={name} transform={'translate('+((alt-90)*Math.sin(az*Math.PI/180))+','+((alt-90)*Math.cos(az*Math.PI/180))+')'} onClick={()=>select(name)}><circle r="2" fill={'#'+color}/><text y="-4">{name}</text></g>)}</svg>
 {points.sort((a,b)=>b.alt-a.alt).map(p=><button className="line" key={p.name} onClick={()=>select(p.name)}>{p.name}<span>{p.alt.toFixed(1)}° high · {p.az.toFixed(1)}° az</span></button>)}</>
}
function App(){
 const [name,choose]=state('Saturn'),[panel,open]=state(''),[q,query]=state(''),[zoom,setZoom]=state(1),[unit,setUnit]=state('Auto'),[date,time]=state(new Date()),[A,engine]=state(null)
 const [saved,save]=state(JSON.parse(localStorage.getItem('saved')||'[]')),[loc,place]=state(JSON.parse(localStorage.getItem('place')||'null')),[status,setStatus]=state('Saved on this device'),[msg,message]=state('')
 const cloud=useRef(),rail=useRef(),modal=useRef(),changed=useRef(false)
 const b=bodies.find(o=>o.name===name),fav=saved.includes(name),{km,alt,az}=observe(b,date,loc,A)
 function select(n){choose(n);open('');setZoom(1)}
 function show(p){query('');message('');open(p)}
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
 useEffect(()=>{rail.current.querySelector('.active')?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})},[name])
 function locate(coords){place(coords);localStorage.place=JSON.stringify(coords);open('')}
 const list=bodies.filter(o=>(panel!=='Saved'||saved.includes(o.name))&&(o.name+' '+o.type+(o.ly&&o.ly<1000?' star sun':'')).toLowerCase().includes(q.toLowerCase()))
 return <>
 <Stars/>
 <header><div className="brand"><img src="/orbit.svg"/>The World Out Here</div>
 <nav><button className="on" onClick={()=>select('Saturn')}><Telescope/>Explore</button><button onClick={()=>show('Sky map')}><Compass/>Sky map</button><button onClick={()=>show('Saved')}><Bookmark/>Saved</button></nav>
 <div className="tools"><button aria-label="Search catalog" onClick={()=>show('Catalog')}><Search/></button><button className="pill" onClick={()=>show('Observer location')}><MapPin/>{loc?loc.join(', '):'Set location'}</button></div></header>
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
 <p>{b.type==='Moon of Jupiter'&&!A?'Offline estimate uses Jupiter’s center.':b.ly?'Approximate catalog values and fixed J2000 coordinates.':A?'Astronomy Engine ephemeris.':'Approximate orbital model. Perturbations omitted.'} Illustrative close-up and star field. Temperatures are approximate surface, photosphere or atmospheric values.</p><button className="gold" onClick={toggle}>{fav?'Remove from saved':'Save object'}</button></>}
 {['Catalog','Saved'].includes(panel)&&<>{panel==='Saved'&&<p>{status}</p>}<input type="search" placeholder="Search planets, stars and more" value={q} onChange={e=>query(e.target.value)}/>{list.map(o=><button key={o.name} className="line" onClick={()=>select(o.name)}><Body small b={o}/>{o.name}<span>{distance(observe(o,date,loc,A).km,'Auto')}</span></button>)}{!list.length&&<p>{q?'No matching objects.':'Use the bookmark beside View details to save an object.'}</p>}</>}
 {panel==='Sky map'&&(loc?<Chart {...{loc,date,A,select}}/>:<button className="gold" onClick={()=>show('Observer location')}>Set location to see your sky</button>)}
 {panel==='Observer location'&&<><p>Coordinates stay on this device. Choose a point on Earth to calculate distances and see what’s above the horizon.</p><button className="gold" onClick={()=>navigator.geolocation?.getCurrentPosition(p=>locate([+p.coords.latitude.toFixed(4),+p.coords.longitude.toFixed(4)]),()=>message('Location unavailable. Enter coordinates below.'))}><LocateFixed/>Use my location</button><p>{msg}</p>
 <form onSubmit={e=>{e.preventDefault();locate([+e.target.lat.value,+e.target.lon.value])}}>Latitude<input name="lat" defaultValue={loc?.[0]} type="number" step="any" min="-90" max="90" required/>Longitude<input name="lon" defaultValue={loc?.[1]} type="number" step="any" min="-180" max="180" required/><button className="pill">Save coordinates</button></form>{loc&&<button onClick={()=>locate(null)}>Clear location</button>}</>}
 </article></dialog></>
}
createRoot(document.getElementById('root')).render(<App/>)
