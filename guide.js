import {reference,narrative} from './atlas.js'
import {bodies,observe,LY,byName} from './sky.js'
export const earth={name:'Earth',type:'Rocky planet',color:'69a2ed',size:12742,period:'365.26 days',temp:'15'}
export const find=name=>name==='Earth'?earth:byName.get(name)
export const groups=['All','Planets','Moons','Stars','Deep sky','Galaxies','Exoplanets']
export const group=b=>b.exo?'Exoplanets':b.galaxy?'Galaxies':b.ly?(/Nebula|Center|Pleiades/.test(b.name)?'Deep sky':'Stars'):b.name==='Sun'?'Stars':b.type.includes('Moon')||b.name==='Moon'?'Moons':'Planets'
export const fmt=n=>n.toLocaleString('en-US',{maximumSignificantDigits:4})
export const stamp=(date,zone)=>date.toLocaleString('en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit',timeZone:zone})
export const dir=az=>['N','NE','E','SE','S','SW','W','NW'][Math.round(az/45)%8]
export const hour=3600000
export function duration(seconds){
 if(seconds<60)return fmt(seconds)+' s'
 if(seconds<3600)return Math.floor(seconds/60)+' min '+Math.floor(seconds%60)+' s'
 if(seconds<86400)return Math.floor(seconds/3600)+' h '+Math.floor(seconds/60%60)+' min'
 if(seconds<31557600)return fmt(seconds/86400)+' days'
 return seconds>=31557600*1e6?fmt(seconds/31557600/1e6)+' million years':fmt(seconds/31557600)+' years'
}
export function separation(a,b,date,A){
 const xyz=o=>{
   if(o===earth)return [0,0,0]
   const {km,ra,dec}=observe(o,date,null,A)
   const r=ra*Math.PI/180,d=dec*Math.PI/180
   return [km*Math.cos(d)*Math.cos(r),km*Math.cos(d)*Math.sin(r),km*Math.sin(d)]
 }
 const v=xyz(a),w=xyz(b)
 return Math.hypot(...v.map((q,i)=>q-w[i]))
}
export function forecast(b,date,loc,A){
 const sun=find('Sun')
 return Array.from({length:97},(_,i)=>{
   const at=new Date(+date+i*hour/4)
   return {at,alt:observe(b,at,loc,A).alt,sun:observe(sun,at,loc,A).alt}
 })
}
export function crossing(rows,up){
 const i=rows.findIndex((p,i)=>i>0&&(up?p.alt>=0&&rows[i-1].alt<0:p.alt<0&&rows[i-1].alt>=0))
 if(i<1)return 'None in 24 h'
 const a=rows[i-1],b=rows[i]
 return new Date(+a.at+(b.at-a.at)*a.alt/(a.alt-b.alt))
}
export const phaseNames=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent']
// Reserve quarter labels for close to half-lit. At other times describe the visible shape.
export function phaseIndex(angle){
 const quadrant=Math.floor(angle/90)
 const fromQuarter=angle%90
 return (2*quadrant+(fromQuarter<3?0:fromQuarter>87?2:1))%8
}
export function phase(b,A,date){
 if(!A||b.ly||b.type==='Moon of Jupiter'||b.name==='Sun')return null
 const v=A.Illumination(b.name,date)
 const moon=b.name==='Moon'?phaseNames[phaseIndex(A.MoonPhase(date))]:null
 return {fraction:(100*v.phase_fraction).toFixed(1)+'%',mag:v.mag.toFixed(2),moon}
}
// Values rounded from JPL planetary and satellite physical parameters.
// Earth masses, gravity in m/s², density in g/cm³, sidereal spin, escape speed in km/s, composition.
export const physics={
 Earth:[1,9.81,5.51,'23 h 56 min',11.19,'Rock, metal and water'],
 Mercury:[.0553,3.7,5.43,'58.6 days',4.25,'Large iron core and a thin rocky mantle'],
 Venus:[.815,8.87,5.24,'243 days · retrograde',10.36,'Rock beneath a dense carbon dioxide atmosphere and sulfuric acid clouds'],
 Mars:[.1074,3.71,3.93,'24 h 37 min',5.03,'Basalt, iron oxides and a thin carbon dioxide atmosphere'],
 Moon:[.0123,1.62,3.34,'27.3 days',2.38,'Silicate rock and a small metal core'],
 Jupiter:[317.8,24.79,1.33,'9 h 56 min',59.5,'Hydrogen and helium over a deep metallic hydrogen layer'],
 Saturn:[95.16,10.44,.687,'≈10.7 h',35.5,'Hydrogen and helium with ammonia ice clouds'],
 Uranus:[14.54,8.87,1.27,'17 h 14 min · retrograde',21.3,'Hydrogen, helium and methane above a fluid interior'],
 Neptune:[17.15,11.15,1.64,'16 h 6 min',23.5,'Hydrogen, helium and methane above water-rich fluids'],
 Sun:[332950,274,1.41,'≈25 days at equator',617.7,'A plasma made mostly of hydrogen and helium'],
 Io:[.01495,1.8,3.53,'1.77 days',2.56,'Silicate rock with sulfur and sulfur dioxide frost'],
 Europa:[.00804,1.31,3.01,'3.55 days',2.03,'Water ice, a likely saltwater ocean and a rocky interior'],
 Ganymede:[.0248,1.43,1.94,'7.15 days',2.74,'Ice and rock over a metallic core'],
 Callisto:[.018,1.24,1.83,'16.69 days',2.44,'Rock and water ice with a dark surface']
}
// Designation, constellation, spectral class or object class, approximate apparent visual magnitude.
export const fixed={
 'Proxima Centauri':['Alpha Centauri C','Centaurus','M5.5 V','11.1'],
 Sirius:['Alpha Canis Majoris','Canis Major','A1 V + white dwarf','−1.46'],
 Vega:['Alpha Lyrae','Lyra','A0 V','0.03'],
 Polaris:['Alpha Ursae Minoris','Ursa Minor','F-type Cepheid','2.0 · variable'],
 Betelgeuse:['Alpha Orionis','Orion','M-type supergiant','Variable'],
 Altair:['Alpha Aquilae','Aquila','A7 V','0.77'],
 Arcturus:['Alpha Boötis','Boötes','K-type giant','−0.05'],
 Antares:['Alpha Scorpii','Scorpius','M-type supergiant','1.0 · variable'],
 Aldebaran:['Alpha Tauri','Taurus','K-type giant','0.85'],
 Rigel:['Beta Orionis','Orion','B-type supergiant','0.13 · variable'],
 Pleiades:['M45 · Seven Sisters','Taurus','Open cluster','1.6'],
 'Orion Nebula':['M42 · NGC 1976','Orion','Emission nebula','4.0'],
 'Crab Nebula':['M1 · NGC 1952','Taurus','Supernova remnant','8.4'],
 'Helix Nebula':['NGC 7293','Aquarius','Planetary nebula','7.6'],
 'Galactic Center':['Sagittarius A* region','Sagittarius','Galactic nucleus','Obscured by dust']
}
// Each entry pairs a physical mechanism with something the visitor can look for.
export const stories={
 Moon:['Seas without water','Dark plains on the Moon were once impact basins. Lava flooded them and cooled into basalt, creating the shapes early observers mistook for seas.','Watch the boundary between light and shadow. Long shadows there make low crater walls stand out.','1969 · Apollo 11 astronauts walked on the Sea of Tranquility.'],
 Mercury:['Ice in permanent shade','The Sun barely climbs above the horizon near Mercury’s poles. Some crater floors stay cold enough to preserve water ice even as nearby rock bakes.','Mercury stays close to the Sun in our sky. Look for an evening appearance only after sunset, with a clear western horizon.','2011 · MESSENGER became the first spacecraft to orbit Mercury.'],
 Venus:['The slowest spin','Venus spins backward and takes longer to turn once than to orbit the Sun. Its dense atmosphere traps enough heat to make it hotter than Mercury.','Watch the illuminated fraction change over months. Near Earth, Venus grows larger in the sky and can narrow into a crescent.','1970 · Venera 7 returned measurements from the surface.'],
 Mars:['A landscape shaped by water','Branching valleys, lake sediments and river deltas survive in a landscape that is now cold and dry. Perseverance is exploring one of those ancient deltas in Jezero Crater.','Its rusty color stands out even to the naked eye. Around opposition the disk grows large enough for small telescopes to resolve polar caps.','2021 · Ingenuity made the first powered flight on another planet.'],
 Jupiter:['Four moons as a clock','Io completes four orbits while Europa completes two and Ganymede completes one. Their repeated gravitational pulls keep the moons flexing and heating inside.','Look for a row of tiny lights alongside Jupiter through binoculars. Sketch the pattern and compare it a few hours later.','1979 · Voyager 1 revealed active volcanoes on Io.'],
 Saturn:['Why the rings have gaps','Every particle in the rings follows its own orbit. Near the inner edge of the Cassini Division, particles make two circuits in the time the moon Mimas makes one. Repeated tugs help clear the gap.','A small telescope can separate the rings from the planet when they are tilted toward us. Their apparent opening changes over Saturn’s 29-year orbit.','2004–2017 · Cassini orbited Saturn and flew through plumes from Enceladus.'],
 Uranus:['A summer that lasts decades','An extreme axial tilt can keep one pole facing the Sun for roughly a quarter of the planet’s 84-year orbit. The opposite pole spends that time in darkness.','Use binoculars and a detailed finder chart under dark skies. Its tiny blue-green disk is easier to distinguish at higher magnification.','1986 · Voyager 2 flew past Uranus and surveyed its moons.'],
 Neptune:['Winds beyond the sunlight','Neptune receives only about one nine-hundredth of the sunlight Earth does. Heat escaping from its interior helps drive an atmosphere with remarkably fast winds.','Find its position on a chart first. A telescope reveals a tiny blue disk, while binoculars show a star-like point.','1989 · Voyager 2 found a storm called the Great Dark Spot.'],
 Sun:['A long journey to the surface','Fusion begins in the core. Energy scatters through dense plasma before convection carries it toward the visible surface. Once light leaves that surface it takes about eight minutes to reach us.','Never look at the Sun through ordinary binoculars or a telescope. Use imagery from a solar observatory.','2018 · Parker Solar Probe launched to investigate the corona.'],
 Io:['Heat from tides','Jupiter squeezes and stretches Io as the moon moves along its slightly eccentric orbit. Friction inside the moon turns this flexing into volcanic heat.','The innermost Galilean moon moves quickly. Watch for it crossing Jupiter’s bright disk or disappearing behind the planet.','1979 · Voyager 1 caught a plume rising above the limb.'],
 Europa:['An ocean beneath the cracks','Reddish lines cross Europa’s icy shell. Changes in Jupiter’s magnetic field induce a response in Europa that fits a conducting layer of salty water.','Look for the second member of Jupiter’s four large moons in orbital order. Apparent separation changes as the moons move.','2024 · Europa Clipper launched to study conditions beneath the ice.'],
 Ganymede:['A moon with a magnetosphere','A moving metallic fluid inside Ganymede generates its magnetic field. Its auroras shift as Jupiter’s larger magnetic field changes around it.','Ganymede is often the brightest of the four Galilean moons. Watch for a bright point close to Jupiter.','1996 · Galileo detected Ganymede’s intrinsic magnetic field.'],
 Callisto:['A record of collisions','With comparatively little geological resurfacing, Callisto retains ancient impact scars. Concentric ridges stretch far beyond the center of the Valhalla impact basin.','Callisto can appear much farther from Jupiter than the other three Galilean moons. It takes over two weeks to complete one orbit.','2001 · Galileo captured a global view of Callisto in color.'],
 'Proxima Centauri':['Close but faint','Its cool photosphere emits much of its energy in the infrared. Even at just over four light-years away it is far too faint for the unaided eye.','Use a telescope and a finder chart in southern skies. The much brighter Alpha Centauri pair is a separate point nearby.','2016 · Astronomers announced evidence for the planet Proxima b.'],
 Sirius:['Two very different suns','A white dwarf circles Sirius A about once every 50 years. Sirius B packs about a solar mass into a volume comparable to Earth’s.','Follow Orion’s belt toward the brightest star in Canis Major. Low in the sky, turbulent air makes it flash in several colors.','1862 · Alvan Clark spotted Sirius B.'],
 Vega:['A star seen from above','Vega’s equator rotates fast enough to bulge out. Its poles are hotter and brighter, so our nearly pole-on view affects how luminous it appears.','Find the brightest corner of the Summer Triangle and look for the small parallelogram of Lyra beside it.','1983 · Infrared observations revealed excess radiation from surrounding dust.'],
 Polaris:['A moving north marker','Earth’s rotation axis slowly changes direction over thousands of years. Polaris is close to the north celestial pole today, but other stars will take its place.','Extend the line from Merak through Dubhe in the Big Dipper about five times. Polaris sits near the end of that line.','Its altitude above the northern horizon roughly matches your northern latitude.'],
 Betelgeuse:['When a giant dimmed','During the Great Dimming, part of the star cooled and ejected material formed dust. The dust obscured some of the visible surface.','Compare its warm orange color to blue-white Rigel across Orion. Repeat the comparison over several months.','2019–2020 · Observers recorded an unusually deep fade.'],
 Altair:['A flattened sun','Altair completes a turn in about nine hours. Its rapid spin produces a wider, cooler equator and hotter poles.','Look for Altair between two fainter stars in Aquila. Vega and Deneb complete the Summer Triangle.','2007 · Interferometry revealed detail across its distorted surface.'],
 Arcturus:['The color of expansion','As the star evolved, its outer envelope expanded and cooled. Its large surface still releases much more total light than the Sun.','Follow the curve of the Big Dipper’s handle to a bright amber point. This is the classic “arc to Arcturus.”','Its light now reaching Earth left almost four decades ago.'],
 Aldebaran:['A chance alignment','The nearby giant looks like a member of the more distant Hyades. This is a useful reminder that a constellation is a projection.','Trace Orion’s belt toward Taurus and look for the orange eye at one end of the V.','Compare its distance with the Pleiades, another cluster in Taurus.'],
 Antares:['The rival of Mars','The name recalls its reddish resemblance to Mars. Its enormous surface is cooler than the Sun’s and gives the star its distinctive color.','Look along the curved line of Scorpius. Its red heart shines low in summer from much of the northern hemisphere.','A hot blue companion orbits the red supergiant.'],
 Rigel:['A blue beacon','Very hot gas gives Rigel a blue-white color. Despite its great distance it rivals much closer stars in apparent brightness.','Look diagonally across Orion from Betelgeuse, beyond the three stars of the belt.','Rigel’s radius is roughly 74 times the Sun’s.'],
 Pleiades:['Siblings in a cloud','The cluster is roughly 100 million years old. Its brightest members are hot blue stars that illuminate fine strands of interstellar dust.','Try counting the stars with your eyes, then use binoculars. A wide field shows more of the cluster than a narrow telescope view.','The infrared image highlights dust that is hard to see by eye.'],
 'Orion Nebula':['Planets in the making','Inside the cloud, disks of dust and gas surround young stars. Light from their massive neighbors illuminates the disks and can strip away material.','Find the fuzzy patch in Orion’s sword. A small telescope can split the central Trapezium into several points of light.','Hubble images resolved planet-forming disks called proplyds.'],
 'Helix Nebula':['A glimpse of the Sun’s future','Gas from a dying star forms a vast hollow structure. Viewed roughly down its axis, the structure looks like a ring around the exposed stellar core.','Look in Aquarius from a dark site. Its light spreads across a large area, making it harder to see than its total magnitude suggests.','Infrared imagery reveals knots of cooler material in the expanding gas.'],
 'Crab Nebula':['A lighthouse in the debris','A rotating neutron star sweeps beams of radiation through space. Its wind energizes particles that make the surrounding nebula shine.','Start near Zeta Tauri at the tip of a horn of Taurus. A small telescope under dark skies can show a pale oval.','1054 · Observers recorded a new star visible even in daylight.'],
 'Galactic Center':['Weighing an invisible object','Astronomers trace tight stellar orbits around Sagittarius A*. The motions require about four million solar masses inside a very small region.','Look toward Sagittarius on a dark night. Interstellar dust hides the central black hole from visible-light telescopes.','2022 · The Event Horizon Telescope released its first image of Sagittarius A*.']
}

