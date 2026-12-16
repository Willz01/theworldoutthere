import {featured} from './sky.js'
import {slug,skyPath} from './shareLinks.js'

export const origin='https://theworldoutthere.vercel.app'
const brand='The World Out There'
const tools=[
 ['tonight','Tonight’s Sky','Find the best time to see bright stars and planets from your location. Check upcoming Moon phases, eclipses and meteor showers.','Moon'],
 ['cosmic-birthday','Cosmic Birthday','See the night sky on your birthday, discover your age on eight planets and make a star chart to share.','Orion Nebula'],
 ['solar-system','3D Solar System','Follow eight planets around the Sun. Tilt the view, change the scale and watch the orbits unfold forward or backward in time.','Jupiter']
]
export const home={
 id:'telescope',path:'/',title:brand+' · Interactive Telescope',
 description:'Explore 11,591 planets, moons, stars and deep-sky objects. See what’s above you tonight or chart the sky on the night you were born.',
 art:'Saturn',alt:brand+' — Saturn and its rings against a starry sky'
}
export const previews=[
 ...featured.map(b=>({
  id:slug(b.name),path:skyPath(slug(b.name)),title:b.name+' · '+brand,
  description:b.info,art:b.name,alt:b.name+' · '+b.type+' in the browser telescope',type:b.type
 })),
 ...tools.map(([id,label,description,art])=>({id,label,path:skyPath(id),title:label+' · '+brand,
  description,art,alt:label+' — '+art+' in the browser telescope'}))
]

function escape(value){
 return value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
export function headTags({id,path,title,description,alt}){
 const url=origin+path,image=origin+'/social/'+id+'.jpg'
 const meta={
  'description':description,'og:type':'website','og:site_name':brand,'og:locale':'en_US',
  'og:url':url,'og:title':title,'og:description':description,
  'og:image':image,'og:image:secure_url':image,'og:image:type':'image/jpeg',
  'og:image:width':'1200','og:image:height':'630','og:image:alt':alt,
  'twitter:card':'summary_large_image','twitter:title':title,
  'twitter:description':description,'twitter:image':image,'twitter:image:alt':alt
 }
 return ['<title>'+escape(title)+'</title>','<link rel="canonical" href="'+url+'">',
  ...Object.entries(meta).map(([name,value])=>'<meta '+(name.startsWith('og:')?'property':'name')+'="'+name+'" content="'+escape(value)+'">')
 ].join('\n    ')
}
