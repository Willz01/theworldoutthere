export const AU=149597870.7, LY=9460730472580.8
export const bodies=[
['Moon','Natural satellite','c9c6c1',3475,'−173 to 127','27.3 days','The same hemisphere always faces Earth because the Moon spins once per orbit.'],
['Mercury','Rocky planet','afa295',4879,'167','88 days','A solar day here lasts two Mercurian years.'],
['Venus','Rocky planet','ffc982',12104,'464','225 days','Sulfuric acid clouds hide a surface hot enough to melt lead.'],
['Mars','Rocky planet','ed8559',6779,'−65','687 days','Iron oxides tint the dust red. Olympus Mons towers over the volcanic plains.'],
['Jupiter','Gas giant','ecc29b',139820,'−110','11.86 years','The Great Red Spot is a storm wider than Earth. Its clouds spin counterclockwise.'],
['Saturn','Gas giant','f4d398',116460,'−140','29.46 years','A vast system of icy rings surrounds the sixth planet from the Sun. Its average density is lower than water.'],
['Uranus','Ice giant','94e4ec',50724,'−195','84 years','With an axial tilt of about 98°, Uranus rolls almost sideways along its orbit.','William Herschel · 1781'],
['Neptune','Ice giant','528df4',49244,'−200','165 years','Astronomers predicted its position from irregularities in the motion of Uranus.','Johann Galle · 1846'],
['Sun','Star','ffad37',1392700,'5,500','~230 million years around the galaxy','Hydrogen fusion in the core supplies nearly all the energy that drives Earth’s climate.'],
['Io','Moon of Jupiter','ebcc62',3643,'−130','1.77 days','Tidal heating powers hundreds of volcanoes and paints the surface with sulfur compounds.','Galileo Galilei · 1610'],
['Europa','Moon of Jupiter','dcc6a3',3122,'−160','3.55 days','A global saltwater ocean likely lies under Europa’s fractured ice shell.','Galileo Galilei · 1610'],
['Ganymede','Moon of Jupiter','b09b85',5268,'−160','7.15 days','Larger than Mercury, Ganymede generates its own magnetic field.','Galileo Galilei · 1610'],
['Callisto','Moon of Jupiter','887d75',4821,'−140','16.69 days','Bright impact scars cover one of the oldest surfaces in the Solar System.','Galileo Galilei · 1610'],
['Proxima Centauri','Red dwarf','ff6843',214000,'2,770',null,'Our closest stellar neighbor is a flare star in the Alpha Centauri system.','Robert Innes · 1915',4.2465,217.429,-62.68],
['Sirius','Binary star','b7d7ff',2380000,'9,670',null,'The brightest star in the night sky has a faint white dwarf companion. Values describe Sirius A.',null,8.6,101.287,-16.716],
['Vega','Star','ccdfff',3900000,'9,330',null,'Rapid rotation flattens Vega at its poles. We see it nearly pole-on.',null,25,279.235,38.784],
['Polaris','Supergiant','ffe4bc',64000000,'5,740',null,'The North Star lies close to the north celestial pole. Its brightness pulses every four days.',null,447,37.95,89.264],
['Betelgeuse','Red supergiant','ff6532',null,'3,200',null,'This variable star marks Orion’s shoulder. Its distance and size remain uncertain.',null,550,88.793,7.407],
['Orion Nebula','Nebula','fa719f',null,null,null,'A stellar nursery lit by young stars in the Trapezium cluster. Look below Orion’s belt.','Recorded by Peiresc · 1610',1344,83.82,-5.39],
['Galactic Center','Milky Way core','ffe1aa',null,null,null,'Dust obscures our galaxy’s center in visible light. The radio source Sagittarius A* marks a supermassive black hole.','Sgr A* identified · 1974',26000,266.417,-29.008]
].map(([name,type,color,size,temp,period,info,discovery,ly,ra,dec])=>({name,type,color,size,temp,period,info,discovery:discovery||'Known since antiquity',ly,ra,dec}))
// Low precision Keplerian fallback. Elements relative to 2000 Jan 0 UT.
const elements={
Sun:[0,0,282.9404,1,.016709,356.047,.98560026],
Moon:[125.123,5.145,318.063,60.2666*6378/AU,.0549,115.3654,13.064993],
Mercury:[48.33,7,29.124,.3871,.205635,168.656,4.0923344],
Venus:[76.68,3.395,54.89,.72333,.00677,48.005,1.6021302],
Mars:[49.56,1.85,286.5,1.52369,.0934,18.602,.5240208],
Jupiter:[100.45,1.303,273.877,5.20256,.0485,19.895,.0830853],
Saturn:[113.66,2.489,339.394,9.55475,.05555,316.967,.03344423],
Uranus:[74, .773,96.66,19.1817,.0473,142.59,.0117258],
Neptune:[131.78,1.77,272.846,30.058,.008606,260.247,.00599515]}
const R=Math.PI/180,C=Math.cos,S=Math.sin
function orbit(n,d){
 let [node,i,w,a,e,m,v]=elements[n]
 if(n==='Moon'){node-=.0529538*d;w+=.1643573*d}
 if(n==='Sun')w+=.00004709*d
 let M=(m+d*v)*R,E=M
 for(let k=0;k<12;k++)E=M+e*S(E)
 let x=a*(C(E)-e),y=a*Math.sqrt(1-e*e)*S(E),r=Math.hypot(x,y),u=Math.atan2(y,x)+w*R
 node*=R;i*=R
 return [r*(C(node)*C(u)-S(node)*S(u)*C(i)),r*(S(node)*C(u)+C(node)*S(u)*C(i)),r*S(u)*S(i)]
}
export function observe(b,date,loc,A){
 let d=date.getTime()/86400000-10956,lat=(loc?.[0]||0)*R,lst=(280.46061837+360.98564736629*(d-1.5)+(loc?.[1]||0))*R
 let {ra,dec}=b,km=b.ly*LY
 if(b.type==='Moon of Jupiter'){
 const parent=observe(bodies.find(o=>o.name==='Jupiter'),date,loc,A)
 if(!A?.JupiterMoons)return parent
 const v=A.GeoVector('Jupiter',date,true),o=loc?A.ObserverVector(date,new A.Observer(...loc,0),false):{x:0,y:0,z:0}
 const moon=A.JupiterMoons(new Date(date.getTime()-parent.km/299792.458*1000))[b.name.toLowerCase()]
 const vector=new A.Vector(v.x+moon.x-o.x,v.y+moon.y-o.y,v.z+moon.z-o.z,v.t)
 const eq=A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(date),vector))
 const h=loc?A.Horizon(date,new A.Observer(...loc,0),eq.ra,eq.dec):{}
 return {km:vector.Length()*AU,alt:h.altitude,az:h.azimuth}
 }
 if(!b.ly){
 if(A){
 const o=loc?new A.Observer(...loc,0):null
 if(o){const p=A.Equator(b.name,date,o,true,true),h=A.Horizon(date,o,p.ra,p.dec)
 return {km:p.dist*AU,alt:h.altitude,az:h.azimuth}}
 return {km:A.GeoVector(b.name,date,true).Length()*AU}
 }
 let sun=orbit('Sun',d),[x,y,z]=orbit(b.name,d).map((v,j)=>v+(['Sun','Moon'].includes(b.name)?0:sun[j]))
 let t=23.439*R
 ;[y,z]=[y*C(t)-z*S(t),y*S(t)+z*C(t)]
 if(loc){x-=6378/AU*C(lat)*C(lst);y-=6378/AU*C(lat)*S(lst);z-=6378/AU*S(lat)}
 km=AU*Math.hypot(x,y,z);ra=Math.atan2(y,x)/R;dec=Math.atan2(z,Math.hypot(x,y))/R
 }
 let h=lst-ra*R,q=dec*R
 return {km,alt:Math.asin(S(lat)*S(q)+C(lat)*C(q)*C(h))/R,az:(Math.atan2(-C(q)*S(h),S(q)*C(lat)-C(q)*S(lat)*C(h))/R+360)%360}
}
