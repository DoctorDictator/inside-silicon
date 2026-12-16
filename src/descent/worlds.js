import * as T from 'three';
import {seeded} from './scales.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const mat=(color,metalness=.35,roughness=.48)=>new T.MeshStandardMaterial({color,metalness,roughness});
const lightMat=(color)=>new T.MeshBasicMaterial({color});
const colors={black:0x12191d,green:0x183c35,gold:0xb98a4b,silver:0x9daeb2,cyan:0x85ddd1};
const M={black:mat(colors.black),board:mat(colors.green,.22,.78),gold:mat(colors.gold,.78,.29),silver:mat(colors.silver,.72,.32),die:mat(0x517e77,.62,.29),ceramic:mat(0x223c41,.22,.62)};
function box(g,w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
function sphere(g,r,x,y,z,m,segments=18){const o=new T.Mesh(new T.SphereGeometry(r,segments,12),m);o.position.set(x,y,z);g.add(o);return o}
function line(g,points,color=0xb99b65,opacity=.65){const geo=new T.BufferGeometry().setFromPoints(points.map(p=>V(...p)));const l=new T.Line(geo,new T.LineBasicMaterial({color,transparent:true,opacity}));g.add(l);return l}
function tube(g,points,r,m){const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));const o=new T.Mesh(new T.TubeGeometry(curve,Math.max(12,points.length*7),r,6,false),m);g.add(o);return curve}
function rod(g,a,b,r,m){const d=b.clone().sub(a);const mesh=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),7),m);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());g.add(mesh);return mesh}
function instances(g,geo,material,coords){const o=new T.InstancedMesh(geo,material,coords.length),tmp=new T.Object3D();coords.forEach((p,i)=>{tmp.position.set(p[0],p[1],p[2]);tmp.scale.setScalar(p[3]??1);tmp.rotation.set(0,0,0);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix)});g.add(o);return o}
function pulsePath(g,points,r=.024){const c=tube(g,points,r,M.gold);const dots=[];for(let i=0;i<3;i++)dots.push(sphere(g,r*3,0,0,0,lightMat(0xd8ffd1),10));return {c,dots}}
function dust(g,seed,color,count=450,spread=40){const rng=seeded(seed),p=[];for(let i=0;i<count;i++)p.push((rng()-.5)*spread,(rng()-.5)*spread,(rng()-.5)*spread);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));g.add(new T.Points(geo,new T.PointsMaterial({color,size:.025,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending})));}
function world(bg,seed){const scene=new T.Scene();scene.background=new T.Color(bg);scene.fog=new T.FogExp2(bg,.018);scene.add(new T.HemisphereLight(0xc1e7e2,0x333338,2.15));const k=new T.DirectionalLight(0xffd4a5,4.2);k.position.set(-5,7,9);scene.add(k);const rim=new T.DirectionalLight(0x70c6e4,2.5);rim.position.set(8,-4,-5);scene.add(rim);const g=new T.Group();scene.add(g);dust(scene,seed,0xa8d9d5);return {scene,g,pulses:[],animate:()=>{}}}
function pcb(g,small=false){
 box(g,17,12,.28,0,0,-.45,M.board);const rng=seeded(42);
 for(let i=0;i<85;i++){const side=i%2?1:-1,y=(rng()-.5)*11,x=side*(4+rng()*3.7),target=(rng()-.5)*3.1;line(g,[[x,y,-.28],[side*3.8,y,-.28],[side*2.9,target,-.28],[side*1.7,target,-.28]],0xc6a05e,.65);}
 const pads=[];for(let i=0;i<46;i++)for(let j=0;j<2;j++){pads.push([-7.8+i*.34,-5.5+j*11,-.23,.8]);}
 instances(g,new T.CylinderGeometry(.075,.075,.04,8).rotateX(Math.PI/2),M.gold,pads);
 for(let i=0;i<4;i++){const x=4+i*.72;box(g,.48,8,.38,x,0,0,M.black);box(g,.28,7.7,.88,x,0,.45,M.board);for(let j=0;j<9;j++)box(g,.36,.64,.25,x,-3.4+j*.83,.96,M.black);}
 for(let i=0;i<12;i++){const x=-6.8+i%4*.75,y=3.5-Math.floor(i/4)*.85;const cap=new T.Mesh(new T.CylinderGeometry(.25,.25,.7,16),M.silver);cap.rotation.x=Math.PI/2;cap.position.set(x,y,.08);g.add(cap);}
 for(let i=0;i<6;i++)box(g,2.8,.38,.42,-5,-1.1-i*.65,0,M.black);
 for(let i=0;i<24;i++){const x=-7.4+(i%8)*.58,y=-4.9+Math.floor(i/8)*.48;box(g,.32,.21,.12,x,y,-.18,i%2?M.gold:M.black);}
 box(g,4,4,.32,0,0,-.03,M.black);box(g,3.65,3.65,.20,0,0,.22,M.gold);box(g,3.2,3.2,.35,0,0,.49,M.silver);box(g,2.15,2.15,.025,0,0,.68,M.die);
 for(let i=0;i<7;i++)line(g,[[-.95,-.85+i*.28,.70],[.95,-.85+i*.28,.70]],0x99b9aa,.8);
 if(!small){for(let i=0;i<4;i++)box(g,1.1,.54,.35,-6.8+i*1.3,5.2,.0,M.silver)}
}
function human(){const w=world(0x060a0e,1),g=w.g;
 box(g,50,.4,36,0,-8,-9,mat(0x24272b,.1,.95));
 box(g,21,.45,11,0,-5,-2,mat(0x313332,.2,.7));
 const frame=mat(0x202a30,.6,.43);box(g,12,9,.5,0,0,-2.6,frame);box(g,11.5,8.6,.1,0,0,-2.30,mat(0x0e1a20,.12,.8));
 const board=new T.Group();pcb(board,true);board.scale.setScalar(.62);board.position.z=-1.8;g.add(board);
 for(const x of [-6,6])box(g,.38,9,.65,x,0,-1.9,frame);
 for(const y of [-4.5,4.5])box(g,12,.38,.65,0,y,-1.9,frame);
 const fan=new T.Group();fan.position.set(-4,-2.8,-.9);const ring=new T.Mesh(new T.TorusGeometry(1.05,.10,8,48),M.silver);fan.add(ring);for(let i=0;i<7;i++){const blade=box(fan,.24,.85,.12,0,.5,0,M.black);blade.rotation.z=i*Math.PI*2/7;blade.position.set(-Math.sin(blade.rotation.z)*.48,Math.cos(blade.rotation.z)*.48,0);}g.add(fan);
 w.animate=t=>{fan.rotation.z=t*.65;};return w;}
