import {test} from 'node:test'
import assert from 'node:assert/strict'
import {weekFrom,phaseAt,shadow,waypoints,lightTime,round,questions} from './discover.js'
import {find} from './guide.js'
test('calendar uses consecutive local evenings across month and year boundaries',()=>{
 const w=weekFrom(new Date(2026,11,30),0)
 assert.deepEqual(w.map(x=>x.date.getDate()),[30,31,1,2,3,4,5])
 assert.ok(w.every(p=>p.date.getHours()===21&&p.fraction>=0&&p.fraction<=1&&p.name&&p.tip))
 const newMoon=phaseAt(new Date('2024-04-08T18:20:00Z'))
 assert.ok(newMoon.fraction<0.01)
})
test('illuminated area matches the requested fraction and changes sides',()=>{
 for(const fraction of [0,.15,.5,.75,1]){
  let lit=0,all=0
  for(let i=-100;i<=100;i++)for(let j=-100;j<=100;j++){
   const x=i/100,y=j/100,z=Math.sqrt(1-x*x-y*y)
   if(!Number.isFinite(z))continue
   all++
   if(shadow(fraction,true,x,z)>0)lit++
  }
  assert.ok(Math.abs(lit/all-fraction)<.01)
 }
 assert.ok(shadow(.5,true,.5,.866)>0&&shadow(.5,false,.5,.866)===0)
})
test('light travel times increase along the timeline',()=>{
 const times=waypoints.map(n=>lightTime(n,new Date('2026-12-14T18:00Z')).seconds)
 assert.ok(times.every((t,i)=>Number.isFinite(t)&&(!i||times[i-1]<t)))
})
test('quiz has five different questions with exactly one correct choice each',()=>{
 for(const q of questions)assert.ok(find(q[1]))
 for(let i=0;i<20;i++){
  const deck=round()
  assert.equal(new Set(deck.map(q=>q.question)).size,5)
  for(const q of deck)assert.ok(q.why&&q.choices.includes(q.answer)&&new Set(q.choices).size===4)
 }
})
