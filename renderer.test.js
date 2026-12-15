import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bodies} from './sky.js'
import {maps,photos,pathFor} from './assets.js'
import {draw} from './renderer.js'

const moons=bodies.filter(b=>b.type==='Moon of Jupiter')
test('Galilean moons ship with both globe and thumbnail textures',()=>{
 assert.equal(moons.length,4)
 for(const {name} of moons){
  assert.ok(maps[name])
  assert.equal(photos[name],undefined)
  for(const preview of [true,false]){
   const file=readFileSync(new URL('./public/'+pathFor(name,preview),import.meta.url))
   assert.equal(file.toString('ascii',8,12),'WEBP')
  }
 }
})

function render(body,angle){
 // Use a longitude ramp to make rotation observable without browser image decoding.
 const src={width:64,height:32,data:Uint8ClampedArray.from({length:64*32*4},(_,i)=>50+((i>>2)%64)*3)}
 let pixels
 const ctx={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:image=>{pixels=image.data}
 }
 const canvas={getContext:()=>ctx}
 draw(canvas,body,true,src,angle)
 const {width:w,height:h}=canvas
 return (x,y)=>pixels.slice(((h/2+y)*w+w/2+x)*4,((h/2+y)*w+w/2+x)*4+4)
}

test('rotating a moon leaves space transparent and its unlit side opaque',()=>{
 for(const b of moons){
  const front=render(b,0),side=render(b,.25)
  assert.notEqual(front(0,0)[0],side(0,0)[0])
  for(const pixel of [front,side]){
   // At thumbnail resolution the disk radius is 100 px.
   for(const [x,y] of [[85,85],[-85,85],[85,-85],[-85,-85],[101,0],[0,-101]]){
    assert.equal(pixel(x,y)[3],0,b.name)
   }
   assert.equal(pixel(92,30)[3],255,b.name)
   assert.ok(pixel(92,30)[0]<pixel(0,0)[0],b.name)
   assert.equal(pixel(0,0)[3],255,b.name)
  }
 }
})
