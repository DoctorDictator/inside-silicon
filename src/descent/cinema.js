import {clamp,smooth} from './scales.js';
// Coordinates in each world are normalized; the camera travels diagonally and descends toward a shared focal point.
const SHOTS=[
 {start:[19,10,29],end:[.2,.4,4.2],aim:[0,0,-1.4],fov:46},
 {start:[15,-13,20],end:[.25,-.45,2.9],aim:[0,0,.45],fov:48},
 {start:[20,-13,23],end:[.2,.2,2.3],aim:[0,0,.8],fov:49},
 {start:[16,-10,23],end:[.2,-.2,2.4],aim:[0,0,.25],fov:46},
 {start:[17,-15,23],end:[.1,-.3,1.45],aim:[0,0,.15],fov:49},
 {start:[18,-18,21],end:[.2,-.4,1.15],aim:[0,0,.28],fov:51},
 {start:[19,-21,19],end:[.2,-.4,1.05],aim:[0,0,.5],fov:54},
 {start:[18,-19,21],end:[.2,-.3,1.1],aim:[0,0,.18],fov:51},
 {start:[19,-15,21],end:[.15,-.2,2.5],aim:[0,0,.35],fov:48},
 {start:[5,-4,19],end:[.1,.1,.65],aim:[0,0,0],fov:52},
 {start:[2,-1,16],end:[.04,.04,.44],aim:[0,0,0],fov:49},
 {start:[5,-3,9],end:[2,-1,7],aim:[0,0,0],fov:44}
];
export function cameraPose(index,local,aspect=1){
 const shot=SHOTS[index],t=local<0?local:smooth(clamp(local)),fit=Math.max(1,.98/Math.max(.2,aspect)),p=Math.max(0,t);
 const position=shot.start.map((v,i)=>i===2?v*Math.pow(shot.end[i]/v,t)*(1+(fit-1)*(1-p)):v*(1-t)+shot.end[i]*t+(i===0?1:-1)*Math.sin(Math.PI*p)*1.25);
 return {position,target:shot.aim,fov:shot.fov+4*Math.sin(Math.PI*p)};
}
