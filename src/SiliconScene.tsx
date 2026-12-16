import { useEffect, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';

function makeBoard(scene: THREE.Scene) {
  const root = new THREE.Group();
  scene.add(root);
  const mats = {
    board: new THREE.MeshStandardMaterial({color:0x152925, roughness:.8, metalness:.2}),
    dark: new THREE.MeshStandardMaterial({color:0x111917, roughness:.55}),
    gold: new THREE.MeshStandardMaterial({color:0xc39b62, metalness:.7, roughness:.4}),
    silver: new THREE.MeshStandardMaterial({color:0x829a96, metalness:.8, roughness:.34}),
    silicon: new THREE.MeshStandardMaterial({color:0x436d63, metalness:.65, roughness:.34}),
    lid: new THREE.MeshStandardMaterial({color:0xb9beb5, metalness:.85, roughness:.28, transparent:true}),
  };
  function box(w:number,h:number,d:number, mat:THREE.Material,x=0,y=0,z=0, group=root) {
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    m.position.set(x,y,z);group.add(m);return m;
  }
  box(13,.19,9,mats.board,0,-.11,0);
  const traces:number[]=[];
  for(let side of [-1,1]) for(let i=0;i<27;i++){
    const z=-3.8+i*.29, x=side*(1.7+(i%6)*.13), end=side*(5.9-(i%4)*.17);
    traces.push(x,.006,z,side*3.4,.006,z,side*3.4,.006,z,end,.006,z+side*.45);
  }
  for(let i=0;i<20;i++){
    const x=-5.5+i*.58;
    for(let side of [-1,1]) traces.push(x,.008,side*1.9,x,.008,side*3.9);
  }
  const traceGeo=new THREE.BufferGeometry();
  traceGeo.setAttribute('position',new THREE.Float32BufferAttribute(traces,3));
  root.add(new THREE.LineSegments(traceGeo,new THREE.LineBasicMaterial({color:0x8f7549,transparent:true,opacity:.7})));
  // Memory modules and power components.
  for(let i=0;i<3;i++){
    const x=3.65+i*.78;
    box(.48,.14,6.4,mats.dark,x,.07,0);
    box(.35,.48,5.8,mats.board,x,.36,0);
    for(let j=0;j<8;j++)box(.38,.23,.47,mats.dark,x,.48,-2.5+j*.71);
  }
  for(let i=0;i<10;i++){
    const x=-5.6+(i%5)*.64,z=-2.8+Math.floor(i/5)*.65;
    box(.42,.28,.42,mats.silver,x,.14,z);
    box(.26,.035,.26,mats.dark,x,.30,z);
  }
  for(let i=0;i<6;i++)box(.68,.13,.75,mats.dark,-4.6,.07,-.8+i*.75);
  for(let i=0;i<4;i++)box(1.45,.26,.38,mats.silver,-1.7+i*1.1,.13,-3.9);
  // CPU package and its contact field.
  box(3.7,.19,3.7,mats.dark,0,.12,0);
  box(3.42,.11,3.42,mats.board,0,.27,0);
  const pinGeo=new THREE.BoxGeometry(.065,.045,.20);
  const pins=new THREE.InstancedMesh(pinGeo,mats.gold,144);
  const dummy=new THREE.Object3D();let pinIndex=0;
  for(let s=0;s<4;s++)for(let i=0;i<36;i++){
    const n=-1.53+i*.0874;
    dummy.position.set(s<2?n:(s===2?-1.61:1.61),.34,s<2?(s===0?-1.61:1.61):n);
    dummy.rotation.set(0,s<2?0:Math.PI/2,0);dummy.updateMatrix();
    pins.setMatrixAt(pinIndex++,dummy.matrix);
  }
  root.add(pins);
  box(2.55,.10,2.55,mats.silicon,0,.34,0);
  const colors=[0x719a89,0x9c835b,0x31564d,0x73918a,0xb9a578];
  const blocks=[
    [-.75,-.72,.82,.83], [.16,-.72,.88,.83], [.87,-.72,.40,.83],
    [-.75,.17,.82,.80], [.16,.17,.88,.80], [.87,.17,.40,.80],
    [-.54,.87,1.22,.37], [.63,.87,1.04,.37]
  ];
  const blockMaterials=colors.map(color=>new THREE.MeshStandardMaterial({color,metalness:.45,roughness:.53}));
  blocks.forEach(([x,z,w,d],i)=>{
    box(w,.024,d,blockMaterials[i%colors.length],x,.405,z);
    for(let j=0;j<5;j++)box(w*.85,.005,.012,mats.gold,x,.422,z-d*.34+j*d*.17);
  });
  // Fine-pitch die traces and via array: instanced geometry avoids thousands of draw calls.
  const viaGeo=new THREE.BoxGeometry(.010,.009,.010);
  const vias=new THREE.InstancedMesh(viaGeo,mats.gold,576);
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){dummy.position.set(-1.15+i*.10,.432,-1.15+j*.10);dummy.rotation.set(0,0,0);dummy.updateMatrix();vias.setMatrixAt(j*24+i,dummy.matrix);}
  root.add(vias);
  const microLines:number[]=[];
  for(let i=0;i<40;i++){const k=-1.18+i*.0605;microLines.push(k,.43,-1.18,k,.43,1.18,-1.18,.43,k,1.18,.43,k);}
  const microGeo=new THREE.BufferGeometry();microGeo.setAttribute('position',new THREE.Float32BufferAttribute(microLines,3));root.add(new THREE.LineSegments(microGeo,new THREE.LineBasicMaterial({color:0xc9ba83,transparent:true,opacity:.25})));
  const lid=new THREE.Group();root.add(lid);
  box(3.1,.18,3.1,mats.lid,0,0,0,lid);
  const lidLine=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.1,.18,3.1)),new THREE.LineBasicMaterial({color:0xd4d8c7,transparent:true,opacity:.45}));lid.add(lidLine);
  return {root,lid,lidLine,lidMaterial:mats.lid};
}

