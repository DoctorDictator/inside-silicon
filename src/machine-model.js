// Educational 8-bit ALU. All outputs are unsigned bit patterns; N and V expose signed interpretation.
export const OPERATIONS=['ADD','SUB','AND','OR','XOR','SHL','SHR','PASS'];
export function alu(a,b,op){
  a=a&255;b=b&255;
  let raw=0,c=false,v=false;
  switch(op){
    case 'ADD':raw=a+b;c=raw>255;v=!!(~(a^b)&(a^raw)&128);break;
    case 'SUB':raw=a-b;c=a>=b;v=!!((a^b)&(a^raw)&128);break;
    case 'AND':raw=a&b;break;
    case 'OR':raw=a|b;break;
    case 'XOR':raw=a^b;break;
    case 'SHL':raw=a<<1;c=!!(a&128);break;
    case 'SHR':raw=a>>>1;c=!!(a&1);break;
    case 'PASS':raw=a;break;
    default:throw new Error('Unknown ALU operation');
  }
  const value=raw&255;
  return {value,c,z:value===0,n:!!(value&128),v};
}
// Classic five-stage in-order pipeline with no forwarding. RAW hazards stall decode until writeback.
export const PIPE_PROGRAM=[
 {op:'ADD',dst:1,src:[0,0],text:'ADD R1, R0, R0'},
 {op:'ADD',dst:2,src:[1,0],text:'ADD R2, R1, R0'},
 {op:'XOR',dst:3,src:[2,1],text:'XOR R3, R2, R1'},
 {op:'ADD',dst:4,src:[0,0],text:'ADD R4, R0, R0'},
 {op:'ADD',dst:5,src:[3,4],text:'ADD R5, R3, R4'}
];
export function pipeInitial(){return {cycle:0,next:0,slots:[null,null,null,null,null],registers:[3,0,0,0,0,0],retired:0,stalls:0,blocked:false,history:[]};}
export function pipeTick(s,program=PIPE_PROGRAM){
  if(s.next>=program.length&&s.slots.every(x=>x===null))return s;
  const [f,d,e,m,w]=s.slots;
  const registers=[...s.registers];
  if(w)registers[w.inst.dst]=w.result;
  const execute=e?{...e,result:alu(registers[e.inst.src[0]],registers[e.inst.src[1]],e.inst.op).value}:null;
  const blocked=!!(d&&[e,m].some(x=>x&&d.inst.src.includes(x.inst.dst)));
  let next=s.next;
  const fetch=()=>next<program.length?{id:next,inst:program[next++],result:null}:null;
  const slots=blocked?[f,d,null,execute,m]:[fetch(),f,d,execute,m];
  const cycle=s.cycle+1;
  return {cycle,next,slots,registers,retired:s.retired+Number(!!w),stalls:s.stalls+Number(blocked),blocked,history:[...s.history,{cycle,stages:slots.map(x=>x?.id??null),blocked}]};
}
// Direct-mapped TLB and page-table translation, with explicit unmapped pages.
export const PAGE_TABLE=[3,6,null,1,5,null,2,0];
export function translate(virtual){
 if(!Number.isInteger(virtual)||virtual<0||virtual>127)throw new RangeError('Virtual address 0–127');
 const vpn=virtual>>>4,offset=virtual&15,pfn=PAGE_TABLE[vpn];
 return {vpn,offset,pfn,physical:pfn===null?null:(pfn<<4)|offset};
}
export function tlbInitial(){return {lines:[null,null,null,null],hits:0,misses:0,faults:0,last:null};}
export function tlbAccess(state,address){
 const t=translate(address),index=t.vpn&3,entry=state.lines[index],hit=entry!==null&&entry.vpn===t.vpn;
 const lines=[...state.lines];
 if(!hit&&t.pfn!==null)lines[index]={vpn:t.vpn,pfn:t.pfn};
 return {lines,hits:state.hits+Number(hit),misses:state.misses+Number(!hit),faults:state.faults+Number(t.pfn===null),last:{...t,hit,index,address}};
}
