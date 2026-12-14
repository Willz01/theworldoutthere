import {test} from 'node:test'
import assert from 'node:assert/strict'
import {follow} from './location.js'
test('live fixes update, stop ignores late positions',()=>{
 let next,cleared,positions=[]
 const stop=follow({watchPosition(cb){next=cb;return 0},clearWatch(id){cleared=id}},p=>positions.push(p),assert.fail)
 const send=(latitude)=>next({coords:{latitude,longitude:10}})
 send(56);send(57);stop();send(58)
 assert.deepEqual(positions,[[56,10],[57,10]])
 assert.equal(cleared,0)
})
test('unavailable, denied and timed out requests fall back cleanly',()=>{
 for(const code of [1,2,3]){
  let reject,cleared=false,reason
  follow({watchPosition(_,err){reject=err;return 1},clearWatch(){cleared=true}},assert.fail,s=>reason=s)
  reject({code});assert.ok(cleared&&reason)
 }
 follow(null,assert.fail,s=>assert.match(s,/unavailable/))
})
