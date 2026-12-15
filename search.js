import {bodies,LY,observe} from './sky.js'
import {group,fixed} from './guide.js'
import {normalize} from './atlas.js'

const index=new Map()
for(const b of bodies){
 const key=normalize([b.name,b.type,group(b),b.galaxy?'Messier '+b.m:'',b.aliases,b.ngcData?.['Common names'],...(fixed[b.name]||[])].join(' '))
 index.set(b,{name:normalize(b.name),key})
}
export function lookup(q,filter='All',pool=bodies){
 const query=normalize(q)
 const first=[],prefix=[],others=[]
 for(const b of pool){
  if(filter!=='All'&&group(b)!==filter)continue
  if(!query){others.push(b);continue}
  const {name,key}=index.get(b)??{name:'earth',key:'earth'}
  if(name===query)first.push(b)
  else if(name.startsWith(query))prefix.push(b)
  else if(key.includes(query))others.push(b)
 }
 return first.concat(prefix,others)
}
export function catalogRows(q,filter,pool,sort,date,loc,A){
 const list=lookup(q,filter,pool)
 if(sort==='Nearest'){
  const km=new Map(list.map(o=>[o,o.ly?o.ly*LY:observe(o,date,loc,A).km]))
  list.sort((a,b)=>km.get(a)-km.get(b))
 }
 if(sort==='A–Z')list.sort((a,b)=>a.name.localeCompare(b.name))
 return list
}
