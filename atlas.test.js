import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bodies,featured,byName} from './sky.js'
import {measurements,orbitPoint} from './details.js'
import {connections} from './atlas.js'
import {lookup,catalogRows} from './search.js'
import {find} from './guide.js'

test('every selectable object has a unique route and finite catalog measurements',()=>{
 assert.equal(byName.size,bodies.length)
 assert.equal(new Set(bodies.map(b=>b.name.toLowerCase().replaceAll('’','').replaceAll(' ','-'))).size,bodies.length)
 for(const b of bodies){
  if(b.ly)assert.ok(b.ly>0&&b.ra>=0&&b.ra<360&&Math.abs(b.dec)<=90,b.name)
  const rows=measurements(b)
  assert.ok(rows.length,b.name)
  assert.doesNotMatch(JSON.stringify(rows),/NaN|undefined|Infinity/,b.name)
  assert.ok(connections(b).every(name=>name!==b.name&&find(name)),b.name)
 }
})
test('stellar identifiers, planets and host systems are linked and searchable',()=>{
 assert.ok(lookup('','Exoplanets').length>6000)
 assert.ok(lookup('','Stars').length>5000)
 assert.equal(lookup('HIP 32349')[0].name,'Sirius')
 assert.equal(lookup('TRAPPIST-1','Exoplanets').length,7)
 assert.equal(lookup('Proxima Centauri b')[0].name,'Proxima Cen b')
 assert.ok(connections(find('Proxima Centauri')).includes('Proxima Cen b'))
 assert.ok(connections(find('Proxima Cen b')).includes('Proxima Centauri'))
 assert.equal(catalogRows('','Exoplanets',bodies,'Nearest',new Date())[0].exo.host,'Proxima Cen')
})
test('deep sky data retain the primary catalog entry and reject duplicate placeholders',()=>{
 for(const b of featured.filter(b=>b.galaxy))assert.ok(Number(b.ngcData.MajAx)>0)
 assert.equal(find('Pinwheel').ngcData.Hubble,'SABc')
 assert.equal(find('Andromeda').ngcData.RadVel,'-300')
})
test('reference orbits start at periapsis and satisfy the focal distance',()=>{
 for(const b of bodies){
  const orbit=b.orbit
  if(orbit?.ecc==null)continue
  const {axis:a,ecc:e}=orbit
  assert.ok(a>0&&e>=0&&e<1,b.name)
  for(const t of [0,.25,.5,1]){
   const {x,y,radius}=orbitPoint(orbit,t)
   assert.ok(Math.abs(Math.hypot(x-e,y)-radius/a)<1e-8)
   if(t!==.25)assert.ok(Math.abs(radius/a-(t===.5?1+e:1-e))<1e-8)
  }
 }
})
