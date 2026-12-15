import React,{useEffect,useRef,useState} from 'react'
import {Download,Share2} from 'lucide-react'
import {maps,photos,jovianMaps,modelSource} from './assets'
import {paintSky} from './skyBackdrop'

function sourceLine(b,mapped){
 if(!mapped)return 'Artist’s impression'
 if(b.galaxy)return b.credit+' · esahubble.org/images/'+b.image+' · Cropped · CC BY 4.0'
 if(jovianMaps[b.name])return 'Surface map · NASA VTAD · '+modelSource(b.name)+' · Simulated lighting'
 if(photos[b.name]){
   const team=b.name==='Crab Nebula'?'NASA, ESA, G. Dubner and collaborators, VLA, Chandra, Spitzer, XMM-Newton and Hubble':'NASA/JPL, Caltech and DLR'
   return team+' · PIA'+photos[b.name]+' · Adapted'
 }
 return maps[b.name]?'Adapted from Solar System Scope · solarsystemscope.com/textures · CC BY 4.0':'Artist’s impression'
}

function paintCard(canvas,{b,source,distance,travel,date,local}){
 const g=canvas.getContext('2d')
 const gold='#f5d6a5',white='#fffbf3',grey='#c2c8d5'
 paintSky(canvas)
 g.textAlign='center'
 function text(value,y,font,color=white,width=1000){
   g.font=font;g.fillStyle=color;g.fillText(value,540,y,width)
 }
 function rule(y){
   g.fillStyle='#edcf9759'
   g.fillRect(64,y,952,1.5)
 }
 g.strokeStyle='#edcf9759'
 g.strokeRect(28,28,1024,1294)
 text('THE WORLD OUT THERE',95,'26px monospace',gold)
 rule(127)
 g.save()
 g.translate(540,495)
 const glow=g.createRadialGradient(0,0,85,0,0,520)
 glow.addColorStop(0,'#'+b.color+'3c');glow.addColorStop(1,'#'+b.color+'00')
 g.fillStyle=glow;g.fillRect(-525,-490,1050,980)
 for(let tick=0;tick<120;tick++){
   g.rotate(Math.PI/60)
   g.fillStyle=tick%10?'#efd9b65c':gold
   g.fillRect(-1,-340,2,tick%10?6:20)
 }
 if(!b.galaxy)g.rotate(-Math.PI/9)
 const w=b.name==='Saturn'?1050:1070
 if(photos[b.name])g.globalCompositeOperation='screen'
 g.drawImage(source,-w/2,-w*.325,w,w*.65)
 g.restore()
 text(b.type.toUpperCase(),894,'25px monospace',gold)
 text(b.name,1000,'97px Georgia, serif',white,920)
 text(distance+' from '+(local?'your location':'Earth'),1060,'38px Arial, sans-serif')
 text('Light travel time · '+travel,1112,'30px Arial, sans-serif',grey)
 rule(1157)
 const when=date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
 text(when+'   /   theworldoutthere.vercel.app',1215,'26px monospace',gold)
 const credit=sourceLine(b,source.dataset.surface==='mapped')
 const lines=['']
 g.font='20px Arial, sans-serif'
 for(const word of credit.split(' ')){
   const str=(lines.at(-1)+' '+word).trim()
   if(g.measureText(str).width>926)lines.push(word)
   else lines[lines.length-1]=str
 }
 lines.forEach((s,i)=>text(s,1260+i*24,'20px Arial, sans-serif',grey,940))
}

export default function Postcard(props){
 const preview=useRef(null)
 const [card,setCard]=useState(null),[error,setError]=useState('')
 const shot=useRef(props)
 useEffect(()=>{
   let active=true,url
   function fail(){if(active)setError('Couldn’t create this postcard. Close it and try again.')}
   try{
     paintCard(preview.current,shot.current)
     preview.current.toBlob(blob=>{
       if(!active)return
       if(!blob)return fail()
       url=URL.createObjectURL(blob)
       const file=new File([blob],shot.current.filename,{type:'image/png'})
       setCard({url,file,share:navigator.canShare?.({files:[file]})})
     },'image/png')
   }catch{fail()}
   return()=>{active=false;if(url)URL.revokeObjectURL(url)}
 },[])
 async function share(){
   try{await navigator.share({files:[card.file],title:props.b.name+' · The World Out There'})}
   catch(e){if(e.name!=='AbortError')setError('Sharing is unavailable. Download the PNG instead.')}
 }
 return <div className="postcard">
   <canvas ref={preview} width="1080" height="1350" aria-label={props.b.name+' postcard preview'}/>
   <div className="postActions">
    {card?<a className="gold" href={card.url} download={card.file.name}><Download/>Download PNG</a>:!error&&<span role="status">Preparing image…</span>}
    {card?.share&&<button className="pill" onClick={share}><Share2/>Share</button>}
   </div>
   {error&&<p role="status">{error}</p>}
 </div>
}
