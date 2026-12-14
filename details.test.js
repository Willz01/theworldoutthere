import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bodies,observe} from './sky.js'
import {find,fixed} from './guide.js'
import {fieldData} from './details.js'

const data=b=>fieldData(b,observe(b,new Date('2026-12-14T20:00:00Z')).km,fixed[b.name]?.[3])
test('Every field guide has readable stats and an overview',()=>{
 for(const b of bodies){
  const card=data(b)
  assert.match(card.range,/ (km|ly)$/)
  assert.ok(card.light&&card.overview.Discovery)
  for(const rows of [card.overview,card.distance,card.properties]){
   for(const value of Object.values(rows).filter(Boolean))assert.doesNotMatch(String(value),/undefined|NaN|Infinity|null/)
  }
 }
})
test('Field guide distinguishes objects with and without a measured diameter',()=>{
 const saturn=data(find('Saturn')),andromeda=data(find('Andromeda'))
 assert.equal(saturn.overview.Orbits,'Sun')
 assert.equal(saturn.properties['Atmospheric temperature'],'−140 °C')
 assert.equal(data(find('Europa')).overview.Orbits,'Jupiter')
 assert.equal(andromeda.range,'2.5 million ly')
 assert.equal(andromeda.light,'2.5 million years')
 assert.ok(!andromeda.properties['Mean diameter'])
 assert.ok(andromeda.distance['Apparent extent'])
})
