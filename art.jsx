import React,{useEffect,useRef} from 'react'
import {texture,mapPixels,photo} from './surface'
import {photos} from './assets'
const sin=Math.sin,cos=Math.cos,cache=new Map()
function hash(i){let a=sin(i*127.1+311.7)*43758.5453;return a-Math.floor(a)}
function noise(x,y){
 let a=Math.floor(x),b=Math.floor(y),k=a+b*311
 x-=a;y-=b;x*=x*(3-2*x);y*=y*(3-2*y)
 return (hash(k)*(1-x)+hash(k+1)*x)*(1-y)+(hash(k+311)*(1-x)+hash(k+312)*x)*y
}
function cloud(x,y){let s=0;for(let i=1;i<=64;i*=2)s+= (noise(x*i,y*i)-.5)/i**.69;return s}
function draw(c,b,small,src,angle=0,fast=false){

 const ctx=c.getContext('2d'),n=b.name,sat=n==='Saturn',j=n==='Jupiter',star=b.ly&&b.ly<1000&&!/Pleiades|Nebula/.test(n)||n==='Sun',deep=b.galaxy||/Nebula|Center|Pleiades/.test(n)
 const w=c.width=small==='detail'?800:small?240:fast?640:!src&&photos[n]?420:1920,h=c.height=w*.65,r=w/(sat?4.8:3.6),rgb=b.color.match(/../g).map(a=>parseInt(a,16))
 if(src&&photos[n]){photo(ctx,src,deep,w,h);return}
 const pixels=src&&mapPixels(src)
 const tilt=sat?.285:j?.06:n==='Uranus'?.72:n==='Mars'?.18:0
 const axial=Math.sqrt(1-tilt*tilt)
 const gas=sat||j||n==='Uranus'||n==='Neptune'||n==='Venus'
 let pic=ctx.createImageData(w,h),p=pic.data
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
 let x=(u-w/2)/r,y=(v-h/2)/r,d=x*x+(y/(sat?.91:j?.94:1))**2,k=(v*w+u)*4
 let l=0,a=1,t=0
 const ring=Math.sqrt(x*x+(y/.285)**2)
 if(sat&&ring>1.22&&ring<2.31&&(y>0||d>1)){
 const grain=hash(Math.floor(1700*ring)),fine=hash(Math.floor(370*ring))
 const bands=.86+.06*sin(84*ring)+.04*sin(305*ring)+.13*(grain-.5)+.1*(fine-.5)
 // Inner C ring, bright B ring, Cassini division and outer A ring.
 l=bands*(ring<1.53?.55:ring<1.94?1.12:ring<2.015?.23:ring>2.25?.68:.88)
 a=ring<1.53?.25+.28*grain:ring<1.94?.99:ring<2.015?.46:ring>2.25?.73:.94
 if(Math.abs(ring-2.214)<.007||Math.abs(ring-2.265)<.003)l*=.18
 const back=-y/.285,along=x*.74+back*.67
 if(y<0&&along>0){
   const shadow=Math.hypot(.67*x-.74*back,along*.32)
   l*=.09+.91*Math.min(1,Math.max(0,(shadow-.94)*12))
 }
 t=ring<1.53?22:14
 }else if(deep){
 let m=Math.sqrt(x*x+4*y*y),f=cloud(x*4,y*6)
 l=Math.exp(-2*m)*(1.3+2*f+.45*cos(13*m-2*Math.atan2(y,x)))+Math.exp(-12*m)*3
 a=Math.min(1,l*1.6);t=f*130
 }else if(d<=1){
 let z=Math.sqrt(1-d),q=y*.96-z*.285,light=-.51*x-.38*y+.62*z
 l=.044+1.08*Math.pow(Math.max(0,light),.57)+.1*(1-z)**4
 if(pixels){
   // Inverse orthographic projection from the visible ellipsoid to its surface map.
   const vy=y/(sat?.91:j?.94:1)
   const latitude=Math.asin(Math.max(-1,Math.min(1,vy*axial-z*tilt)))
   const longitude=Math.atan2(x,z*axial+vy*tilt)
   const tx=((2.5+angle%1+longitude/(2*Math.PI)+(j?.09:0))%1)*(src.width-1)
   const ty=(.5+latitude/Math.PI)*(src.height-1)
   const ix=Math.floor(tx),iy=Math.floor(ty),fx=tx-ix,fy=ty-iy
   const top=(iy*src.width+ix)*4,bot=top+4*src.width
   const sun=-.58*x-.37*vy+.72*z
   let illumination=star?(.60+.55*Math.pow(z,.6)):(.028+1.11*Math.pow(Math.max(0,sun),gas?.52:.64))
   if(sat){
     const belt=vy*axial-z*tilt
     if(belt>0&&belt<.16)illumination*=.5+.5*Math.pow((belt-.08)/.08,4)
   }
   const limb=gas?Math.pow(1-z,3)*Math.max(0,sun+.33)*.46:0
   for(let i=0;i<3;i++){
     let color=(1-fy)*((1-fx)*pixels[top+i]+fx*pixels[top+4+i])+fy*((1-fx)*pixels[bot+i]+fx*pixels[bot+4+i])
     if(star)color=color*[1.16,1.08,.88][i]
     if(sat)color=color*[1.15,1.10,1.04][i]
     p[k+i]=color*illumination+limb*rgb[i]
   }
   p[k+3]=255
   continue
 }
 if(sat||j){
 if(j)q+=.024*cloud(x*5,y*9)
 let s=sin(q*18)+.45*sin(q*37)+.19*sin(q*140)+.12*sin(q*263)+.08*sin(q*570)
 l*=.96+.075*s-.24*q*q;t=-s*13+q*q*36
 if(sat&&q>-.015&&q<.25)l*=.64
 if(j){let storm=Math.hypot((x+.32)*4,(y-.46)*10);if(storm<1){l*=.76+.15*sin(storm*18);t=-70}}
 }else if(star){let spots=cloud(x*9,y*9),detail=noise(x*205,y*205)
 l=(.64+.57*z**.5)*(.96+.46*spots+.28*(detail-.5));t=32*z+20*spots}
 else if(n==='Neptune'||n==='Uranus')l*=1+.04*sin(q*30)+.018*sin(q*92)
 else{let f=cloud(x*5+z,y*5);l*=.94+f*.67+.22*cloud(x*49,y*49);if(n==='Mars')t=f*35}
 l+=.036*(Math.random()-.5)
 }else continue
 for(let i=0;i<3;i++)p[k+i]=(rgb[i]+i*t*.7)*l
 p[k+3]=255*a
 }
 ctx.putImageData(pic,0,0)
 if(star){
   ctx.save();ctx.translate(w/2,h/2);ctx.globalCompositeOperation='destination-over'
   for(let i=0;i<1800;i++){
     const angle=i*2*Math.PI/1800,length=r*(1.015+.05*hash(i)+.08*noise(i/25,2)**3)
     ctx.beginPath();ctx.moveTo(cos(angle)*r*.98,sin(angle)*r*.98)
     ctx.lineTo(cos(angle+.012)*length,sin(angle+.012)*length)
     ctx.strokeStyle='#'+b.color+'40';ctx.lineWidth=r*.004;ctx.stroke()
   }
   ctx.restore()
 }
}
export function Body({b,small=false,rotate=false,detail=false}){
 const ref=useRef()
 useEffect(()=>{
   let active=true
   const c=ref.current
   let current=null,angle=0,start=null,frame
   function down(e){
     if(!current||!e.isPrimary||e.button!==0)return
     c.setPointerCapture(e.pointerId)
     start={x:e.clientX,angle}
   }
   function move(e){
     if(!start||!e.isPrimary)return
     angle=start.angle-(e.clientX-start.x)/c.clientWidth
     if(!frame)frame=requestAnimationFrame(()=>{draw(c,b,false,current,angle,true);frame=null})
   }
   function end(){
     if(!start)return
     cancelAnimationFrame(frame);frame=null;start=null
     draw(c,b,false,current,angle)
   }
   if(rotate){
     c.onpointerdown=down;c.onpointermove=move
     c.onlostpointercapture=end

   }
   const show=src=>{
     if(!active)return
     current=src
     if(small){
       const key=b.name+(src?'map':'preview')+(detail?'detail':'')
       if(!cache.has(key)){
         const tile=document.createElement('canvas')
         draw(tile,b,detail?'detail':true,src);cache.set(key,tile)
       }
       const tile=cache.get(key)
       c.width=tile.width;c.height=tile.height;c.getContext('2d').drawImage(tile,0,0)
     }else draw(c,b,false,src)
     c.dataset.surface=src?'mapped':'illustrated'
   }
   show(null)
   let observer
   const load=()=>texture(b.name,small&&!detail).then(src=>{if(src)show(src)})
   if(small&&window.IntersectionObserver){
     observer=new IntersectionObserver(entries=>{
       if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load()}
     })
     observer.observe(c)
   }else load()
   return ()=>{active=false;observer?.disconnect();cancelAnimationFrame(frame);c.onpointerdown=c.onpointermove=c.onlostpointercapture=c.ondblclick=null}
 },[b,small,rotate,detail])
 const glow=b.ly||b.name==='Sun',deep=b.galaxy||/Nebula|Center|Pleiades/.test(b.name)
 return <canvas className={rotate?"rotatable":""} aria-label={b.name+' illustration'} style={{mixBlendMode:photos[b.name]?'screen':undefined,filter:glow&&!deep?'drop-shadow(0 0 '+(small?5:28)+'px #'+b.color+'99) drop-shadow(0 0 '+(small?10:62)+'px #'+b.color+'55)':undefined}} ref={ref}/>
}
export function Stars(){
 const ref=useRef()
 useEffect(()=>{
 let sky,active=true
 texture('Sky').then(src=>{if(active&&src){sky=src;paint()}})
 function paint(){
 let c=ref.current,w=c.width=innerWidth*1.5,h=c.height=innerHeight*1.5,g=c.getContext('2d')
 if(sky){
   g.save();g.translate(w*.65,h*.49);g.rotate(-.43)
   const span=Math.max(w*1.72,h*2.7)
   g.globalAlpha=.34;g.drawImage(sky,-span/2,-span/4,span,span/2)
   g.restore()
   const shade=g.createLinearGradient(0,0,w,0)
   shade.addColorStop(0,'#030406dc');shade.addColorStop(.58,'#03040614');shade.addColorStop(1,'#03040666')
   g.fillStyle=shade;g.fillRect(0,0,w,h)
 }
 for(let i=0;i<w*h/(sky?600:240);i++){
 let x=hash(i)*w,y=hash(i+55231)*h,s=hash(i+432)**7*1.45+.32
 g.fillStyle=i%4?'#e1eaff':'#ffd9b5';g.globalAlpha=hash(i+602)*.72
 if(i%199===0){g.shadowColor='#aacbff';g.shadowBlur=9;g.globalAlpha=.95;g.fillRect(x-5,y,11,.75);g.fillRect(x,y-5,.75,11);s=2.7}
 g.beginPath();g.arc(x,y,s*.7,0,7);g.fill();g.shadowBlur=0
 }}
 paint();addEventListener('resize',paint);return()=>{active=false;removeEventListener('resize',paint)}},[])
 return <canvas className="stars" ref={ref}/>
}
