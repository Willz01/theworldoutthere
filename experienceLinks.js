import {MoonStar,Orbit,Stars} from 'lucide-react'
export const experiences=[
 ['Tonight’s sky',MoonStar,'Plan a night under the stars','tonight'],
 ['Cosmic birthday',Stars,'Chart the night you were born','cosmic-birthday'],
 ['3D Solar System',Orbit,'Fly through eight orbits','solar-system']
]
export const findTool=()=>experiences.find(x=>'#'+x[3]===location.hash)?.[0]
