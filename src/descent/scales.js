export const SCALES=[
 {name:'Human scale',object:'Computer',unit:'~ 1 m',color:0xd5b282},
 {name:'Machine scale',object:'Motherboard',unit:'~ 30 cm',color:0xcfa56c},
 {name:'Package scale',object:'Processor',unit:'~ 4 cm',color:0xc7ad80},
 {name:'Die scale',object:'Silicon die',unit:'~ 1 cm',color:0xc6c38b},
 {name:'Circuit scale',object:'Interconnects',unit:'~ 10 µm',color:0xe2c17a},
 {name:'Device scale',object:'Transistor',unit:'~ 100 nm',color:0x91d5bd},
 {name:'Crystal scale',object:'Silicon lattice',unit:'~ 1 nm',color:0x8ed4e9},
 {name:'Atomic scale',object:'Silicon atom',unit:'~ 0.1 nm',color:0x87baff},
 {name:'Nuclear scale',object:'Silicon-28 nucleus',unit:'~ 10 fm',color:0xe7a9a1}
];
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export function sampleJourney(progress){
 const p=clamp(Number.isFinite(progress)?progress:0)*(SCALES.length-1);
 const index=Math.min(SCALES.length-1,Math.floor(p));
 const next=Math.min(index+1,SCALES.length-1),local=p-index;
 return {index,next,local,blend:next===index?0:smooth((local-.55)/.45),active:local>=.8?next:index};
}
export function seeded(seed){return()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
