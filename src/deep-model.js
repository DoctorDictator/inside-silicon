// Pure digital models. Timing is pedagogical, not transistor SPICE simulation.
export function fullAdder(a,b,cin) {
  const x = (a & 1) ^ (b & 1);
  const generate = (a & 1) & (b & 1);
  const propagate = x & (cin & 1);
  return {x,generate,propagate,sum:x ^ (cin & 1),carry:generate | propagate};
}
export function rippleAdd(a,b,cin=0,width=8) {
  if (!Number.isInteger(width)||width<1||width>16) throw new RangeError('width must be 1–16');
  let carry=cin&1, value=0;
  const stages=[];
  for(let i=0;i<width;i++){
    const ai=(a>>>i)&1, bi=(b>>>i)&1;
    const stage=fullAdder(ai,bi,carry);
    stages.push({bit:i,a:ai,b:bi,cin:carry,...stage});
    value |= stage.sum<<i; carry=stage.carry;
  }
  return {stages,value,carry};
}
export function cmosInverter(input) {
  const n=Number(Boolean(input)), p=1-n;
  return {p,n,output:p};
}
export function cmosNand(a,b) {
  a=Number(Boolean(a));b=Number(Boolean(b));
  return {pA:1-a,pB:1-b,nA:a,nB:b,pullUp:!(a&&b),pullDown:!!(a&&b),output:1-(a&b)};
}
// A rising-edge D flip-flop, abstracting its internal latch implementation.
export function clockD(previous,d,clock) {
  const nextClock=Number(Boolean(clock)), input=Number(Boolean(d));
  return {q:!previous.clock&&nextClock?input:previous.q,clock:nextClock};
}
// A direct-mapped, four-line cache with four bytes per block and a 64-byte backing address space.
export function cacheInitial() {
  return {lines:Array.from({length:4},()=>({valid:false,tag:0,block:[]})),hits:0,misses:0,last:null};
}
export function backingByte(address) {return (address*17+11)&255;}
export function cacheAccess(state,address) {
  if(!Number.isInteger(address)||address<0||address>63) throw new RangeError('Address 0–63');
  const offset=address&3,index=(address>>>2)&3,tag=address>>>4;
  const old=state.lines[index],hit=old.valid&&old.tag===tag,base=address&~3;
  const lines=state.lines.map((line,i)=>i!==index||hit?line:{valid:true,tag,block:Array.from({length:4},(_,j)=>backingByte(base+j))});
  return {lines,hits:state.hits+Number(hit),misses:state.misses+Number(!hit),last:{address,offset,index,tag,hit,evicted:!hit&&old.valid,value:lines[index].block[offset]}};
}
export const MICRO_PROGRAM=[{op:'LOAD',arg:7},{op:'ADD',arg:5},{op:'STORE',arg:0},{op:'HALT',arg:0}];
export function microInitial(){return {phase:0,pc:0,ir:null,mar:0,mdr:0,a:0,memory:[0,0,0,0],halted:false,ticks:0};}
// Each click advances one explicit transfer / execution micro-operation.
export function microStep(s,program=MICRO_PROGRAM){
  if(s.halted)return s;
  const next={...s,ticks:s.ticks+1};
  if(s.phase===0){return {...next,mar:s.pc,phase:1};}
  if(s.phase===1){const ir=program[s.mar];return ir?{...next,ir,pc:s.pc+1,phase:2}:{...next,halted:true};}
  if(!s.ir)throw new Error('Missing instruction register');
  if(s.phase===2){return {...next,mdr:s.ir.arg,phase:3};}
  if(s.phase===3){
    switch(s.ir.op){
      case 'LOAD':return {...next,a:s.mdr&255,phase:0};
      case 'ADD':return {...next,a:rippleAdd(s.a,s.mdr).value,phase:0};
      case 'STORE':{const addr=s.mdr;if(!Number.isInteger(addr)||addr<0||addr>=s.memory.length)throw new RangeError('Data address');return {...next,mar:addr,mdr:s.a,phase:4};}
      case 'HALT':return {...next,halted:true};
      default:throw new Error('Unknown opcode');
    }
  }
  if(s.phase===4){const memory=[...s.memory];memory[s.mar]=s.mdr;return {...next,memory,phase:0};}
  throw new Error('Unknown microphase');
}

// Abstract SRAM write and DRAM retention models, not electrical simulations.
export function sramWrite(q,wordline,bitline) {return wordline?Number(Boolean(bitline)):Number(Boolean(q));}
export function dramInitial(){return {charge:0,ticks:0};}
export function dramWrite(s,bit){return {...s,charge:bit?100:0};}
export function dramTick(s){return {charge:Math.max(0,s.charge-12),ticks:s.ticks+1};}
export function dramSense(s){return s.charge>=50?1:0;}
export function dramRefresh(s){return {...s,charge:dramSense(s)?100:0};}
