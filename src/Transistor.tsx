import { useState } from 'react';
export default function Transistor(){
  const [on,setOn]=useState(false);
  return <section id="transistor" className="chapter-section transistor-section">
    <div className="section-copy reveal"><span className="eyebrow">04 / The switch</span><h2>Control the<br/><em>flow.</em></h2><p>A MOSFET is a transistor controlled by voltage at its gate. In an idealized n-channel device, sufficient positive gate-to-source voltage creates a conducting channel between source and drain.</p><p>Digital circuits combine many such switches to represent logical states. A single transistor is not, by itself, a complete memory cell.</p><button className="action-button" onClick={()=>setOn(v=>!v)} aria-pressed={on}>Gate voltage: {on?'HIGH':'LOW'} <span>{on?'−':'+'}</span></button><p className="small-print">Simplified cross-section, not to scale. This is a conceptual switch, not a circuit simulator.</p></div>
    <div className="diagram-panel reveal" data-on={on}><div className="panel-header"><span>NMOS / CROSS SECTION</span><span className={on?'signal active':'signal'}>{on?'CONDUCTING':'OFF'}</span></div>
      <svg viewBox="0 0 540 365" role="img" aria-label={on?'Gate high: a conducting channel links source and drain':'Gate low: no conducting channel'}>
        <defs><pattern id="substrate-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#243d35" fill="none"/></pattern></defs>
        <rect x="45" y="150" width="450" height="165" rx="5" fill="#223d35"/><rect x="45" y="150" width="450" height="165" fill="url(#substrate-grid)"/>
        <rect x="75" y="150" width="110" height="78" fill="#79958a"/><rect x="355" y="150" width="110" height="78" fill="#79958a"/>
        <rect x="185" y="145" width="170" height="7" fill="#d3bc87"/><rect x="185" y="106" width="170" height="37" fill={on?'#e1bf7e':'#8c7856'}/>
        <path d="M130 150V75H84M410 150V75H456M270 106V45" fill="none" stroke="#d6bd8c" strokeWidth="2"/>
        <g fill="#d5dbcb" fontSize="12" letterSpacing="1.5"><text x="82" y="62">SOURCE</text><text x="388" y="62">DRAIN</text><text x="270" y="33" textAnchor="middle">GATE</text><text x="270" y="291" textAnchor="middle">P-TYPE SUBSTRATE</text><text x="130" y="197" textAnchor="middle" fill="#14251e">N+</text><text x="410" y="197" textAnchor="middle" fill="#14251e">N+</text></g>
        <rect className="channel" x="185" y="153" width="170" height="13" rx="5" fill="#d7ef9b" opacity={on?1:0}/>
        {on&&<g className="electron-flow" fill="#eef6c9">{[0,1,2,3,4,5].map(i=><circle key={i} cx={191+i*29} cy="160" r="3.5" style={{animationDelay:i*.16+'s'}}/>)}</g>}
        <text x="270" y="250" textAnchor="middle" fill={on?'#d7ef9b':'#9aa8a0'} fontSize="12" letterSpacing="1">{on?'CHANNEL FORMED':'NO CHANNEL'}</text>
      </svg><div className="panel-footer"><span>VGS: {on?'ABOVE THRESHOLD':'BELOW THRESHOLD'}</span><span>STATE: {on?'1':'0'}</span></div>
    </div>
  </section>
}