function board(){const w=world(0x09140f,2);pcb(w.g);for(let i=0;i<8;i++){const y=-3.8+i*1.02;w.pulses.push(pulsePath(w.g,[[7.5,y,-.15],[4.7,y,-.15],[3.0,y*.42,-.14],[1.7,y*.37,-.14]],.024))}return w}
function packageWorld(){const w=world(0x101511,3),g=w.g;box(g,18,18,.6,0,0,-1.25,M.board);
 const pad=[];for(let y=0;y<18;y++)for(let x=0;x<18;x++){if(x>5&&x<12&&y>5&&y<12)continue;pad.push([(x-8.5)*.7,(y-8.5)*.7,-.87]);}
 instances(g,new T.CylinderGeometry(.18,.18,.10,10).rotateX(Math.PI/2),M.gold,pad);
 box(g,12.5,12.5,.5,0,0,-.48,M.ceramic);box(g,10.8,10.8,.24,0,0,-.10,M.gold);box(g,9.7,9.7,.32,0,0,.12,M.die);
 const lid=box(g,14,14,.44,0,0,1.25,M.silver);
 const vias=[];for(let i=0;i<18;i++)for(let j=0;j<18;j++)vias.push([-4.4+i*.52,-4.4+j*.52,.30]);
 instances(g,new T.BoxGeometry(.12,.12,.07),M.gold,vias);
 for(let i=0;i<12;i++){let x=-5.2+i*.94;line(g,[[x,-6,.2],[x,-5,.2],[x*.75,-4.5,.25]],0xd6b07b,.9)}
 w.animate=(t,p)=>{lid.position.x=-15*Math.min(1,p*2.7);lid.position.z=1.25+2*Math.min(1,p*2.7);lid.rotation.y=-.25*Math.min(1,p*2.7);};return w}
