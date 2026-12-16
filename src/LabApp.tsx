import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import SiliconScene from './SiliconScene';
import Transistor from './Transistor';
import { LogicLab, BinaryLab, CPULab } from './Labs';
import { chapters } from './content';
import {BoardAtlas,PackageAtlas,DieAtlas} from './HardwareAtlas';
import {CMOSLab,AdderLab,RegisterLab,CacheLab,DatapathLab} from './DeepLabs';
import ScaleDescent from './ScaleDescent';
import MemoryCell from './MemoryCell';
import './deep.css';
import {ALULab,PipelineLab,TranslationLab} from './MachineLabs';
import './machine.css';
import SignalJourney from './SignalJourney';
import './signal.css';
gsap.registerPlugin(ScrollTrigger,useGSAP);

const nav=[['board','Board'],['package','Package'],['die','Die'],['transistor','Switch'],['logic','Logic'],['binary','Bits'],['cpu','CPU'],['datapath','Datapath'],['signal-journey','Trace'],['pipeline','Pipeline'],['translation','MMU']];
function useReducedMotion(){
  const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{const mq=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change);},[]);
  return reduced;
}
function ChipArt(){
  const lines=Array.from({length:19},(_,i)=>{const p=170+i*13;return <g key={i}><path d={`M${p} 157V${87-i%5*8}L${p+(i-9)*3} 28V0`}/><path d={`M${p} 423V${487+i%5*8}L${p+(i-9)*3} 552V580`}/><path d={`M157 ${p}H${87-i%5*8}L28 ${p+(i-9)*3}H0`}/><path d={`M423 ${p}H${487+i%5*8}L552 ${p+(i-9)*3}H580`}/></g>});
  return <svg className="hero-chip" viewBox="0 0 580 580" aria-hidden="true">
    <defs><radialGradient id="halo"><stop stopColor="#b89259" stopOpacity=".22"/><stop offset="1" stopColor="#b89259" stopOpacity="0"/></radialGradient><linearGradient id="chipMetal" x2="1" y2="1"><stop stopColor="#343f37"/><stop offset=".45" stopColor="#141c18"/><stop offset="1" stopColor="#353c2e"/></linearGradient><pattern id="hero-die-grid" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M11 0H0V11" fill="none" stroke="#95805a" strokeWidth=".5"/></pattern></defs>
    <circle cx="290" cy="290" r="290" fill="url(#halo)"/><circle cx="290" cy="290" r="255" stroke="#65583e" strokeDasharray="2 9" fill="none"/><circle cx="290" cy="290" r="220" stroke="#453f2d" fill="none"/>
    <g className="hero-traces" fill="none" stroke="#ad8c58" strokeWidth="1.15" opacity=".72">{lines}</g>
    <g className="chip-core"><rect x="153" y="153" width="274" height="274" rx="12" fill="#171f19" stroke="#957a50" strokeWidth="2"/><rect x="168" y="168" width="244" height="244" rx="5" fill="url(#chipMetal)" stroke="#c3aa7a"/><rect x="190" y="190" width="200" height="200" fill="url(#hero-die-grid)" stroke="#6a765f"/><path d="M202 202H285V280H202ZM295 202H378V280H295ZM202 290H285V378H202ZM295 290H378V378H295Z" fill="#a28956" fillOpacity=".18" stroke="#9c8051"/><rect x="245" y="245" width="90" height="90" rx="3" fill="#1c2921" stroke="#c8ac78" strokeWidth="1.5"/><text x="290" y="283" fill="#e4d9b9" fontSize="12" textAnchor="middle" letterSpacing="4">Si</text><text x="290" y="304" fill="#a89a74" fontSize="8" textAnchor="middle" letterSpacing="2">14 / 28.085</text></g>
    <g stroke="#c6a577" fill="none" opacity=".8"><path d="M135 174V135H174M406 135H445V174M445 406V445H406M174 445H135V406"/></g>
  </svg>
}
export default function App(){
  const root=useRef<HTMLDivElement>(null),journey=useRef<HTMLElement>(null),progress=useRef(0);
  const [chapter,setChapter]=useState(0),[active,setActive]=useState(''),[mobileNav,setMobileNav]=useState(false);
  const systemReduced=useReducedMotion(),[manualReduced,setManualReduced]=useState(false),reduced=systemReduced||manualReduced;
  const progressBar=useRef<HTMLDivElement>(null);
  useEffect(()=>{document.documentElement.classList.toggle('reduced-motion',reduced);return()=>document.documentElement.classList.remove('reduced-motion');},[reduced]);
  useGSAP(()=>{
    if(!root.current||!journey.current)return;
    const bar=progressBar.current;
    ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{if(bar)bar.style.transform='scaleX('+self.progress+')';}});
    ScrollTrigger.create({trigger:journey.current,start:'top top',end:'bottom bottom',onUpdate:self=>{progress.current=self.progress;setChapter(Math.min(2,Math.round(self.progress*2)));},onRefresh:self=>{progress.current=self.progress;setChapter(Math.min(2,Math.round(self.progress*2)));}});
    nav.forEach(([id])=>ScrollTrigger.create({trigger:'#'+id,start:'top 55%',end:'bottom 55%',onToggle:self=>{if(self.isActive)setActive(id);}}));
    ScrollTrigger.create({trigger:'.hero',start:'top top',end:'bottom 55%',onEnter:()=>setActive(''),onEnterBack:()=>setActive('')});
    if(!reduced){
      gsap.from('.hero-reveal',{y:32,opacity:0,duration:1.15,stagger:.15,ease:'power3.out',clearProps:'transform,opacity'});
      gsap.from('.hero-chip',{scale:.84,opacity:0,rotation:-9,duration:1.65,ease:'power3.out',clearProps:'transform,opacity'});
      gsap.to('.hero-art',{yPercent:19,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(el=>gsap.from(el,{y:32,opacity:0,duration:.85,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 91%',once:true},clearProps:'transform,opacity'}));
    }
  },{scope:root,dependencies:[reduced],revertOnUpdate:true});
  return <div className={reduced?'app reduced':'app'} ref={root}>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><a className="brand" href="#top" aria-label="Inside Silicon home"><span className="brand-mark" aria-hidden="true">Si</span><span>INSIDE<span className="brand-accent"> / </span>SILICON</span></a><nav className={mobileNav?'nav open':'nav'} aria-label="Chapters">{nav.map(([id,label])=><a key={id} href={'#'+id} onClick={()=>setMobileNav(false)} aria-current={active===id?'location':undefined}>{label}</a>)}</nav><div className="header-controls"><button className="motion-button" onClick={()=>setManualReduced(v=>!v)} disabled={systemReduced} aria-pressed={reduced} title={systemReduced?'Your system requests reduced motion':'Toggle reduced motion'}>{reduced?'MOTION OFF':'MOTION ON'}</button><button className="menu-toggle" onClick={()=>setMobileNav(v=>!v)} aria-label="Toggle chapter navigation" aria-expanded={mobileNav}>{mobileNav?'CLOSE':'MENU'}</button></div><div className="progress-track"><div ref={progressBar}/></div></header>
    <main id="main">
      <section className="hero" id="top">
        <div className="hero-grid" aria-hidden="true"/><div className="hero-art"><ChipArt/><div className="art-label">ELEMENT 014 <span> / </span> SILICON</div></div>
        <div className="hero-copy"><div className="eyebrow hero-reveal"><span className="live-dot"/> AN INTERACTIVE FIELD GUIDE / 001</div><h1 className="hero-reveal">Inside<br/><em>Silicon.</em></h1><p className="hero-reveal">Everything begins with a single bit. Descend through the layers of computation — from a city of copper to the switches, wires and clock cycles that execute your code.</p><a className="explore-link hero-reveal" href="#board"><span className="down-arrow">↓</span> BEGIN THE DESCENT <span className="link-line"/></a></div>
        <div className="hero-footer"><span>01 — 07 / HARDWARE / LOGIC / EXECUTION</span><span>SCROLL TO EXPLORE</span><span>INTERACTIVE / WEBGL</span></div>
      </section>
      <section className="journey" ref={journey} aria-label="Inside the processor">
        <div className="sticky-stage"><div className="stage-label"><span><i className="live-dot"/> LIVE / MICROSCOPIC VIEW</span><span>{chapters[chapter].index} / 03</span></div><SiliconScene progress={progress} chapter={chapter} reduced={reduced}/><div className="stage-caption"><span>{chapters[chapter].fact}</span><div className="stage-steps">{chapters.map((c,i)=><a key={c.id} className={i===chapter?'active':''} aria-label={'Jump to '+c.label} href={'#'+c.id}>{c.index}</a>)}</div></div></div>
        <div className="journey-text">{chapters.map(c=><article id={c.id} className="journey-chapter" key={c.id}><div className="reveal"><span className="eyebrow">{c.index} / {c.label}</span><h2>{c.title}</h2><p>{c.body}</p><div className="chapter-note"><span>FIELD NOTE</span><p>{c.detail}</p></div><a className="detail-link" href={'#'+c.id+'-detail'}>INSPECT COMPONENTS ↗</a></div></article>)}</div>
      </section>
      <BoardAtlas/><PackageAtlas/><DieAtlas/><ScaleDescent reduced={reduced}/><div className="interlude"><span>THE PHYSICAL WORLD</span><div className="interlude-line"/><span>THE LOGICAL WORLD</span></div>
      <Transistor/><CMOSLab/><LogicLab/><AdderLab/><BinaryLab/><RegisterLab/><MemoryCell/><CacheLab/><CPULab reduced={reduced}/><DatapathLab/><SignalJourney reduced={reduced}/><ALULab/><PipelineLab/><TranslationLab/>
      <section className="outro"><div className="outro-bits" aria-hidden="true">01</div><div className="outro-copy reveal"><span className="eyebrow">END OF TRANSMISSION / 020</span><h2>Complexity.<br/><em>Built from simplicity.</em></h2><p>From electric fields to software, the machine is a stack of ideas. Each layer turns the complexity beneath it into something we can use.</p><a className="explore-link" href="#top"><span className="down-arrow">↑</span> RETURN TO THE SURFACE</a></div></section>
    </main>
    <footer className="site-footer"><div><span className="brand-mark">Si</span><span>INSIDE / SILICON</span></div><p>An independent educational experiment by Harsh Shishodia.</p><a href="https://github.com/DoctorDictator/inside-silicon">SOURCE ↗</a></footer>
  </div>;
}