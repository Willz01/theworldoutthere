// The backdrop is decorative. Coordinates and the navigable star map use the atlas.
function random(seed){
 return ()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
}

let dust
function makeDust(){
 // Cache a faint, turbulent band at a fixed resolution, even on Retina displays.
 if(dust)return dust
 dust=document.createElement('canvas')
 const w=dust.width=960,h=dust.height=480,ctx=dust.getContext('2d')
 const rand=random(7301),grid=Float32Array.from({length:65536},rand)
 const smooth=t=>t*t*(3-2*t)
 function sample(x,y){
  const u=Math.floor(x),v=Math.floor(y),px=smooth(x-u),py=smooth(y-v)
  const k=u+v*256
  const a=grid[k&65535]*(1-px)+grid[(k+1)&65535]*px
  const b=grid[(k+256)&65535]*(1-px)+grid[(k+257)&65535]*px
  return a*(1-py)+b*py
 }
 const img=ctx.createImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h-.5,k=(y*w+x)*4
  const offset=v+.13*(sample(u*7,v*4)-.5)
  const band=Math.exp(-44*offset*offset)
  const lane=.32+.68*(1-Math.exp(-1250*offset*offset))
  let density=0
  for(let f=1;f<=64;f*=2)density+=(sample(u*8*f,offset*7*f)-.45)/Math.sqrt(f)
  const opacity=band*lane*Math.max(0,.35+density)*(.52+.48*rand())
  const warm=sample(u*4,2+v*6)
  img.data[k]=98+145*warm
  img.data[k+1]=147+50*warm
  img.data[k+2]=240-88*warm
  img.data[k+3]=opacity*58
 }
 ctx.putImageData(img,0,0)
 return dust
}

export function paintSky(canvas,sky){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,portrait=w<h
 const rand=random(88)
 g.fillStyle='#030509'
 g.fillRect(0,0,w,h)
 g.save()
 g.translate(w*(portrait?.54:.64),h*(portrait?.32:.41))
 g.rotate(portrait?-.56:-.47)
 const span=Math.max(w*1.52,h*1.65)
 if(sky){
  g.globalAlpha=.54
  g.drawImage(sky,-span/2,-span/4,span,span/2)
 }
 g.globalCompositeOperation='screen'
 g.globalAlpha=1
 g.drawImage(makeDust(),-span/2,-span/4,span,span/2)
 g.restore()
 const shade=portrait?g.createLinearGradient(0,0,0,h):g.createLinearGradient(0,0,w,0)
 shade.addColorStop(0,portrait?'#03050940':'#030509ee')
 shade.addColorStop(portrait?.66:.43,portrait?'#030509bc':'#03050938')
 shade.addColorStop(1,portrait?'#030509ee':'#03050915')
 g.fillStyle=shade
 g.fillRect(0,0,w,h)
 const unit=Math.max(.85,Math.min(w,h)/860)
 const count=Math.min(6400,Math.round(w*h/(unit*unit*295)))
 for(let i=0;i<count;i++){
  const x=rand()*w,y=rand()*h,r=unit*(.26+rand()**7*.93)
  g.fillStyle=i%4?'#d9e8ff':'#ffe6c4'
  g.globalAlpha=(.16+rand()*.7)*(portrait&&y>h*.55||!portrait&&x<w*.36?.55:1)
  if(i%173===0){
   g.shadowColor=i%2?'#aacbff':'#ffce94';g.shadowBlur=8*unit
   g.globalAlpha=.74
   g.fillRect(x-4*unit,y,8*unit,.7*unit)
   g.fillRect(x,y-5*unit,.7*unit,10*unit)
  }
  g.beginPath();g.arc(x,y,i%173?r:1.35*unit,0,Math.PI*2);g.fill();g.shadowBlur=0
 }
 g.globalAlpha=1
}
