export const GATES = ['AND','OR','XOR','NAND','NOR','XNOR','NOT'];
export function gate(kind, a, b = 0) {
  const x = Number(Boolean(a)), y = Number(Boolean(b));
  switch(kind) {
    case 'AND': return x & y;
    case 'OR': return x | y;
    case 'XOR': return x ^ y;
    case 'NAND': return 1 ^ (x & y);
    case 'NOR': return 1 ^ (x | y);
    case 'XNOR': return 1 ^ (x ^ y);
    case 'NOT': return 1 ^ x;
    default: throw new Error('Unknown gate: ' + kind);
  }
}
export function byte(n) { return n & 255; }
export function binary(n) { return byte(n).toString(2).padStart(8,'0'); }
export const PROGRAM = [
  { op: 'LOAD', arg: 7, note: 'Load the immediate value 7 into A.' },
  { op: 'ADD', arg: 5, note: 'Add 5 to the accumulator.' },
  { op: 'STORE', arg: 0, note: 'Write the accumulator to memory cell 0.' },
  { op: 'XOR', arg: 3, note: 'Toggle the lowest two bits.' },
  { op: 'STORE', arg: 1, note: 'Write the new result to memory cell 1.' },
  { op: 'HALT', arg: 0, note: 'Stop the instruction stream.' }
];
export function initialCPU() { return { pc: 0, a: 0, memory: [0,0,0,0], halted: false, cycles: 0, zero: true, carry: false }; }
export function stepCPU(state, program = PROGRAM) {
  if(state.halted) return state;
  const inst = program[state.pc];
  if(!inst) return {...state, halted: true};
  let a = state.a, carry = state.carry;
  const memory = [...state.memory];
  let halted = false;
  switch(inst.op) {
    case 'LOAD': a = byte(inst.arg); carry = false; break;
    case 'ADD': {const sum = a + byte(inst.arg); a = byte(sum); carry = sum > 255; break;}
    case 'XOR': a = byte(a ^ inst.arg); carry = false; break;
    case 'STORE': if(!Number.isInteger(inst.arg) || inst.arg < 0 || inst.arg >= memory.length) throw new RangeError('Invalid address'); memory[inst.arg] = a; break;
    case 'HALT': halted = true; break;
    default: throw new Error('Unknown instruction: ' + inst.op);
  }
  return {pc: state.pc + 1, a, memory, halted, cycles: state.cycles + 1, zero: a === 0, carry};
}
export function toggleBit(n, bit) { if(!Number.isInteger(bit)||bit<0||bit>7) throw new RangeError('Bit index'); return byte(n ^ (1 << bit)); }