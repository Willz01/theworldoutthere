export const photos = {
 Io:'02308',Europa:'19048',Ganymede:'01666',Callisto:'03456',
 'Orion Nebula':'08653','Galactic Center':'13932'
}
export const maps = {
 Mercury:'mercury',Venus:'venus_atmosphere',Mars:'mars',Jupiter:'jupiter',
 Saturn:'saturn',Uranus:'uranus',Neptune:'neptune',Moon:'moon',Sun:'sun',Sky:'stars_milky_way'
}
export function urls(name){
 const id='PIA'+photos[name]
 return photos[name] ? ['large','orig'].map(size=>'https://images-assets.nasa.gov/image/'+id+'/'+id+'~'+size+'.jpg')
   : ['https://www.solarsystemscope.com/textures/download/2k_'+maps[name]+'.jpg']
}
export const pathFor=name=>'sky-'+(maps[name]||photos[name])+'.jpg'
