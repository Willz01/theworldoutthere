import stars from './data/stars.json' with {type:'json'}
import planets from './data/planets.json' with {type:'json'}
import orbits from './data/orbits.json' with {type:'json'}
import deep from './data/deep.json' with {type:'json'}

const lyPerPc=3.26156
export const display=n=>Number(n.toPrecision(4)).toLocaleString('en-US',{maximumSignificantDigits:4})
export const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\s’'\-]/g,'')
const colors={O:'a1bbff',B:'b8ceff',A:'dee6ff',F:'fff7e9',G:'ffdc9b',K:'ffac67',M:'ff7547'}
const starIds=new Map(),systems=new Map()
const identity=s=>s.hip?'HIP '+s.hip:s.hd?'HD '+s.hd:'HYG '+s.id
const methods={
 Transit:['A shadow in starlight','As the planet crosses its star, the light dips. The depth of the dip tells us the size of the planet relative to the star.'],
 'Radial Velocity':['A star in motion','A planet pulls on its host as it orbits. The star’s light shifts between red and blue as it moves away from us and back again.'],
 Imaging:['Separating two lights','Astronomers suppress the intense glare of the parent star to isolate the much fainter glow of its companion.'],
 Microlensing:['Gravity as a lens','The gravity of a foreground system bends the light of a background star. A planet can add a brief feature to the brightening.'],
 'Transit Timing Variations':['An orbit off schedule','Neighboring planets tug at one another. Those pulls can make a transit happen earlier or later than expected.'],
 'Eclipse Timing Variations':['A shift in eclipse timing','Changes in the timing of eclipses can indicate the gravitational influence of another body.'],
 'Pulsar Timing':['A cosmic clock','Radio pulses from a spinning stellar remnant arrive at slightly different times as the remnant moves around a shared center of mass.'],
 'Pulsation Timing':['Shifting pulses','Astronomers look for tiny changes in the arrival times of regular pulses of starlight.'],
 Astrometry:['A moving point of light','Repeated position measurements reveal the star tracing a tiny orbit across the sky under the pull of its companion.'],
 'Orbital Brightness Modulation':['A changing glow','Over one orbit, reflected light, changes in the shape of the star and the planet’s own glow can alter the system’s brightness.'],
 'Disk Kinematics':['Following the gas','Gas moving in a disk around a star can change course under the gravitational pull of a young planet.']
}
const fieldIds={'Orion Nebula':'M42','Crab Nebula':'M1','Helix Nebula':'NGC7293',Pleiades:'M45'}

export function extendCatalog(core){
 const featured=new Map(core.map(b=>[b.name,b]))
 for(const b of core){
  b.orbit=orbits[b.name]
  b.ngcData=deep[b.galaxy?'M'+b.m:fieldIds[b.name]]
 }
 const extra=[]
 for(const [name,hip,hd,bayer,con,ra,dec,pc,mag,absolute,spectral,ci,pmra,pmdec,rv,id] of stars){
  const stellar={hip,hd,bayer,con,mag,absolute,spectral,ci,pmra,pmdec,rv,id}
  let b=featured.get(name)
  if(!b){
   b={name,ra,dec,ly:pc*lyPerPc,type:'Star',color:colors[spectral[0]]||'fff2dd',extended:true,
     discovery:'Discovery date unknown',info:name+' lies in '+con+'. Its apparent visual magnitude is '+mag+' and its absolute magnitude is '+display(absolute)+'.'}
   extra.push(b)
  }
  b.stellar=stellar
  b.aliases=[identity(stellar),hd?'HD '+hd:'',bayer,'HYG '+id,spectral].join(' ')
  if(hip)starIds.set('HIP '+hip,b)
 }
 const exos=[]
 for(const [name,host,hip,hd,method,year,facility,period,axis,radius,mass,provenance,eq,pc,ra,dec,teff,starRadius,starMass,vMag,spectrum,ecc,flux,nStars,age,nPlanets,estimated] of planets){
  const primary=starIds.get(hip)
  const exo={host,hip,hd,method,year,facility,period,axis,radius,mass,provenance,eq,teff,starRadius,starMass,vMag,spectrum,ecc,flux,nStars,age,nPlanets,estimated,primary:primary?.name}
  const b={name,ra,dec,ly:pc*lyPerPc,type:'Exoplanet',exo,extended:true,
   color:radius>8?'e2bc92':radius>3?'87b9db':eq>700?'de8862':eq&&eq<200?'bad2dc':'bca38b',
   size:radius?Math.round(radius*12742):null,period:period?display(period)+' days':null,
   orbit:axis?{axis,ecc}:null,discovery:method+' · '+year,
   aliases:[hip,hd,primary?.name,host,host==='Proxima Cen'?name.replace(' Cen',''):'',method,facility,year,primary?.name&&name.startsWith(host)?primary.name+name.slice(host.length):''].filter(Boolean).join(' '),
   info:(period?'One orbit around '+host+' takes '+display(period)+' Earth days.':'This planet belongs to the '+host+' system.')+' Astronomers reported it in '+year+' using '+method.toLowerCase()+'.'}
  if(!systems.has(host))systems.set(host,[])
  systems.get(host).push(b)
  if(primary)(primary.planets??=[]).push(name)
  exos.push(b)
 }
 // Lead with nearby systems, then alternate stars and planets before the remaining planets.
 const expanded=[]
 for(let i=0;i<Math.max(extra.length,exos.length);i++){
  if(exos[i])expanded.push(exos[i])
  if(extra[i])expanded.push(extra[i])
 }
 return [...core,...expanded]
}

export function connections(b){
 if(b.exo)return [b.exo.primary,...systems.get(b.exo.host).map(p=>p.name)].filter(n=>n&&n!==b.name)
 if(b.name==='Jupiter'||b.type==='Moon of Jupiter')return ['Jupiter','Io','Europa','Ganymede','Callisto'].filter(n=>n!==b.name)
 if(b.name==='Sun')return ['Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune']
 return b.planets||[]
}

export function reference(b){
 const s=b.stellar,p=b.exo
 if(p)return [p.host,p.primary?starIds.get(p.hip).stellar.con:'Host system',p.method,p.vMag?.toString()||'Unknown']
 return [identity(s),s.con,s.spectral||'Unclassified',String(s.mag)]
}
export function narrative(b){
 const p=b.exo,s=b.stellar
 if(p){
  const [title,description]=methods[p.method]||['Discovery method',p.method]
  return [title,description,'Track the direction of '+p.host+'. The chart follows the system, and an ordinary telescope cannot resolve this planet separately.',
   (p.facility?p.facility+' · ':'')+p.year+'. The portrait is an illustration. The distance and sky position refer to the system.']
 }
 const factor=10**((4.85-s.absolute)/2.5)
 return ['Brightness at a common distance','Place '+b.name+' and the Sun 10 parsecs away. In visible light, '+b.name+' would appear '+display(factor>=1?factor:1/factor)+' times '+(factor>=1?'as bright as':'fainter than')+' the Sun.',
  'Look toward '+s.con+'. '+(s.mag<3?'This is one of the brighter points in the constellation.':s.mag<6?'Use a dark site away from streetlights to pick out this star.':s.mag<9?'Try binoculars under dark skies.':'A telescope and a detailed finder chart will help you locate this faint source.'),
  'Its light has traveled for about '+display(b.ly)+' years. The portrait uses an illustrative stellar surface.']
}
