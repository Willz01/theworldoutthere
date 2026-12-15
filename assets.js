import {galaxies} from './galaxies.js'
export const photos = {
 ...Object.fromEntries(galaxies.map(g=>[g.name,g.image])),
 Pleiades:'09262','Helix Nebula':'15817','Crab Nebula':'21474',
 'Orion Nebula':'08653','Galactic Center':'13932'
}
// Base-color textures bundled with the app, extracted from NASA VTAD's glTF models.
export const jovianMaps = {Io:'io',Europa:'europa',Ganymede:'ganymede',Callisto:'callisto'}
export const modelSource=name=>'https://science.nasa.gov/resource/'+jovianMaps[name]+'-3d-model/'
export const maps = {
 ...jovianMaps,
 Earth:'earth_daymap',Mercury:'mercury',Venus:'venus_atmosphere',Mars:'mars',Jupiter:'jupiter',
 Saturn:'saturn',Uranus:'uranus',Neptune:'neptune',Moon:'moon',Sun:'sun',Sky:'stars_milky_way'
}
export function urls(name){
 if(jovianMaps[name])return []
 if(photos[name]&&/^[a-z]/.test(photos[name]))return ['publicationjpg','screen'].map(size=>'https://cdn.esahubble.org/archives/images/'+size+'/'+photos[name]+'.jpg')
 const id='PIA'+photos[name]
 return photos[name] ? ['large','orig'].map(size=>'https://images-assets.nasa.gov/image/'+id+'/'+id+'~'+size+'.jpg')
   : ['https://www.solarsystemscope.com/textures/download/2k_'+maps[name]+'.jpg']
}
export const pathFor=(name,preview=false)=>jovianMaps[name]
 ? (preview?'preview-':'sky-')+jovianMaps[name]+'.webp'
 : 'sky-'+(maps[name]||photos[name])+'.jpg'
