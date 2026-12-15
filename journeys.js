import {bodies} from './sky.js'

export const tours=[
 {
  title:'The seven planets',cover:'Saturn',intro:'Travel outward from Mercury to Neptune and compare the worlds beyond Earth.',
  stops:[
   ['Mercury','Find the craters. Near the poles, some crater floors never see sunlight.'],
   ['Venus','That smooth blanket of clouds hides a rocky surface hotter than Mercury’s.'],
   ['Mars','Look for the dark markings against the iron-rich red dust.'],
   ['Jupiter','Trace the alternating cloud bands. Neighboring bands can flow in opposite directions.'],
   ['Saturn','Look for the dark gap in the rings. Repeated pulls from the moon Mimas help keep it clear.'],
   ['Uranus','Compare the quiet blue-green atmosphere with Jupiter’s bold stripes.'],
   ['Neptune','The outermost planet receives about one nine-hundredth of the sunlight that Earth does.']
  ]
 },
 {
  title:'Jupiter and its moons',cover:'Jupiter',intro:'Follow four very different moons from volcanic Io to ice-covered Callisto.',
  stops:[
   ['Jupiter','Open View details and choose Track Jupiter’s moons to see their positions change over a day.'],
   ['Io','The yellow and orange patches are signs of sulfur deposited by volcanoes.'],
   ['Europa','Trace the long cracks in the ice. An ocean probably lies beneath this shell.'],
   ['Ganymede','Look for the contrast between older, dark terrain and paler, grooved plains.'],
   ['Callisto','Count the bright impacts. Callisto’s ancient surface keeps a record of billions of years of collisions.']
  ]
 },
 {
  title:'The lives of stars',cover:'Orion Nebula',intro:'See where stars form, how they change, and what they leave behind.',
  stops:[
   ['Orion Nebula','New stars form in dense pockets of this cloud of gas and dust.'],
   ['Sun','Our star is in the long, stable stage of fusing hydrogen in its core.'],
   ['Arcturus','As a star expands into a giant, its surface cools and its light turns orange.'],
   ['Helix Nebula','A star like the Sun can shed its outer layers, leaving a hot white dwarf in the middle.'],
   ['Betelgeuse','A much more massive star takes a different path. This red supergiant will eventually explode.'],
   ['Crab Nebula','A supernova seen in 1054 left these filaments and a spinning neutron star.']
  ]
 },
 {
  title:'Beyond the Milky Way',cover:'Whirlpool',intro:'Spot companions, dust lanes and spiral arms in five distant galaxies.',
  stops:[
   ['Andromeda','Look for the smaller satellite galaxies near the tilted disk.'],
   ['Triangulum','Blue clusters of young stars help trace the spiral arms.'],
   ['Whirlpool','Follow an arm toward the smaller companion that helped shape this spiral.'],
   ['Sombrero','Almost edge-on, a ring of dust looks like a dark stripe across the bright bulge.'],
   ['Virgo A','This huge elliptical galaxy is home to M87*, the first black hole whose shadow was imaged.']
  ]
 }
]
const all=bodies.map(o=>o.name)
const indices=new Map(all.map((name,i)=>[name,i]))
export function route(name,tour=null){
 const names=tour?tour.stops.map(([n])=>n):all
 const index=tour?names.indexOf(name):indices.get(name)??-1
 if(index<0)throw new Error('Unknown tour stop: '+name)
 const at=step=>names[((index+step)%names.length+names.length)%names.length]
 return {names,index,at,tip:tour?.stops[index][1],last:!!tour&&index===names.length-1}
}
