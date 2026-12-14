import {AU} from './sky.js'
import {duration,earth,fixed,fmt,group,physics} from './guide.js'

export function fieldData(b,km,mag){
 const {name,ly,type,period,size,temp}=b
 const p=physics[name],s=fixed[name]
 const giant=type.endsWith('giant')&&!ly
 const star=group(b)==='Stars'
 const range=ly ? (ly>=1e6?fmt(ly/1e6)+' million ly':fmt(ly)+' ly')
   : km>=1e9?fmt(km/1e9)+' billion km':km>=1e6?fmt(km/1e6)+' million km':fmt(km)+' km'
 const light=duration(km/299792.458)
 const parent=type==='Moon of Jupiter'?'Jupiter':name==='Moon'?'Earth':name==='Sun'?'Milky Way center':'Sun'
 const overview={
  Discovery:b.discovery,
  Designation:s?.[0],
  Constellation:s?.[1],
  'Spectral class':star?s?.[2]:undefined,
  'Apparent extent':b.extent,
  Orbits:period&&parent,
  'Orbital period':period,
  Composition:p?.[5]
 }
 const distance={
  Distance:ly?fmt(ly)+' light-years':Math.round(km).toLocaleString('en-US')+' km',
  'Astronomical units':fmt(km/AU)+' AU',
  'One-way light time':light,
  'Visual magnitude':mag,
  'Apparent extent':b.extent,
  'Angular diameter':size&&fmt(2*Math.asin(size/2/km)*206264.806)+'″'
 }
 const properties={
  'Mean diameter':size&&'≈ '+size.toLocaleString('en-US')+' km',
  'Earth diameters':size&&fmt(size/earth.size)+' ×',
  [giant?'Atmospheric temperature':star?'Photosphere':'Surface temperature']:temp&&temp+' °C',
  'Rotation period':p?.[3],
  'Mass in Earths':p&&fmt(p[0]),
  [giant?'Cloud-level gravity':'Gravity']:p&&p[1]+' m/s²',
  'Mean density':p&&p[2]+' g/cm³',
  'Escape velocity':p&&p[4]+' km/s'
 }
 return {range,light,overview,distance,properties}
}