// Gnomonic projection centered on Jupiter. North up, increasing RA to the left.
export function jovianOffset(center,moon){
 const r=Math.PI/180,delta=(moon.ra-center.ra)*r,d=moon.dec*r,d0=center.dec*r
 const z=Math.sin(d0)*Math.sin(d)+Math.cos(d0)*Math.cos(d)*Math.cos(delta)
 const scale=center.km/(find('Jupiter').size/2)/z
 const x=-Math.cos(d)*Math.sin(delta)*scale
 const y=(Math.sin(d0)*Math.cos(d)*Math.cos(delta)-Math.cos(d0)*Math.sin(d))*scale
 return {x,y,arcmin:Math.acos(Math.min(1,Math.max(-1,z)))*60/r}
}
export const compareMeasures=[
 ['Diameter',o=>o.size&&(o.exo?.estimated?'≈ ':'')+o.size.toLocaleString('en-US')+' km'],['Temperature',o=>o.temp&&o.temp+' °C'],
 ['Rotation',o=>physics[o.name]?.[3]],['Orbit',o=>o.period],
 ...[['Gravity',1,' m/s²'],['Mass',0,' Earths'],['Density',2,' g/cm³']].map(([label,i,unit])=>
   [label,o=>physics[o.name]&&fmt(physics[o.name][i])+unit])
]

for(const b of bodies){
 if(b.extended){
  fixed[b.name]=reference(b)
  Object.defineProperty(stories,b.name,{get:()=>narrative(b)})
 }
 if(b.orbit?.gravity){
  const {gravity,density,escape}=b.orbit
  const p=physics[b.name]
  p[1]=gravity;p[2]=density;p[4]=escape
 }
}
for(const g of bodies.filter(b=>b.galaxy)){
 fixed[g.name]=['M'+g.m+' · NGC '+g.ngc,g.constellation,g.shape,g.mag]
 stories[g.name]=g.story
}