const views=[
  {camera:new THREE.Vector3(9,10,11),target:new THREE.Vector3(0,0,0)},
  {camera:new THREE.Vector3(4.1,5.7,4.3),target:new THREE.Vector3(0,.25,0)},
  {camera:new THREE.Vector3(.12,2.9,0.85),target:new THREE.Vector3(0,.39,0)}
];
function ease(t:number){return t*t*(3-2*t);}
function Fallback({chapter}:{chapter:number}){
  return <svg className="scene-fallback" viewBox="0 0 500 500" role="img" aria-label="Schematic of a processor and its circuit board">
    <defs><pattern id="gridchip" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#314039" strokeWidth=".65"/></pattern><radialGradient id="chipglow"><stop stopColor="#334f45"/><stop offset="1" stopColor="#0b1412"/></radialGradient></defs>
    <rect width="500" height="500" fill="url(#chipglow)"/><rect width="500" height="500" fill="url(#gridchip)"/>
    {Array.from({length:18},(_,i)=><g key={i} stroke="#a68a58" opacity=".55" fill="none"><path d={`M0 ${80+i*20}H${70+i%5*10}L${115+i%5*10} ${125+i*14}H185`}/><path d={`M500 ${80+i*20}H${430-i%5*10}L${385-i%5*10} ${125+i*14}H315`}/></g>)}
    <g transform={chapter===2?'translate(-125 -125) scale(1.5)':undefined}><rect x="157" y="157" width="186" height="186" fill="#1a3028" stroke="#c6a56e" strokeWidth="2"/>{Array.from({length:14},(_,i)=><g key={i} stroke="#c6a56e" strokeWidth="3"><path d={`M${170+i*12} 144v13m0 186v13M144 ${170+i*12}h13m186 0h13`}/></g>)}<rect x="181" y="181" width="138" height="138" fill="#486b60" stroke="#b1c2a0"/>
    {chapter===2?Array.from({length:9},(_,i)=><rect key={i} x={188+i%3*42} y={188+Math.floor(i/3)*42} width="37" height="37" fill={['#b69a62','#507a66','#78998c'][i%3]} stroke="#0d1c17"/>):<><rect x="192" y="192" width="116" height="116" fill="#273e38" stroke="#c6a56e"/><text x="250" y="245" textAnchor="middle" fill="#d8c4a0" fontSize="12" letterSpacing="3">SILICON</text><text x="250" y="265" textAnchor="middle" fill="#82978c" fontSize="9" letterSpacing="2">01 / 08</text></>}</g>
  </svg>
}
export default function SiliconScene({progress,chapter,reduced}:{progress:RefObject<number>;chapter:number;reduced:boolean}){
  const host=useRef<HTMLDivElement>(null);
  const chapterRef=useRef(chapter); chapterRef.current=chapter;
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const node=host.current;
    if(!node)return;
    setReady(false);
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{return;}
    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0x0c1513);
    scene.fog=new THREE.FogExp2(0x0c1513,.035);
    const camera=new THREE.PerspectiveCamera(42,1,.1,60);
    const {lid,lidLine,lidMaterial}=makeBoard(scene);
    scene.add(new THREE.HemisphereLight(0xdbe9db,0x233c32,2.3));
    const key=new THREE.DirectionalLight(0xffd7a2,3.2);key.position.set(-4,8,5);scene.add(key);
    const rim=new THREE.DirectionalLight(0x80bbaa,2);rim.position.set(6,4,-5);scene.add(rim);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.25;
    node.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
    let last=-1;
    const resize=()=>{last=-1;const w=node.clientWidth,h=node.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
    const observer=new ResizeObserver(resize);observer.observe(node);resize();
    let visible=true,frame=0,current=0;
    const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;});intersection.observe(node);
    const target=new THREE.Vector3();
    const render=()=>{
      frame=requestAnimationFrame(render);
      if(!visible||document.hidden)return;
      const next=reduced?chapterRef.current/2:Math.min(1,Math.max(0,progress.current));
      current=reduced?next:current+(next-current)*.11;
      if(Math.abs(next-current)<.0003)current=next;
      if(last===current)return;last=current;
      const s=current*2,i=Math.min(1,Math.floor(s)),f=ease(s-i);
      camera.position.copy(views[i].camera).lerp(views[i+1].camera,f);
      target.copy(views[i].target).lerp(views[i+1].target,f);camera.lookAt(target);
      const lift=ease(Math.min(1,Math.max(0,(current-.25)/.48)));
      lid.position.set(-3.6*lift,.51+1.3*lift,1.6*lift);
      lid.rotation.z=lift*.18;lidMaterial.opacity=1-lift;lidLine.material.opacity=.45*(1-lift);lid.visible=lift<.999;
      renderer.render(scene,camera);
    };
    const lost=(event:Event)=>{event.preventDefault();setReady(false);cancelAnimationFrame(frame);};
    const restored=()=>{last=-1;setReady(true);frame=requestAnimationFrame(render);};
    renderer.domElement.addEventListener('webglcontextlost',lost);renderer.domElement.addEventListener('webglcontextrestored',restored);
    setReady(true);render();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.removeEventListener('webglcontextrestored',restored);const geometries=new Set<THREE.BufferGeometry>();const materials=new Set<THREE.Material>();scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.LineSegments){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();};
  },[progress,reduced]);
  return <div className="scene" aria-label="Illustrated circuit board, processor package and die"><Fallback chapter={chapter}/><div className={'webgl-host'+(ready?' ready':'')} ref={host}/><span className="scene-crosshair" aria-hidden="true">+</span></div>;
}