function die(){const w=world(0x0b1717,4),g=w.g;box(g,22,22,.4,0,0,-.4,M.die);const rng=seeded(4),blocks=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){const bx=x*3.8,by=y*3.8;box(g,3.5,3.5,.23,bx,by,-.08,mat([0x36554e,0x8e8056,0x376d68,0x618780][(x+2+(y+2)*2)%4],.65,.37));for(let i=0;i<13;i++)for(let j=0;j<10;j++)blocks.push([bx-1.48+i*.24,by-1.38+j*.3,.08,.75+rng()*.35]);}
 instances(g,new T.BoxGeometry(.16,.21,.05),M.gold,blocks);
 for(let i=0;i<16;i++){let y=-9.5+i*1.22;w.pulses.push(pulsePath(g,[[-11,y,.16],[-5,y,.16],[-2,y*.5,.16],[0,y*.4,.16],[5,y*.9,.16],[11,y,.16]],.024));}
 return w}
function circuit(){const w=world(0x081510,5),g=w.g;box(g,26,26,.35,0,0,-1,M.board);const rng=seeded(9);
 for(let level=0;level<3;level++){const z=-.5+level*.63;for(let i=0;i<19;i++){const q=-11+i*1.22;const pts=level%2?[[q,-14,z],[q,-4,z],[q+1.1,0,z],[q+1.1,14,z]]:[[-14,q,z],[-4,q,z],[0,q+.7,z],[14,q+.7,z]];tube(g,pts,level===2?.09:.045,level===1?M.silver:M.gold);if(i%3===0)w.pulses.push(pulsePath(g,pts,.045));}}
 const vias=[];for(let i=0;i<20;i++)for(let j=0;j<20;j++)if(rng()>.46)vias.push([-11+i*1.12,-11+j*1.12,.1]);instances(g,new T.CylinderGeometry(.1,.1,1.25,8).rotateX(Math.PI/2),M.silver,vias);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)box(g,1.7,1.3,.35,-9+i*2.5,-9+j*2.5,-.47,M.die);return w}
function transistor(){const w=world(0x071617,6),g=w.g;box(g,24,16,2,0,0,-1.6,mat(0x315f62,.2,.6));
 box(g,7,9,1.2,-6.2,0,-.25,mat(0x528e92,.3,.44));box(g,7,9,1.2,6.2,0,-.25,mat(0x528e92,.3,.44));
 box(g,5.2,10,.16,0,0,.42,mat(0xb3e1d1,.28,.25));const gate=box(g,4.2,10,1.1,0,0,1.05,M.gold);
 for(let i=0;i<10;i++){const y=-4.1+i*.91;w.pulses.push(pulsePath(g,[[-9,y,.44],[-4,y,.44],[0,y,.44],[4,y,.44],[9,y,.44]],.045));}
 for(let i=0;i<8;i++){let x=-8.4+i*2.4;box(g,.4,.4,2,x,5.8,.7,M.silver);}
 const channel=box(g,5.1,8,.09,0,0,.32,new T.MeshBasicMaterial({color:0x8eecc8,transparent:true,opacity:.5}));w.animate=(t,p)=>{channel.material.opacity=.18+.3*(.5+.5*Math.sin(t*2));gate.position.z=1.05+Math.max(0,p-.42)*4;};return w}
function lattice(){const w=world(0x07121b,7),g=w.g;const atoms=[],spacing=2.6,basis=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0],[.25,.25,.25],[.25,.75,.75],[.75,.25,.75],[.75,.75,.25]];
 for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)for(const b of basis)atoms.push([(x+b[0])*spacing,(y+b[1])*spacing,(z+b[2])*spacing]);
 const atomsMesh=instances(g,new T.SphereGeometry(.18,14,10),mat(0x8fc8cf,.35,.34),atoms);
 const pts=[];const cutoff=spacing*Math.sqrt(3)/4;for(let i=0;i<atoms.length;i++){const a=atoms[i];for(let j=i+1;j<atoms.length;j++){const b=atoms[j];const d=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;if(Math.abs(d-cutoff**2)<.001)pts.push(...a,...b);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x649bba,transparent:true,opacity:.58})));
 const center=sphere(g,.31,0,0,0,lightMat(0xaedbe9));w.animate=t=>{center.scale.setScalar(1+.12*Math.sin(t*2));};return w}
