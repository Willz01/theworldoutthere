import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tours,route} from './journeys.js'
import {bodies} from './sky.js'

test('the explorer steps through every object and wraps in both directions',()=>{
 for(const [i,b] of bodies.entries()){
  const r=route(b.name)
  assert.equal(r.index,i)
  assert.equal(r.at(1),bodies[(i+1)%bodies.length].name)
  assert.equal(route(r.at(-1)).at(1),b.name)
  assert.equal(r.at(bodies.length),b.name)
 }
})
test('every guided tour has real targets, an observation at each stop and a final stop',()=>{
 for(const tour of tours){
  const names=tour.stops.map(([name])=>name)
  assert.equal(new Set(names).size,names.length)
  assert.ok(names.includes(tour.cover))
  for(const [i,name] of names.entries()){
   assert.ok(bodies.some(b=>b.name===name))
   const r=route(name,tour)
   assert.ok(r.tip.length>20)
   assert.equal(r.last,i===names.length-1)
   assert.equal(r.at(1),names[(i+1)%names.length])
  }
 }
})
