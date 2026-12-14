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