function atom(){const w=world(0x060d1c,8),g=w.g;w.scene.fog=new T.FogExp2(0x060d1c,.017);const rng=seeded(77),p=[],sizes=[],cols=[];
 const gaussian=()=>Math.sqrt(-2*Math.log(Math.max(1e-8,rng())))*Math.cos(2*Math.PI*rng());
 for(let i=0;i<26000;i++){let x,y,z;const shell=i%5;const scale=shell===0?.64:shell<3?1.45:2.45;x=gaussian()*scale;y=gaussian()*scale;z=gaussian()*scale;if(shell>=3){const axis=i%3;if(axis===0)x*=1.55;else if(axis===1)y*=1.55;else z*=1.55;}p.push(x,y,z);sizes.push(.5+rng()*1.5);const c=new T.Color(shell===0?0xe0eeff:shell<3?0x85b2ed:0x547fce);cols.push(c.r,c.g,c.b);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('aSize',new T.Float32BufferAttribute(sizes,1));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 const cloud=new T.Points(geo,new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{pixel:{value:1}},vertexShader:'attribute float aSize; varying vec3 vColor; uniform float pixel; void main(){vColor=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(aSize*pixel*15./max(1.,-mv.z),1.,7.);}',fragmentShader:'varying vec3 vColor; void main(){float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vColor,(1.-smoothstep(0.,1.,d))*.22);}' }));g.add(cloud);
 sphere(g,.22,0,0,0,lightMat(0xe9c9b1));w.animate=t=>{cloud.rotation.y=t*.04;cloud.rotation.x=t*.021;};return w}
function nucleus(){const w=world(0x160c16,9),g=w.g;const rng=seeded(28),nucleons=[];const proton=mat(0xe79b85,.18,.38),neutron=mat(0x7ea6d1,.2,.4);
 // Silicon-28: fourteen protons and fourteen neutrons, arranged schematically.
 for(let i=0;i<28;i++){const y=1-2*(i+.5)/28,theta=i*Math.PI*(3-Math.sqrt(5)),r=i<4?.45:1.7+(.4*rng()),s=Math.sqrt(1-y*y);const pos=V(Math.cos(theta)*s*r,y*r,Math.sin(theta)*s*r);const m=sphere(g,.64,pos.x,pos.y,pos.z,i%2?neutron:proton,28);nucleons.push({m,pos,phase:rng()*Math.PI*2});}
 const shell=new T.Mesh(new T.SphereGeometry(2.9,32,24),new T.MeshBasicMaterial({color:0xf2a6ae,transparent:true,opacity:.045,side:T.BackSide,depthWrite:false}));g.add(shell);
 w.animate=t=>{g.rotation.y=t*.12;g.rotation.x=Math.sin(t*.15)*.15;nucleons.forEach(({m,pos,phase})=>m.position.copy(pos).multiplyScalar(1+.025*Math.sin(t*2+phase)));};return w}
// Repeating microgeometry is batched into instanced meshes; dimensions are illustrative.
function texture(seed,base){
 const rng=seeded(seed),n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,noise=(rng()-.5)*17+(y%8===0?10:0);data[i]=Math.max(0,Math.min(255,base[0]+noise));data[i+1]=Math.max(0,Math.min(255,base[1]+noise));data[i+2]=Math.max(0,Math.min(255,base[2]+noise));data[i+3]=255;}
 const t=new T.DataTexture(data,n,n);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
