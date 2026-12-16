import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {home,previews,headTags,origin} from './social.js'
import {objectPath,routeId,slug} from './shareLinks.js'
import {bodies,featured} from './sky.js'
import {experiences} from './experienceLinks.js'

test('each featured object and tool has a unique route and supports legacy links',()=>{
 const ids=[...featured.map(b=>slug(b.name)),...experiences.map(x=>x[3])]
 assert.deepEqual(previews.map(p=>p.id),ids)
 assert.equal(new Set(ids).size,ids.length)
 for(const {id,path} of previews){
  assert.equal(routeId(new URL(path,origin)),id)
  assert.equal(routeId(new URL(path.slice(0,-1),origin)),id)
  assert.equal(routeId(new URL('/#'+id,origin)),id)
 }
 const pages=new Set(previews.map(p=>p.path))
 for(const b of bodies){
  const path=objectPath(b)
  assert.ok(b.extended?path.startsWith('/#'):pages.has(path),b.name)
  assert.equal(routeId(new URL(path,origin)),slug(b.name))
 }
})

test('every page has an absolute canonical link and a 1200 by 630 JPEG for Open Graph and X',()=>{
 for(const page of [home,...previews]){
  const tags=headTags(page)
  const image='/social/'+page.id+'.jpg'
  assert.ok(tags.includes('rel="canonical" href="'+origin+page.path+'"'))
  assert.ok(tags.includes('property="og:url" content="'+origin+page.path+'"'))
  assert.ok(tags.includes('name="twitter:card" content="summary_large_image"'))
  for(const key of ['og','twitter']){
   assert.ok(tags.includes('"'+key+':image" content="'+origin+image+'"'))
   assert.ok(tags.includes('"'+key+':image:alt" content="'))
  }
  assert.ok(page.description&&page.title&&page.alt)
  const jpg=readFileSync(new URL('./public'+image,import.meta.url))
  assert.equal(jpg.readUInt16BE(0),0xffd8)
  const frame=jpg.indexOf(Buffer.from([0xff,0xc0]))
  assert.ok(frame>0,page.id)
  assert.equal(jpg.readUInt16BE(frame+5),630)
  assert.equal(jpg.readUInt16BE(frame+7),1200)
 }
})

test('preview text is escaped before it goes in the page head',()=>{
 const html=headTags({...home,title:'A & B',description:'<star> "Moon"'})
 assert.ok(html.includes('<title>A &amp; B</title>'))
 assert.ok(html.includes('content="&lt;star&gt; &quot;Moon&quot;"'))
})
