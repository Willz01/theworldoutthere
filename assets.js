import {galaxies} from './galaxies.js'
export const photos = {
 ...Object.fromEntries(galaxies.map(g=>[g.name,g.image])),
 Pleiades:'09262','Helix Nebula':'15817','Crab Nebula':'21474',
 Io:'02308',Europa:'19048',Ganymede:'01666',Callisto:'03456',
 'Orion Nebula':'08653','Galactic Center':'13932'
}
export const maps = {
 Earth:'earth_daymap',Mercury:'mercury',Venus:'venus_atmosphere',Mars:'mars',Jupiter:'jupiter',
 Saturn:'saturn',Uranus:'uranus',Neptune:'neptune',Moon:'moon',Sun:'sun',Sky:'stars_milky_way'
}
export function urls(name){
 if(photos[name]&&/^[a-z]/.test(photos[name]))return ['publicationjpg','screen'].map(size=>'https://cdn.esahubble.org/archives/images/'+size+'/'+photos[name]+'.jpg')
 const id='PIA'+photos[name]
 return photos[name] ? ['large','orig'].map(size=>'https://images-assets.nasa.gov/image/'+id+'/'+id+'~'+size+'.jpg')
   : ['https://www.solarsystemscope.com/textures/download/2k_'+maps[name]+'.jpg']
}
export const pathFor=name=>'sky-'+(maps[name]||photos[name])+'.jpg'
