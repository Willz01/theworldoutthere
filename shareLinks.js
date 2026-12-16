export const slug=name=>encodeURIComponent(name.toLowerCase().replaceAll('’','').replaceAll(' ','-'))
export const skyPath=id=>'/sky/'+id+'/'
export const objectPath=body=>body.extended?'/#'+slug(body.name):skyPath(slug(body.name))
export const routeId=({hash,pathname})=>hash.slice(1)||pathname.match(/^\/sky\/([^/]+)\/?$/)?.[1]||''
