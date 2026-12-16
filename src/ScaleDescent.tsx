import {useRef,useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
gsap.registerPlugin(ScrollTrigger,useGSAP);
const levels=[
 {title:'Metal interconnect',unit:'µm / schematic',text:'A stack of patterned metal layers distributes power and connects circuit nodes. Vias join one wiring layer to the next.'},
 {title:'Standard cells',unit:'sub-µm / schematic',text:'Reusable physical layouts implement small functions such as inverters, NAND gates and flip-flops. Placement and routing connect them into larger circuits.'},
 {title:'Transistor array',unit:'nm / schematic',text:'Below the wires, the transistor devices control current. Their gates receive voltages, while source and drain regions form the controlled path.'}
];
export default function ScaleDescent({reduced}:{reduced:boolean}){
 const root=useRef<HTMLElement>(null),[index,setIndex]=useState(0);
 useGSAP(()=>{
  if(reduced)return;
  const tl=gsap.timeline({scrollTrigger:{trigger:root.current,start:'top top',end:'bottom bottom',scrub:.55,onUpdate:s=>setIndex(Math.min(2,Math.floor(s.progress*3)))}});
  tl.to('.lens-metal',{scale:2.8,opacity:0,transformOrigin:'50% 50%',ease:'none',duration:1},0)
    .fromTo('.lens-cells',{scale:.58,opacity:0},{scale:1.1,opacity:1,transformOrigin:'50% 50%',ease:'none',duration:.7},.3)
    .to('.lens-cells',{scale:3,opacity:0,ease:'none',duration:1},1)
    .fromTo('.lens-devices',{scale:.5,opacity:0},{scale:1.05,opacity:1,transformOrigin:'50% 50%',ease:'none',duration:.9},1.25);
 },{scope:root,dependencies:[reduced],revertOnUpdate:true});
 const active=index;
 function selectLayer(i:number){setIndex(i);if(!reduced&&root.current){const el=root.current;const top=el.getBoundingClientRect().top+window.scrollY;const span=Math.max(0,el.offsetHeight-window.innerHeight);window.scrollTo({top:top+span*(i===0?0:i===1?.5:.95),behavior:'auto'});}}
 return <section className={'scale-descent'+(reduced?' scale-reduced':'')} id="scale" ref={root}>
 <div className="scale-sticky"><div className="scale-viewport">
 <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Schematic zoom from metal wiring through standard cells to transistors">
 <defs><pattern id="scale-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" stroke="#426044" strokeWidth=".5" fill="none"/></pattern><radialGradient id="scale-bg"><stop stopColor="#294133"/><stop offset="1" stopColor="#0a100c"/></radialGradient></defs>
 <rect width="800" height="600" fill="url(#scale-bg)"/><rect width="800" height="600" fill="url(#scale-grid)"/>
 <g className="lens-metal" style={reduced?{opacity:active===0?1:0}:undefined}>
 {Array.from({length:24},(_,i)=><g key={i} stroke="#bba56d" fill="none"><path d={`M0 ${i*26}H${235+i%5*45}L${310+i%5*45} ${i*26+65}H800`} strokeWidth={i%4===0?6:2.4} opacity=".8"/><circle cx={310+i%5*45} cy={i*26+65} r="4" fill="#ddc284"/></g>)}
 {Array.from({length:18},(_,i)=><path key={i} d={`M${i*48} 0V600`} stroke="#64948b" strokeWidth="3.3" opacity=".45"/>)}
 <rect x="320" y="220" width="160" height="160" fill="none" stroke="#efcc83" strokeWidth="2" strokeDasharray="8 5"/>
 </g>
 <g className="lens-cells" style={reduced?{opacity:active===1?1:0}:undefined}>
 {Array.from({length:48},(_,i)=>{const x=28+i%8*94,y=30+Math.floor(i/8)*90;return <g key={i}><rect x={x} y={y} width="86" height="82" fill="#203e30" stroke="#77967a"/><path d={`M${x+6} ${y+12}h74m-74 58h74`} stroke="#bb9b62" strokeWidth="4"/>{[0,1,2,3].map(j=><path key={j} d={`M${x+16+j*17} ${y+23}v35`} stroke="#6e9b87" strokeWidth="6"/>)}<text x={x+43} y={y+49} textAnchor="middle" fill="#e0c990" fontSize="11">{['INV','NAND','NOR','DFF'][i%4]}</text></g>})}
 <rect x="302" y="211" width="192" height="180" fill="none" stroke="#efcc83" strokeWidth="2" strokeDasharray="8 5"/>
 </g>
 <g className="lens-devices" style={reduced?{opacity:active===2?1:0}:undefined}>
 {Array.from({length:6},(_,i)=>{const x=90+i*111;return <g key={i}><path d={`M${x} 110V485`} stroke="#d5b673" strokeWidth="23" opacity=".8"/><rect x={x-36} y="181" width="72" height="72" rx="5" fill="#729981" stroke="#a6c7a6"/><rect x={x-36} y="348" width="72" height="72" rx="5" fill="#486f60" stroke="#89b0a1"/><path d={`M${x-46} 290H${x+46}`} stroke="#d2c18e" strokeWidth="10"/><path d={`M${x} 253V348`} stroke="#b4e8b1" strokeWidth="6" strokeDasharray="3 7" className="signal-flow"/></g>})}
 <path d="M30 110H770M30 485H770" stroke="#aa9764" strokeWidth="8"/><text x="400" y="70" textAnchor="middle" fill="#e0c990" fontSize="17" letterSpacing="3">DEVICE ARRAY / PLAN VIEW</text><text x="400" y="540" textAnchor="middle" fill="#c3c9b1" fontSize="14">CONCEPTUAL LAYOUT • NOT A PROCESS DESIGN KIT</text>
 </g></svg>
 <div className="lens-reticle" aria-hidden="true"><span>+</span></div><div className="lens-top"><span>MICROSCOPE / DESCENT</span><span>0{active+1} / 03</span></div>
 </div>
 <div className="scale-caption"><div><span className="eyebrow">{levels[active].unit}</span><h2>{levels[active].title}</h2><p>{levels[active].text}</p></div><div className="scale-indicator">{levels.map((l,i)=><button key={l.title} className={active===i?'active':''} onClick={()=>selectLayer(i)} aria-label={'View '+l.title} aria-current={active===i?'step':undefined}>0{i+1}</button>)}<span>{reduced?'SELECT LAYER':'SCROLL TO MAGNIFY'}</span></div></div>
 </div></section>
}