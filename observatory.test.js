import test from 'node:test'
import assert from 'node:assert/strict'
import {birthday,localTime,events,meteorPeaks,nightPlan,position,project,orbitTracks,planets} from './observatory.js'
import {observe} from './sky.js'
import {find,hour} from './guide.js'
import * as A from 'astronomy-engine'

const now=new Date('2026-12-15T12:00Z')
const city=[59.33,18.07]
test('birth chart rejects unreal or future dates and handles leap days',()=>{
 for(const bad of ['','not-a-date','2023-02-29','2025-13-02','1899-12-31','2090-10-10'])assert.equal(birthday(bad,now,'UTC'),null)
 const info=birthday('2000-02-29',new Date(2001,1,28,12),'Africa/Lagos')
 assert.equal(info.days,365)
 assert.equal(info.evening.toISOString(),'2000-02-29T20:00:00.000Z')
 assert.equal(info.ages.length,8)
 assert.ok(info.ages[0].age>4&&info.ages[2].age<1)
 assert.ok(info.phase.fraction>=0&&info.phase.fraction<=1)
})
test('sky charts use local civil time in winter, summer and across midnight',()=>{
 assert.equal(localTime('2000-06-03',21,'Europe/Stockholm').getUTCHours(),19)
 assert.equal(localTime('2000-12-03',21,'Europe/Stockholm').getUTCHours(),20)
 assert.equal(localTime('2000-06-03',21,'America/New_York').toISOString(),'2000-06-04T01:00:00.000Z')
})
test('tonight excludes daylight, filters low targets and handles polar summer',()=>{
 const plan=nightPlan(now,city)
 assert.ok(plan.planets.length&&plan.stars.length)
 for(const r of [...plan.stars,...plan.planets]){
  assert.ok(r.at>=now&&r.at<=+now+24*hour&&r.alt>=5)
  assert.ok(observe(find('Sun'),r.at,city,A).alt<=-12)
  assert.equal((r.at-now)%(hour/4),0)
 }
 assert.equal(nightPlan(new Date('2026-06-21T01:00Z'),[80,15]),null)
})
test('calendar finds upcoming phases, local solar and global lunar eclipses and annual showers',()=>{
 const list=events(now,city)
 assert.equal(list.length,6)
 assert.ok(list.every((e,i)=>e.at>now&&(!i||e.at>list[i-1].at)))
 assert.equal(list.find(x=>x.label.includes('solar eclipse')).at.toISOString().slice(0,10),'2027-08-02')
 const peaks=meteorPeaks(now)
 assert.equal(peaks[0].label,'Quadrantids')
 assert.ok(peaks.every(p=>p.at>now))
})
test('orbital coordinates preserve scale, depth, and solar origin',()=>{
 const tracks=orbitTracks(now)
 assert.equal(tracks.length,8)
 for(const [i,n] of planets.entries()){
  const p=position(n,now)
  assert.deepEqual(p,tracks[i][90])
  const {x,y,z}=project(p,.6,.4,true)
  assert.ok(Math.abs(Math.hypot(x,y,z)*31-p.d)<1e-10)
 }
 const earth=position('Earth',now)
 assert.ok(earth.d>.98&&earth.d<1.02)
 assert.equal(position('Sun',now).d,0)
})

test('a 35% illuminated waxing Moon is still a crescent',()=>{
 const info=birthday('2026-12-15',new Date(2026,11,16),'Europe/Stockholm')
 assert.ok(info.phase.fraction>.3&&info.phase.fraction<.4)
 assert.equal(info.phase.name,'Waxing crescent')
})
