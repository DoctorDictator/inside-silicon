import {sampleJourney,smooth,seeded} from './scales.js';
// A lightweight, continuously zooming illustration for browsers without WebGL.
export function createFallback(host){
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');host.appendChild(canvas);
 const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();throw new Error('Canvas unavailable');}
 const buffers=[document.createElement('canvas'),document.createElement('canvas')];let w=1,h=1;
 function resize(){const r=Math.min(window.devicePixelRatio||1,1.5);w=Math.max(1,Math.round(host.clientWidth*r));h=Math.max(1,Math.round(host.clientHeight*r));canvas.width=w;canvas.height=h;buffers.forEach(c=>{c.width=w;c.height=h})}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 const palette=['#0b1318','#0d231b','#181c17','#132c2a','#101f17','#103135','#102739','#0b1731','#27172a'];
 const stars=Array.from({length:550},(_,i)=>{const r=seeded(i*81+19);return [r(),r(),r()]});
 function circle(c,x,y,r,fill,stroke){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke()}}
 function rect(c,x,y,a,b,fill,stroke){c.fillStyle=fill;c.fillRect(x,y,a,b);if(stroke){c.strokeStyle=stroke;c.strokeRect(x,y,a,b)}}
 function wire(c,points,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 function layer(c,stage,local,time){const index=[0,1,2,2,3,3,4,4,5,6,7,8][stage];const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,palette[index]);g.addColorStop(1,'#030609');c.fillStyle=g;c.fillRect(0,0,w,h);const scale=Math.min(w,h)/720*(1+smooth(local)*2.8);c.save();c.translate(w/2,h/2);c.scale(scale,scale);
 if(index<=3){const size=index===0?430:index===1?570:index===2?500:650;
 rect(c,-size/2,-size*.35,size,size*.7,'#17342b','#6d815d');
 for(let i=0;i<36;i++){let y=-size*.33+i*size*.019;wire(c,[[-size/2,y],[-size*.33,y],[-size*.21,y*.5],[-size*.14,y*.5]],'#aa8650',1.7);wire(c,[[size/2,y],[size*.33,y],[size*.21,y*.5],[size*.14,y*.5]],'#aa8650',1.7)}
 if(index<2){for(let i=0;i<4;i++){rect(c,size*.25+i*size*.043,-size*.3,size*.025,size*.6,'#52796a','#b49c69');for(let j=0;j<10;j++)rect(c,size*.25+i*size*.043,-size*.27+j*size*.052,size*.025,size*.035,'#14221f');}for(let i=0;i<9;i++)circle(c,-size*.4+i%3*size*.06,-size*.22+Math.floor(i/3)*size*.08,size*.021,'#b3b8a8','#e4dcc0');}
 const z=index===3?size*.82:size*.34;rect(c,-z/2,-z/2,z,z,'#334e43','#d3b67b');for(let i=0;i<28;i++){const x=-z*.47+i*z*.034;rect(c,x,-z*.55,3,z*.06,'#c8a66e');rect(c,x,z*.49,3,z*.06,'#c8a66e');}for(let x=0;x<8;x++)for(let y=0;y<8;y++){const k=z/8;rect(c,-z/2+x*k+2,-z/2+y*k+2,k-4,k-4,['#355c50','#9a8558','#537b6e'][(x+y)%3],'#6b927b')}
 if(index===0){c.strokeStyle='#8a9894';c.lineWidth=10;c.strokeRect(-size*.54,-size*.4,size*1.08,size*.8)}
 if(stage===2){for(let x=-11;x<=11;x++)for(let y=-11;y<=11;y++)circle(c,x*19,y*19,4,'#d4b578','#f1d8a0');}else if(index===2){const slide=smooth(local*2)*size;rect(c,-z*.64-slide,-z*.64,z*1.28,z*1.28,'#a7aaa0','#e4e5d5')}
 }else if(stage===7){for(let j=-7;j<=7;j++){const y=j*63;wire(c,[[-600,y],[600,y]],'#c4a06a',4);for(let i=-9;i<=9;i++){let x=i*54;rect(c,x-20,y+9,40,44,'#305c50','#89ac8a');for(let k=0;k<3;k++){rect(c,x-15+k*12,y+5,5,52,'#c0a56b');circle(c,x-15+k*12,y+18,2,'#d5f0bd');}}}}else if(index===4||index===5){for(let i=-10;i<=10;i++){const y=i*34;wire(c,[[-650,y],[-220,y],[0,y+28],[650,y+28]],'#bca16d',index===4?7:3);wire(c,[[y,-650],[y,-230],[y+24,0],[y+24,650]],'#557e78',5);const x=((time*80+i*63)%1000+1000)%1000-500;circle(c,x,y,4,'#e0ffca');}if(index===5){rect(c,-270,-180,540,360,'#265453aa','#7dd3ca');rect(c,-230,-110,165,220,'#4f9b9c','#a5ddd2');rect(c,65,-110,165,220,'#4f9b9c','#a5ddd2');rect(c,-60,-155,120,310,'#ba955e','#ffdda2');for(let i=0;i<7;i++)wire(c,[[-230,-95+i*31],[230,-95+i*31]],'#b9f2cf',2);}}
 else if(index===6){for(let x=-8;x<=8;x++)for(let y=-7;y<=7;y++){const px=x*65+(y%2)*32,py=y*57;wire(c,[[px,py],[px+32,py+57]],'#5c8dac',2);wire(c,[[px,py],[px-32,py+57]],'#5c8dac',2);circle(c,px,py,12,'#8ec4d1','#d4e6df')}}
 else if(index===7){for(const [x,y,r] of stars){const a=x*Math.PI*2+time*.05,dist=Math.pow(y,1.8)*280;circle(c,Math.cos(a)*dist,Math.sin(a)*dist*.8,1+r*2,'rgba(135,181,244,.21)')}circle(c,0,0,12,'#f2ccba','#f8e5c0')}
 else {for(let i=0;i<28;i++){const a=i*2.399+time*.06,d=i<4?22:55+Math.sqrt(i)*17;const x=Math.cos(a)*d,y=Math.sin(a)*d*.88;const gr=c.createRadialGradient(x-9,y-10,1,x,y,30);gr.addColorStop(0,i%2?'#c1e3ff':'#ffe3c4');gr.addColorStop(1,i%2?'#325d9b':'#973f49');circle(c,x,y,30,gr,'#b0a7ad')}}
 c.restore();for(const [x,y,r] of stars.slice(0,120))circle(c,x*w,y*h,r*1.4,'rgba(200,229,230,.26)');
 }
 function draw(progress,time){const s=sampleJourney(progress);const ca=buffers[0].getContext('2d'),cb=buffers[1].getContext('2d');if(!ca||!cb)return;layer(ca,s.index,s.local,time);ctx.drawImage(buffers[0],0,0);if(s.blend>0){layer(cb,s.next,0,time);if(s.blend>=.999){ctx.drawImage(buffers[1],0,0);return;}const radius=Math.hypot(w,h)*.5*s.blend,soft=Math.max(1,Math.min(w,h)*.15);cb.save();cb.globalCompositeOperation='destination-in';const mask=cb.createRadialGradient(w/2,h/2,Math.max(0,radius-soft),w/2,h/2,radius+soft);mask.addColorStop(0,'rgba(0,0,0,1)');mask.addColorStop(1,'rgba(0,0,0,0)');cb.fillStyle=mask;cb.fillRect(0,0,w,h);cb.restore();ctx.drawImage(buffers[1],0,0);}}
 return {draw,dispose:()=>{ro.disconnect();canvas.remove()},canvas};
}
