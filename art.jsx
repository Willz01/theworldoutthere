import React,{useEffect,useRef} from 'react'
const sin=Math.sin,cos=Math.cos,cache=new Map()
function hash(i){let a=sin(i*127.1+311.7)*43758.5453;return a-Math.floor(a)}
function noise(x,y){
 let a=Math.floor(x),b=Math.floor(y),k=a+b*311
 x-=a;y-=b;x*=x*(3-2*x);y*=y*(3-2*y)
 return (hash(k)*(1-x)+hash(k+1)*x)*(1-y)+(hash(k+311)*(1-x)+hash(k+312)*x)*y
}
function cloud(x,y){let s=0;for(let i=1;i<=64;i*=2)s+= (noise(x*i,y*i)-.5)/i**.69;return s}
function draw(c,b,small){
 const ctx=c.getContext('2d'),n=b.name,sat=n==='Saturn',j=n==='Jupiter',star=b.ly&&b.ly<1000||n==='Sun',deep=b.ly>1000
 const w=c.width=small?200:1600,h=c.height=w*.65,r=w/(sat?4.8:3.6),rgb=b.color.match(/../g).map(a=>parseInt(a,16))
 let pic=ctx.createImageData(w,h),p=pic.data
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
 let x=(u-w/2)/r,y=(v-h/2)/r,d=x*x+(y/(sat?.91:j?.94:1))**2,k=(v*w+u)*4
 let l=0,a=1,t=0
 const ring=Math.sqrt(x*x+(y/.285)**2)
 if(sat&&ring>1.22&&ring<2.31&&(y>0||d>1)){
 let bands=.78+.12*sin(69*ring)+.09*sin(310*ring)+.14*(hash(Math.floor(940*ring))-.5)
 l=bands*(ring<1.53?.48:ring<1.94?1.13:ring<2.015?.15:ring>2.25?.59:.86)
 if(y<0&&x>0&&Math.abs(x+1.48*y)<.93)l*=.14
 a=ring<1.53?.54:.97;t=17
 }else if(deep){
 let m=Math.sqrt(x*x+4*y*y),f=cloud(x*4,y*6)
 l=Math.exp(-2*m)*(1.3+2*f+.45*cos(13*m-2*Math.atan2(y,x)))+Math.exp(-12*m)*3
 a=Math.min(1,l*1.6);t=f*130
 }else if(d<=1){
 let z=Math.sqrt(1-d),q=y*.96-z*.285,light=-.51*x-.38*y+.62*z
 l=.044+1.08*Math.pow(Math.max(0,light),.57)+.1*(1-z)**4
 if(sat||j){
 if(j)q+=.024*cloud(x*5,y*9)
 let s=sin(q*18)+.45*sin(q*37)+.19*sin(q*140)+.12*sin(q*263)+.08*sin(q*570)
 l*=.96+.075*s-.24*q*q;t=-s*13+q*q*36
 if(sat&&q>-.015&&q<.25)l*=.64
 if(j){let storm=Math.hypot((x+.32)*4,(y-.46)*10);if(storm<1){l*=.76+.15*sin(storm*18);t=-70}}
 }else if(star){l=.98+.32*z+.42*cloud(x*30,y*30);t=60*z}
 else if(n==='Neptune'||n==='Uranus')l*=1+.04*sin(q*30)+.018*sin(q*92)
 else{let f=cloud(x*5+z,y*5);l*=.94+f*.67+.22*cloud(x*49,y*49);if(n==='Mars')t=f*35}
 l+=.036*(Math.random()-.5)
 }else continue
 for(let i=0;i<3;i++)p[k+i]=(rgb[i]+i*t*.7)*l
 p[k+3]=255*a
 }
 ctx.putImageData(pic,0,0)
}
export function Body({b,small=false}){
 const ref=useRef()
 useEffect(()=>{let c=ref.current
 if(small&&cache.has(b.name)){c.width=200;c.height=130;c.getContext('2d').drawImage(cache.get(b.name),0,0)}
 else{draw(c,b,small);if(small)cache.set(b.name,c)}},[b,small])
 return <canvas aria-label={b.name+' illustration'} style={{filter:b.ly||b.name==='Sun'?'drop-shadow(0 0 '+(small?6:42)+'px #'+b.color+'aa)':undefined}} ref={ref}/>
}
export function Stars(){
 const ref=useRef()
 useEffect(()=>{
 function paint(){
 let c=ref.current,w=c.width=innerWidth*1.5,h=c.height=innerHeight*1.5,g=c.getContext('2d')
 for(let i=0;i<w*h/220;i++){
 let x=hash(i)*w,y=hash(i+55231)*h,s=hash(i+432)**7*1.45+.32
 g.fillStyle=i%4?'#e1eaff':'#ffd9b5';g.globalAlpha=hash(i+602)*.72
 if(i%199===0){g.shadowColor='#aacbff';g.shadowBlur=9;g.globalAlpha=.95;g.fillRect(x-5,y,11,.75);g.fillRect(x,y-5,.75,11);s=2.7}
 g.beginPath();g.arc(x,y,s*.7,0,7);g.fill();g.shadowBlur=0
 }}
 paint();addEventListener('resize',paint);return()=>removeEventListener('resize',paint)},[])
 return <canvas className="stars" ref={ref}/>
}