function patterned(seed,base,metal=.45){return new T.MeshStandardMaterial({map:texture(seed,base),metalness:metal,roughness:.46});}
function edgeBox(g,w,h,d,x,y,z,m,color=0x9ebdb0){
 const b=box(g,w,h,d,x,y,z,m);const e=new T.LineSegments(new T.EdgesGeometry(b.geometry),new T.LineBasicMaterial({color,transparent:true,opacity:.25}));b.add(e);return b;
}
function array(g,nx,ny,dx,dy,z,geo,m,ox=0,oy=0){const p=[];for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)p.push([ox+(x-(nx-1)/2)*dx,oy+(y-(ny-1)/2)*dy,z]);return instances(g,geo,m,p);}
function socket(){
 const w=world(0x0e1513,31),g=w.g;
 edgeBox(g,20,20,.6,0,0,-1.6,M.board);
 edgeBox(g,16,16,.9,0,0,-.9,M.black);
 edgeBox(g,13.2,13.2,.28,0,0,-.31,patterned(3,[63,70,65]));
 const pins=[],tips=[];for(let x=0;x<31;x++)for(let y=0;y<31;y++){const px=(x-15)*.39,py=(y-15)*.39;if(Math.abs(px)<1.1&&Math.abs(py)<1.1)continue;pins.push([px,py,-.04]);tips.push([px+.08,py,.19]);}
 instances(g,new T.BoxGeometry(.075,.24,.28),M.gold,pins);instances(g,new T.SphereGeometry(.065,8,6),M.gold,tips);
 const bezel=new T.Group();g.add(bezel);for(const sign of [-1,1]){edgeBox(bezel,17,.8,.42,0,sign*8,0,M.silver);edgeBox(bezel,.8,15.4,.42,sign*8,0,0,M.silver);}
 const cpu=new T.Group();g.add(cpu);edgeBox(cpu,12.3,12.3,.5,0,0,.3,M.ceramic);edgeBox(cpu,10.6,10.6,.45,0,0,.77,M.silver);box(cpu,7.4,7.4,.055,0,0,1.02,M.die);
 w.animate=(t,p)=>{cpu.position.z=2.9*(1-Math.min(1,p*2.8));bezel.rotation.x=.18*(1-Math.min(1,p*2.5));};return w;
}
function core(){
 const w=world(0x091a18,41),g=w.g;
 edgeBox(g,24,20,.65,0,0,-.55,patterned(41,[48,92,85],.55));
 const banks=[[-7,4,8,6],[-7,-3,8,6],[6,4,8,6],[6,-3,8,6]];
 for(const [x,y,bw,bh] of banks){edgeBox(g,bw,bh,.22,x,y,-.05,M.ceramic);array(g,30,22,bw/32,bh/24,.10,new T.BoxGeometry(.15,.13,.07),M.gold,x,y);}
 edgeBox(g,3.6,15,.28,0,0,.08,M.die);array(g,8,40,.38,.35,.28,new T.BoxGeometry(.25,.16,.10),M.silver);
 for(let i=0;i<16;i++){const y=-7.5+i;w.pulses.push(pulsePath(g,[[-12,y,.34],[-4,y,.34],[-2,y*.72,.34],[0,y*.72,.34],[4,y,.34],[12,y,.34]],.032));}
 for(let x=-10;x<=10;x+=2.5){edgeBox(g,1.8,1.05,.18,x,-8.5,.09,M.black);edgeBox(g,1.8,1.05,.18,x,8.5,.09,M.black);}
 return w;
}
function standardCells(){
 const w=world(0x0a1d17,51),g=w.g;
 edgeBox(g,24,24,.48,0,0,-.7,patterned(51,[36,74,56]));
 const rails=[],gates=[],active=[],contacts=[];
 for(let row=0;row<12;row++){const y=-10.5+row*1.9;
 for(let col=0;col<11;col++){const x=-10+col*2;active.push([x,y-.39,-.17],[x,y+.39,-.17]);for(let k=0;k<3;k++){const gx=x-.53+k*.53;gates.push([gx,y,.04]);contacts.push([gx-.21,y-.42,.15],[gx+.21,y+.42,.15]);}}
 rails.push([0,y-.91,.22],[0,y+.91,.22]);}
 instances(g,new T.BoxGeometry(1.65,.36,.25),M.die,active);
 instances(g,new T.BoxGeometry(.16,1.45,.32),M.gold,gates);
 instances(g,new T.BoxGeometry(.11,.11,.19),M.silver,contacts);
 instances(g,new T.BoxGeometry(23,.10,.14),M.gold,rails);
 for(let j=0;j<8;j++){const y=-8+j*2.2;w.pulses.push(pulsePath(g,[[-12,y,.38],[-7,y,.38],[-4,y+.6,.38],[0,y+.6,.38],[4,y,.38],[12,y,.38]],.022));}
 return w;
}
function finDevice(){
 const w=world(0x07171c,61),g=w.g;
 edgeBox(g,24,18,2.4,0,0,-2.1,patterned(61,[51,101,112],.2));
 edgeBox(g,24,18,.35,0,0,-.73,M.ceramic);
 const fins=[];for(let i=0;i<7;i++)fins.push([0,-5.1+i*1.7,.12]);
 const finMat=patterned(62,[104,167,171],.38);
 instances(g,new T.BoxGeometry(17,.45,1.55),finMat,fins);
 const source=patterned(63,[94,148,152],.35);
 for(const sign of [-1,1]){edgeBox(g,5.8,12,1.35,sign*6.0,0,.30,source);array(g,5,12,.85,.89,1.12,new T.BoxGeometry(.40,.40,.75),M.silver,sign*6,0);}
 // The gate wraps three sides of each raised silicon fin, shown as a cutaway.
 const gate=new T.Group();g.add(gate);
 for(let i=0;i<7;i++){let y=-5.1+i*1.7;const dielectric=mat(0xb6e1cd,.1,.3);
 edgeBox(g,3.7,.65,1.78,0,y,.16,dielectric);
 edgeBox(gate,3.35,.15,1.9,0,y-.42,.18,M.gold);edgeBox(gate,3.35,.15,1.9,0,y+.42,.18,M.gold);edgeBox(gate,3.35,.99,.28,0,y,1.22,M.gold);
 w.pulses.push(pulsePath(g,[[-8,y,.83],[-4,y,.83],[0,y,.83],[4,y,.83],[8,y,.83]],.035));}
 edgeBox(gate,3.6,12.8,.45,0,0,1.55,M.gold);
 const cap=box(g,3.7,12.8,.045,0,0,1.81,new T.MeshBasicMaterial({color:0x9fefce,transparent:true,opacity:.15}));
 w.animate=(t,p)=>{gate.position.z=Math.max(0,p-.35)*4;cap.material.opacity=.10+.12*(.5+.5*Math.sin(t*2));};return w;
}
function detailBoard(){
 const w=board(),g=w.g;const rng=seeded(17),smd=[],solder=[];
 for(let i=0;i<650;i++){const x=(rng()-.5)*16,y=(rng()-.5)*11;if(Math.abs(x)<2.2&&Math.abs(y)<2.2)continue;if(x>3.7&&Math.abs(y)<4.1)continue;smd.push([x,y,-.20]);solder.push([x-.08,y,-.19],[x+.08,y,-.19]);}
 instances(g,new T.BoxGeometry(.115,.075,.11),M.black,smd);instances(g,new T.BoxGeometry(.044,.07,.085),M.silver,solder);
 for(let i=0;i<5;i++){const y=3.6-i*.65;edgeBox(g,.65,.48,.48,-3.3,y,.03,M.black);edgeBox(g,.58,.40,.09,-3.3,y,.32,M.silver);}
 return w;
}
function detailPackage(){
 const w=packageWorld(),g=w.g;const balls=[];for(let i=0;i<35;i++)for(let j=0;j<35;j++){const x=(i-17)*.274,y=(j-17)*.274;balls.push([x,y,-.43]);}
 instances(g,new T.SphereGeometry(.092,8,6),M.gold,balls);
 return w;
}
function detailDie(){
 const w=die(),g=w.g;
 for(let i=0;i<6;i++){const x=-8.5+i*3.4;array(g,12,5,.22,.24,.17,new T.BoxGeometry(.15,.15,.11),M.silver,x,9.9);}
 return w;
}
export const BUILDERS=[human,detailBoard,socket,detailPackage,detailDie,core,circuit,standardCells,finDevice,lattice,atom,nucleus];
export function animateWorld(world,time,progress){world.animate(time,progress);world.pulses.forEach(({c,dots},i)=>dots.forEach((dot,j)=>dot.position.copy(c.getPointAt((time*.32+j/3+i*.037)%1))));}
