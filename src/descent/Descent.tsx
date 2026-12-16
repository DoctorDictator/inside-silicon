import {useEffect,useRef,useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {SCALES,sampleJourney,clamp} from './scales.js';
import {createDescentRenderer} from './renderer.js';
import {createFallback} from './fallback.js';
import './descent.css';
gsap.registerPlugin(ScrollTrigger);
type Engine={draw:(progress:number,time:number)=>void;dispose:()=>void;canvas:HTMLCanvasElement};
export default function Descent(){
 const root=useRef<HTMLElement>(null),host=useRef<HTMLDivElement>(null),target=useRef(0),current=useRef(0),motion=useRef(false),playing=useRef(false),activeRef=useRef(0),[auto,setAuto]=useState(false),[active,setActive]=useState(0),[progress,setProgress]=useState(0),[mode,setMode]=useState<'loading'|'webgl'|'canvas'|'unavailable'>('loading'),[reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{document.documentElement.classList.add('descent-page');const mq=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(mq.matches);mq.addEventListener('change',change);return()=>{document.documentElement.classList.remove('descent-page');mq.removeEventListener('change',change)}},[]);
 useEffect(()=>{motion.current=reduced},[reduced]);
 useEffect(()=>{playing.current=auto},[auto]);
 useEffect(()=>{
  const sectionNode=root.current,elementNode=host.current;if(!sectionNode||!elementNode)return;
  const section:HTMLElement=sectionNode,element:HTMLDivElement=elementNode;
  let engine:Engine|null=null,disposed=false,raf=0,lastDraw=-1,lastTime=0,start=performance.now(),lastHud=-1;
  function fallback(){if(!element)return;lastDraw=-1;try{engine=createFallback(element);setMode('canvas')}catch{setMode('unavailable')}}
  function lost(e:Event){e.preventDefault();const old=engine;engine=null;if(old){old.canvas.removeEventListener('webglcontextlost',lost);old.dispose();}fallback();}
  try{engine=createDescentRenderer(element);engine.canvas.addEventListener('webglcontextlost',lost);setMode('webgl')}catch{fallback()}
  const read=()=>{const height=section.offsetHeight-(section.firstElementChild?.clientHeight??window.innerHeight);target.current=clamp(height>0?(window.scrollY-(section.getBoundingClientRect().top+window.scrollY))/height:0);};
  const trigger=ScrollTrigger.create({trigger:section,start:'top top',end:'bottom bottom',onUpdate:s=>{target.current=s.progress},onRefresh:read});
  read();current.current=target.current;
  function frame(now:number){
   if(disposed)return;
   raf=requestAnimationFrame(frame);
   if(document.hidden)return;
   const dt=Math.min(.08,Math.max(0,(now-lastTime)/1000));lastTime=now;
   if(playing.current){const end=Math.max(0,section.offsetHeight-(section.firstElementChild?.clientHeight??window.innerHeight));const next=Math.min(end,window.scrollY+end*dt/115);window.scrollTo({top:next,behavior:'instant'});if(next>=end-1){playing.current=false;setAuto(false);}}
   current.current=motion.current?target.current:gsap.utils.interpolate(current.current,target.current,1-Math.exp(-dt*12));
   if(Math.abs(current.current-target.current)<.0002)current.current=target.current;
   const p=clamp(current.current),s=sampleJourney(p);
   if(s.active!==activeRef.current){activeRef.current=s.active;setActive(s.active)}
   const percent=Math.round(p*100);if(percent!==lastHud){lastHud=percent;setProgress(percent)}
   if(engine&&(!motion.current||Math.abs(lastDraw-p)>.00001)){
    try{engine.draw(p,motion.current?0:(now-start)/1000);lastDraw=p}
    catch{const old=engine;engine=null;old.canvas.removeEventListener('webglcontextlost',lost);old.dispose();fallback();lastDraw=-1;}
   }
  }
  raf=requestAnimationFrame(frame);
  const onResize=()=>{read();lastDraw=-1};window.addEventListener('resize',onResize);
  const stop=()=>{if(playing.current){playing.current=false;setAuto(false)}};window.addEventListener('wheel',stop,{passive:true});window.addEventListener('touchstart',stop,{passive:true});window.addEventListener('keydown',stop);
  return()=>{disposed=true;cancelAnimationFrame(raf);trigger.kill();window.removeEventListener('resize',onResize);window.removeEventListener('wheel',stop);window.removeEventListener('touchstart',stop);window.removeEventListener('keydown',stop);if(engine){engine.canvas.removeEventListener('webglcontextlost',lost);engine.dispose()}};
 },[]);
 function go(index:number){playing.current=false;setAuto(false);const section=root.current;if(!section)return;const end=Math.max(0,section.offsetHeight-(section.firstElementChild?.clientHeight??window.innerHeight));window.scrollTo({top:section.offsetTop+end*clamp(index/(SCALES.length-1)),behavior:reduced?'instant':'smooth'});}
 return <main ref={root} className="descent-track" data-testid="descent" data-renderer={mode} data-scale={active}>
  <div className="descent-stage">
   <div ref={host} className="descent-render" role="img" aria-label={'Immersive visualization: '+SCALES[active].object}/>
   <div className="descent-shade" aria-hidden="true"/>
   <header className="descent-header"><a href="./" className="descent-brand">INSIDE<span> SILICON</span></a><span className="descent-edition">MICROSCOPIC EXPEDITION / 04</span></header>
   <div className="descent-reticle" aria-hidden="true"><i/><i/><i/><i/><b/></div>
   <div className="descent-left"><span className="descent-kicker">SCALE <span>{String(active+1).padStart(2,'0')} / {String(SCALES.length).padStart(2,'0')}</span></span><h1 key={active} data-testid="scale-name">{SCALES[active].object}</h1><span className="descent-unit">{SCALES[active].unit}</span></div>
   <nav className="descent-scales" aria-label="Jump to scale">{SCALES.map((s,i)=><button key={s.name} title={s.name+' · '+s.object} aria-label={s.name} aria-current={i===active?'step':undefined} onClick={()=>go(i)}><span/><small>{String(i+1).padStart(2,'0')}</small></button>)}</nav>
   <footer className="descent-footer"><div className="descent-meter"><span style={{width:progress+'%'}}/><b data-testid="descent-progress">{String(progress).padStart(2,'0')}%</b></div><span className="descent-scroll">{progress===100?'END OF DESCENT':progress===0?'SCROLL TO SHRINK':'DESCENDING'} <span>{progress===100?'↑':'↓'}</span></span><div className="descent-actions"><button type="button" className="descent-motion" aria-pressed={auto} onClick={()=>{if(progress===100)window.scrollTo({top:0,behavior:'instant'});setAuto(v=>!v)}}>{auto?'Ⅱ PAUSE':'▷ AUTO DESCENT'}</button><button type="button" className="descent-motion" aria-pressed={reduced} onClick={()=>setReduced(v=>!v)}>{reduced?'MOTION OFF':'MOTION ON'}</button></div></footer>
   {mode==='unavailable'&&<div className="descent-unavailable">Graphics are unavailable on this device. Try enabling hardware acceleration.</div>}
  </div>
 </main>
}