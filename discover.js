import {observe} from './sky.js'
import {find,duration} from './guide.js'

export const phaseNames=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent']
export const phaseTips=[
 'A dark lunar disk leaves more contrast for faint targets. Try the Orion Nebula when it is above your horizon.',
 'Look for a faint glow on the unlit side. That is sunlight reflected from Earth back onto the Moon.',
 'Small craters cast long shadows along the boundary between day and night. Follow that line with binoculars.',
 'More of the disk catches sunlight each night. Look for the dark volcanic plains against the brighter highlands.',
 'The broad dark plains are easy to trace. Craters look flatter because shadows near the middle of the disk are short.',
 'The bright edge is shrinking. Watch the line of sunset advance across the lunar surface from night to night.',
 'The opposite half is lit compared with first quarter. Look in the morning sky to see the Moon high above the horizon.',
 'The slim crescent is heading toward new moon. Look for it in the eastern sky before sunrise.'
]
const rad=Math.PI/180
function longitude({ra,dec}){
 const e=23.439*rad
 return Math.atan2(Math.sin(ra*rad)*Math.cos(e)+Math.tan(dec*rad)*Math.sin(e),Math.cos(ra*rad))/rad
}
export function phaseAt(date,A){
 const moon=observe(find('Moon'),date,null,A)
 const angle=A?A.MoonPhase(date):(longitude(moon)-longitude(observe(find('Sun'),date,null,null))+360)%360
 const fraction=A?A.Illumination('Moon',date).phase_fraction:(1-Math.cos(angle*rad))/2
 const i=Math.round(angle/45)%8
 return {date,name:phaseNames[i],tip:phaseTips[i],fraction,waxing:angle<180,km:moon.km}
}
export function weekFrom(date,offset,A){
 return Array.from({length:7},(_,i)=>phaseAt(new Date(date.getFullYear(),date.getMonth(),date.getDate()+offset+i,21),A))
}
export function shadow(fraction,waxing,x,z){
 const cos=2*fraction-1
 const sin=(waxing?1:-1)*Math.sqrt(Math.max(0,1-cos*cos))
 return Math.max(0,Math.min(1,x*sin+z*cos))
}

export const waypoints=['Moon','Sun','Saturn','Proxima Centauri','Sirius','Pleiades','Orion Nebula','Crab Nebula','Galactic Center','Andromeda','Whirlpool','Virgo A']
export function lightTime(name,date,loc,A){
 const b=find(name)
 const seconds=observe(b,date,loc,A).km/299792.458
 return {seconds,label:duration(seconds)}
}

export const questions=[
 ['Which planet has the shortest day?', 'Jupiter', 'Mars','Venus','Mercury','Jupiter spins once in just under ten hours.'],
 ['Which moon has active sulfur-rich volcanoes?', 'Io','Europa','Callisto','Ganymede','Tidal forces heat Io’s interior and power its volcanoes.'],
 ['Which galaxy contains the black hole M87*?', 'Virgo A','Whirlpool','Andromeda','Sombrero','Virgo A is another name for Messier 87.'],
 ['Which star is closest to the Sun?', 'Proxima Centauri','Sirius','Vega','Polaris','Light takes just over four years to reach us from Proxima Centauri.'],
 ['Which planet rotates almost on its side?', 'Uranus','Jupiter','Mercury','Neptune','Uranus has an axial tilt of about 98 degrees.'],
 ['Which planet has the hottest surface?', 'Venus','Mars','Mercury','Earth','The thick atmosphere of Venus traps heat, bringing the surface to about 464 °C.'],
 ['Which object is a remnant of a supernova seen in 1054?', 'Crab Nebula','Pleiades','Orion Nebula','Helix Nebula','The explosion left a pulsar surrounded by expanding filaments of gas.'],
 ['Which moon is larger than Mercury?', 'Ganymede','Europa','Io','Moon','Ganymede measures about 5,262 km across. Mercury measures about 4,879 km.'],
 ['Which is the brightest star in the night sky?', 'Sirius','Vega','Polaris','Rigel','Sirius looks especially bright because it is luminous and relatively close to Earth.'],
 ['Which planet takes longer to spin once than to orbit the Sun?', 'Venus','Earth','Mars','Mercury','Venus takes about 243 Earth days to spin once and 225 to orbit the Sun.']
]
function shuffle(list){
 const copy=[...list]
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  const t=copy[i];copy[i]=copy[j];copy[j]=t
 }
 return copy
}
export function round(){
 return shuffle(questions).slice(0,5).map(q=>({question:q[0],answer:q[1],choices:shuffle(q.slice(1,5)),why:q[5]}))
}
