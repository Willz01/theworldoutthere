import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bodies,observe,AU,LY} from './sky.js'
test('distance bounds, horizon and parallax',()=>{
 for(let month=0;month<12;month++){
 const d=new Date(Date.UTC(2026,month,1))
 for(const b of bodies){
 let {km,alt,az}=observe(b,d,[57,12])
 assert.ok(km>0&&Math.abs(alt)<=90&&az>=0&&az<360)
 assert.ok(Math.abs(km-observe(b,d).km)<6380)
 if(b.name==='Sun')assert.ok(Math.abs(km/AU-1)<.02)
 if(b.name==='Moon')assert.ok(km>350000&&km<415000)
 if(b.name==='Saturn')assert.ok(km/AU>7.9&&km/AU<11.2)
 if(b.ly)assert.equal(km,b.ly*LY)
 }
 }
})
