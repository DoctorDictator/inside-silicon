import { useState, useId } from 'react';
import type { ReactNode } from 'react';

type Item={name:string;short:string;description:string;signal:string};
const boardParts:Item[]=[
 {name:'Voltage regulator (VRM)',short:'VRM',description:'A switching regulator converts the incoming power rail into the low, stable voltage the processor needs. MOSFETs switch, inductors smooth current, and capacitors reduce voltage ripple. It is a power circuit, not a data bus.',signal:'Power: regulator → decoupling → CPU'},
 {name:'Processor socket',short:'CPU',description:'The socket or soldered package contacts route power, ground, memory signals and high-speed I/O between motherboard and processor. Thousands of individual electrical connections may be involved; this diagram shows only a few.',signal:'Data: CPU ↔ memory / PCIe'},
 {name:'Memory modules',short:'DRAM',description:'A memory controller issues commands and addresses over the memory channel. A DRAM chip selects a row, senses tiny capacitor charges, and returns data; charge must periodically be refreshed.',signal:'Data: memory controller ↔ DIMM'},
 {name:'PCI Express interface',short:'PCIe',description:'PCIe carries packets over high-speed differential pairs. Each lane has a transmit pair and a receive pair. Devices such as SSDs and GPUs communicate through those lanes.',signal:'Packets: root complex ↔ endpoint'},
 {name:'Decoupling capacitors',short:'CAP',description:'Tiny capacitors close to the power pins supply brief bursts of current while reducing high-frequency voltage fluctuations. They complement, rather than replace, the voltage regulator.',signal:'Power: local charge reservoir'},
 {name:'Copper traces and vias',short:'PCB',description:'Copper traces connect pads on a board layer. Plated vias connect layers. The insulating substrate separates conductors; continuous reference planes help provide return paths for fast signals.',signal:'Signals: trace → via → trace'}
];
const packageParts:Item[]=[
 {name:'Heat spreader',short:'IHS',description:'A metal lid distributes heat from a small hot die over a larger surface, where a cooler removes it. Not every processor package uses a lid.',signal:'Heat ↑ toward cooler'},
 {name:'Thermal interface',short:'TIM',description:'A thin thermal interface material fills microscopic gaps between the die and heat spreader, lowering thermal resistance. Its electrical role is not to route data.',signal:'Heat: die → interface → lid'},
 {name:'Silicon die',short:'DIE',description:'The die contains patterned transistors and many metal interconnect layers. It is flipped face-down in a typical flip-chip package so electrical contacts face the substrate.',signal:'Logic and memory circuits'},
 {name:'Microbumps / flip-chip bumps',short:'BUMP',description:'Small conductive joints connect die pads to package wiring. Bump technology and scale vary; larger flip-chip bumps are shown schematically here.',signal:'Power and signals: die ↔ substrate'},
 {name:'Package substrate',short:'SUB',description:'A multilayer organic or other substrate redistributes tightly spaced die connections to wider-spaced external contacts. It also carries power and ground planes.',signal:'Fan-out routing'},
 {name:'External contacts',short:'LGA',description:'Land grid array contacts mate to a socket; ball grid arrays instead use solder balls. The package illustrated uses an LGA-like interface.',signal:'Package ↔ motherboard'}
];
const dieParts:Item[]=[
 {name:'Instruction fetch and decode',short:'FRONT END',description:'Fetch reads instruction bytes, typically through an instruction cache. Decode interprets opcodes and operands and may translate instructions into internal operations. Branch prediction guesses control flow to keep the front end busy.',signal:'PC → fetch → decode → issue'},
 {name:'Integer execution unit',short:'ALU',description:'Combinational logic calculates arithmetic, bitwise operations and comparisons. A ripple-carry adder is a useful simple example; real high-speed ALUs commonly use faster carry structures.',signal:'Operands → ALU → result'},
 {name:'Register file',short:'REG',description:'Registers hold values close to execution units. Read ports deliver operands and write ports store results; physical registers and renaming are used in many out-of-order processors.',signal:'Read → execute → write back'},
 {name:'Level-one cache',short:'L1',description:'An L1 cache stores recently accessed instructions or data in small fast SRAM arrays. Tag comparison determines whether the requested address is present.',signal:'Address → tag check → bytes'},
 {name:'Shared cache',short:'L2 / LLC',description:'Larger cache levels retain more data but often take longer to access. Cache coherence coordinates copies when multiple cores access shared memory.',signal:'L1 miss → lower cache level'},
 {name:'Interconnect and memory controller',short:'FABRIC',description:'On-chip links carry requests between cores, caches, I/O and the memory controller. The controller schedules external DRAM transactions.',signal:'Core ↔ cache ↔ DRAM'}
];
const regions=[
 {x:32,y:38,w:145,h:105},{x:218,y:38,w:149,h:105},{x:408,y:38,w:120,h:105},
 {x:32,y:168,w:145,h:122},{x:218,y:168,w:310,h:122},{x:32,y:315,w:496,h:52}
];
function Inspector({id,kicker,title,lead,items,draw,children}:{id:string;kicker:string;title:string;lead:string;items:Item[];draw:(active:number)=>ReactNode;children?:ReactNode}){
 const [active,setActive]=useState(0);const item=items[active];
 return <section className="deep-section atlas-section" id={id}>
  <div className="deep-intro reveal"><span className="eyebrow">{kicker}</span><h2>{title}</h2><p>{lead}</p></div>
  <div className="atlas-frame reveal"><div className="atlas-visual"><div className="instrument-top"><span><i className="live-dot"/> COMPONENT INSPECTOR</span><span>{String(active+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span></div>{draw(active)}<div className="instrument-bottom"><span>SCHEMATIC / NOT TO SCALE</span><span>SELECT A COMPONENT ↓</span></div></div>
  <div className="atlas-info"><div className="atlas-picker" aria-label={title+' components'}>{items.map((it,i)=><button key={it.short} onClick={()=>setActive(i)} aria-pressed={i===active}><span>{String(i+1).padStart(2,'0')}</span>{it.short}</button>)}</div><div className="atlas-reading" aria-live="polite"><span className="eyebrow">SPECIMEN / {String(active+1).padStart(2,'0')}</span><h3>{item.name}</h3><p>{item.description}</p><div className="signal-strip">{item.signal}</div></div></div></div>{children}
 </section>;
}
function BoardDrawing({active}:{active:number}){
 const uid=useId(), glow=uid+'glow';
 const rect=(i:number,x:number,y:number,w:number,h:number)=> <rect x={x} y={y} width={w} height={h} rx="4" className={active===i?'atlas-outline selected':'atlas-outline'}/>;
 return <svg viewBox="0 0 560 410" className="atlas-svg" role="img" aria-label={'Motherboard highlighting '+boardParts[active].name}>
  <defs><pattern id={uid} width="13" height="13" patternUnits="userSpaceOnUse"><path d="M13 0H0V13" fill="none" stroke="#3c6b53" strokeWidth=".5"/></pattern><filter id={glow}><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect x="13" y="15" width="534" height="378" rx="12" fill="#172b22" stroke="#557b59"/><rect x="13" y="15" width="534" height="378" rx="12" fill={'url(#'+uid+')'}/>
  {Array.from({length:18},(_,i)=><g key={i} fill="none" stroke={active===5?'#f0c981':'#8b7650'} strokeWidth={active===5?1.7:.8} opacity={active===5?.9:.55}><path d={`M182 ${92+i*8}H${143-i%4*6}L${125-i%4*6} ${80+i*13}H30`}/><path d={`M332 ${94+i*7}H${366+i%3*7}L${383+i%3*7} ${70+i*13}H494`}/><path d={`M${185+i*8} 243V${276+i%4*8}L${160+i*12} 323V379`}/><circle cx={30} cy={80+i*13} r="2"/></g>)}
  {Array.from({length:12},(_,i)=><g key={i}><rect x={39+i%4*28} y={39+Math.floor(i/4)*28} width="21" height="20" rx="2" fill="#697d72" stroke="#b4b7a3"/><rect x={43+i%4*28} y={43+Math.floor(i/4)*28} width="13" height="12" fill="#263b31"/></g>)}
  {rect(0,29,29,123,92)}
  <rect x="182" y="75" width="150" height="166" rx="7" fill="#303b30" stroke="#9b9d87" strokeWidth="2"/>
  {Array.from({length:15},(_,i)=><g key={i} stroke="#c2a46a" strokeWidth="2"><path d={`M${192+i*9} 80v12m0 132v12M188 ${86+i*10}h12m114 0h12`}/></g>)}
  <rect x="207" y="100" width="100" height="115" rx="3" fill="#15231b" stroke="#a5a482"/><text x="257" y="155" className="atlas-big" textAnchor="middle">CPU</text><text x="257" y="175" className="atlas-label" textAnchor="middle">SOCKET</text>{rect(1,176,69,162,178)}
  {[0,1,2,3].map(i=><g key={i}><rect x={398+i*31} y="49" width="23" height="230" fill="#405447" stroke="#83917c"/>{Array.from({length:8},(_,j)=><rect key={j} x={401+i*31} y={59+j*27} width="17" height="19" fill="#17201c" stroke="#73806c" strokeWidth=".5"/>)}</g>)}{rect(2,390,42,125,244)}
  {[0,1].map(i=><g key={i}><rect x="55" y={316+i*32} width="287" height="18" fill="#303d31" stroke="#7d876e"/>{Array.from({length:24},(_,j)=><path key={j} d={`M${64+j*11} ${320+i*32}v10`} stroke="#b9a06c"/>)}</g>)}{rect(3,49,309,300,62)}
  {Array.from({length:9},(_,i)=><circle key={i} cx={44+i%3*25} cy={181+Math.floor(i/3)*27} r="9" fill="#81928a" stroke="#c4c5a9"/>)}{rect(4,29,166,80,79)}
  {active===5&&<g fill="none" stroke="#e8c580" filter={'url(#'+glow+')'}><path className="signal-flow" d="M338 125H371L385 112H398" strokeWidth="3" strokeDasharray="5 9"/><circle cx="371" cy="125" r="6"/></g>}
  {[[20,22],[540,22],[20,386],[540,386]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill="#090f0b" stroke="#a6936a"/>)}
 </svg>;
}
function PackageDrawing({active,exploded}:{active:number;exploded:boolean}){
 const colors=['#89958c','#c9b596','#5b8d79','#d1ad70','#365b46','#b7aa7b'];
 const widths=[340,280,260,255,375,350], depth=[90,70,66,65,102,90];
 return <svg viewBox="0 0 560 410" className="atlas-svg" role="img" aria-label={'Processor exploded package, '+packageParts[active].name+' selected'}>
 <path d="M280 12V394" stroke="#687763" strokeDasharray="4 7"/>
 {packageParts.map((it,i)=>{
  const y=exploded?31+i*60:126+i*27,w=widths[i],d=depth[i],x=280-w/2,sel=i===active;
  const top=`M${x} ${y+18}L280 ${y-d*.25}L${x+w} ${y+18}L280 ${y+d*.53}Z`;
  return <g key={it.short} className="package-layer" style={{transform:'translateY('+ (sel?-4:0)+'px)'}}>
   {i===3||i===5?<g>{Array.from({length:42},(_,j)=>{const row=Math.floor(j/7),col=j%7;return <ellipse key={j} cx={280+(col-3)*35+(row-2.5)*9} cy={y+6+(row-2.5)*7+(col-3)*3} rx={i===3?5:8} ry={i===3?4:5} fill={sel?'#f2ca83':colors[i]} stroke="#55482f"/>})}</g>:<><path d={`M${x} ${y+18}L280 ${y+d*.53}L${x+w} ${y+18}v${i===0?13:7}L280 ${y+d*.53+(i===0?13:7)}L${x} ${y+18+(i===0?13:7)}Z`} fill="#26372c" stroke="#708270"/><path d={top} fill={colors[i]} stroke={sel?'#f2ca83':'#81917f'} strokeWidth={sel?2.5:1}/>{i===4&&Array.from({length:8},(_,j)=><path key={j} d={`M${x+45+j*27} ${y+13+j*.8}l65 13`} stroke="#bcb070" strokeWidth="1.2"/>)}</>}
   {sel&&<><path d={`M${x+w-8} ${y+18}H530`} fill="none" stroke="#edc888" strokeDasharray="3 4"/><text x="532" y={y+13} className="atlas-label" textAnchor="end" fill="#edc888">{it.short}</text></>}
  </g>
 })}
 </svg>
}
function DieDrawing({active}:{active:number}){
 return <svg viewBox="0 0 560 410" className="atlas-svg" role="img" aria-label={'Illustrative single-core floorplan highlighting '+dieParts[active].name}>
 <rect x="14" y="17" width="532" height="376" rx="4" fill="#14251d" stroke="#a0a17e" strokeWidth="2"/>
 {Array.from({length:24},(_,i)=><path key={i} d={`M${22+i*22} 17V31m0 347v15`} stroke="#a88957" strokeWidth="2"/>)}
 {regions.map((r,i)=><g key={i}><rect {...r} fill={['#344f3d','#654e31','#33423b','#365b4f','#3f5541','#665c39'][i]} stroke={i===active?'#f2d395':'#71836b'} strokeWidth={i===active?2.8:1}/>
 {Array.from({length:Math.floor(r.w/13)},(_,j)=><path key={j} d={`M${r.x+6+j*13} ${r.y+7}v${r.h-14}`} stroke="#c2c49b" opacity=".18"/>)}
 {Array.from({length:Math.floor(r.h/11)},(_,j)=><path key={j} d={`M${r.x+4} ${r.y+5+j*11}h${r.w-8}`} stroke="#d5c593" opacity=".17"/>)}
 <rect x={r.x+9} y={r.y+r.h/2-14} width={r.w-18} height="28" fill="#0d1812" opacity=".83"/><text x={r.x+r.w/2} y={r.y+r.h/2+4} className="atlas-label" textAnchor="middle" fill={i===active?'#f2d395':'#c4cabb'}>{dieParts[i].short}</text></g>)}
 <g fill="none" stroke="#9eb584" strokeWidth="1.8"><path d="M177 90H218M367 90H408M292 143V168M105 143V168M177 226H218M105 290V315M374 290V315" strokeDasharray="4 5" className="signal-flow"/></g>
 </svg>
}
export function BoardAtlas(){return <Inspector id="board-detail" kicker="01.1 / Board-level dissection" title="Follow the copper." lead="Zoom into the actual functional parts of a motherboard. Select each component to reveal what travels through it and why it exists." items={boardParts} draw={active=><BoardDrawing active={active}/>}/>}
export function PackageAtlas(){const [exploded,setExploded]=useState(true);return <Inspector id="package-detail" kicker="02.1 / Mechanical cross-section" title="Separate the layers." lead="A processor package connects a microscopic die to a much larger system. Inspect its heat path, electrical contacts and physical stack." items={packageParts} draw={active=><><PackageDrawing active={active} exploded={exploded}/><button className="deep-button layer-toggle" aria-pressed={exploded} onClick={()=>setExploded(v=>!v)}>{exploded?'ASSEMBLE PACKAGE':'EXPLODE PACKAGE'}</button></>}/>}
export function DieAtlas(){return <Inspector id="die-detail" kicker="03.1 / Microarchitecture" title="Map the machine." lead="A conceptual single-core floorplan. Select a block to trace the instruction and data paths; the physical layout of actual CPUs depends on their architecture." items={dieParts} draw={active=><DieDrawing active={active}/>}/>}
