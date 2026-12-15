import * as A from 'astronomy-engine'
import {observe} from './sky.js'
import {stars,planets} from './observatory.js'
import {find,fmt} from './guide.js'
import {paintSky} from './skyBackdrop.js'

// North up and east left, using the same azimuthal projection as Sky map.
export function certificate(canvas,result,city,pos){
 const {noon,evening,phase,years,nearest}=result
 const g=canvas.getContext('2d')
 canvas.width=1080
 canvas.height=1350
 paintSky(canvas)
 const gold='#f5d399',white='#fffcf7',grey='#c7d4ee'
 const text=(s,y,size,color=white,family='Georgia',x=540,max=975)=>{
  g.fillStyle=color
  g.font=size+'px '+family
  g.textAlign='center'
  g.fillText(s,x,y,max)
 }
 const circle=(x,y,r,fill)=>{
  g.fillStyle=fill
  g.beginPath()
  g.arc(x,y,r,0,Math.PI*2)
  g.fill()
 }
 g.strokeStyle='#e7c68b77'
 g.lineWidth=1.6
 g.strokeRect(26,26,1028,1298)
 text('T H E   W O R L D   O U T   T H E R E',95,24,gold,'monospace')
 text('My cosmic birthday',192,82)
 text(noon.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+'   ·   '+city+'   ·   21:00',253,34,grey,'Arial')
 g.save()
 g.translate(540,651)
 const field=g.createRadialGradient(0,0,30,0,0,332)
 field.addColorStop(0,'#1b2b4c')
 field.addColorStop(1,'#080e1d')
 circle(0,0,332,field)
 for(const r of [110,220,332,344]){
  g.strokeStyle=r>=332?'#ecc589aa':'#ccdcff29'
  g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
 }
 for(let i=0;i<120;i++){
  g.rotate(Math.PI/60)
  g.fillStyle='#ffdaa585'
  g.fillRect(-1,-343,2,i%10?5:10)
 }
 const labels=[]
 const points=[]
 for(const b of [...stars,...planets.filter(n=>n!=='Earth').map(find),find('Moon')]){
  const mag=b.stellar?.mag
  if(mag>5.6)continue
  const {alt,az}=observe(b,evening,pos,A)
  if(alt<0)continue
  const r=332*(1-alt/90),a=az*Math.PI/180
  const x=-r*Math.sin(a),y=-r*Math.cos(a)
  const size=mag==null?5.5:Math.max(1,4.6-.7*mag)
  if(size>3)circle(x,y,size*2.7,'#'+b.color+'25')
  circle(x,y,size,mag==null?gold:'#'+b.color)
  if(mag==null||mag<1.6)points.push({x,y,name:b.name,order:mag??-3})
 }
 for(const p of points.sort((a,b)=>a.order-b.order)){
  const x=p.x,y=p.y+31,w=p.name.length*6
  if(labels.length>=7||Math.hypot(Math.abs(x)+w,Math.abs(y)+14)>327||labels.some(t=>Math.abs(t.x-x)<w+t.w+10&&Math.abs(t.y-y)<35))continue
  labels.push({x,y,w})
  text(p.name,y,22,p.order===-3?gold:grey,'Arial',x)
 }
 text('N',-356,23,gold,'monospace',0)
 text('S',378,23,gold,'monospace',0)
 text('E',8,23,gold,'monospace',-369)
 text('W',8,23,gold,'monospace',369)
 g.restore()
 text('BIRTH MOON',1090,23,gold,'monospace',280)
 text('LIGHT SINCE BIRTH',1090,23,gold,'monospace',800)
 text(phase.name,1147,43,white,'Georgia',280,461)
 text(fmt(years)+' light-years',1147,43,white,'Georgia',800,455)
 text('Closest light-time match   ·   '+nearest.name+'   ·   '+fmt(nearest.ly)+' ly',1220,30,grey,'Arial')
 text('theworldoutthere.vercel.app',1282,25,gold,'monospace')
}
