import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bodies,observe} from './sky.js'
import {earth,separation,stories,physics,fixed,forecast,crossing,find} from './guide.js'
test('catalog coverage and separation symmetry',()=>{
 const at=new Date('2026-03-20T12:00Z')
 for(const b of bodies){
  assert.ok(stories[b.name]?.length===4)
  assert.ok(physics[b.name]||fixed[b.name])
  assert.ok(Math.abs(separation(earth,b,at)/observe(b,at).km-1)<1e-10)
  assert.equal(separation(b,b,at),0)
  assert.equal(separation(b,find('Moon'),at),separation(find('Moon'),b,at))
 }
})
test('sky map forecasts are geometric, including polar targets',()=>{
 const t=new Date('2026-03-20T00:00Z')
 const rows=forecast(find('Sun'),t,[0,0])
 assert.equal(rows.length,97)
 assert.ok(rows[48].alt>85)
 assert.equal(crossing(rows,true).getUTCHours(),6)
 assert.equal(crossing(rows,false).getUTCHours(),18)
 assert.equal(crossing(forecast(find('Polaris'),t,[60,12]),false),'None in 24 h')
})

import {jovianOffset,compareMeasures} from './guide.js'
test('Jupiter chart uses east left and north up across the RA wrap',()=>{
 const center={ra:359.99,dec:0,km:700000000}
 const {x,y,arcmin}=jovianOffset(center,{ra:.01,dec:.01})
 assert.ok(x<0&&y<0&&Math.abs(x/y-2)<.0001)
 assert.ok(Math.abs(arcmin-Math.sqrt(1.8))<.0001)
 assert.equal(jovianOffset(center,center).arcmin,0)
})
test('unavailable measurements are absent for every comparison',()=>{
 for(const b of [earth,...bodies])for(const [,read] of compareMeasures){
  assert.doesNotMatch(read(b)||'',/undefined|NaN|null/)
 }
})

import {lensAt} from './lens.js'
test('lens tracks focal point, pans within limits and recenters',()=>{
 const initial={z:1,x:0,y:0}
 const z=lensAt(initial,3,100,60,700,400)
 assert.deepEqual(z,{z:3,x:-200,y:-120})
 assert.equal(lensAt(z,12,0,0,700,400).z,8)
 assert.equal(lensAt(z,3,0,0,700,400,40,0).x,-160)
 assert.deepEqual(lensAt(z,1,0,0,700,400),initial)
})
test('galaxies have image credits, calibrated positions and unique identifiers',()=>{
 const all=bodies.filter(b=>b.galaxy)
 assert.equal(new Set(all.map(b=>b.m)).size,10)
 for(const g of all){
  assert.ok(g.credit&&g.image&&g.source.includes('messier-'+g.m))
  assert.ok(Math.abs(g.dec)<=90&&g.ra>=0&&g.ra<360&&g.ly>1e6)
  assert.ok(forecast(g,new Date('2026-03-20T12:00Z'),[15,45]).every(p=>Number.isFinite(p.alt)))
 }
})
