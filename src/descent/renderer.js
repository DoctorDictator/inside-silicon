import * as T from 'three';
import {BUILDERS,animateWorld} from './worlds.js';
import {sampleJourney,smooth} from './scales.js';
const distances=[[29,7.8],[25,3.5],[27,8],[31,4],[28,3.8],[28,4],[20,1.5],[19,1.1],[12,7]];
const offsets=[[7,4],[6,5],[4,5],[3,3],[5,3],[4,4],[2,2],[0,0],[0,0]];
export function createDescentRenderer(host){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
 const camera=new T.PerspectiveCamera(48,1,.035,120),worlds=new Map();
 const a=new T.WebGLRenderTarget(1,1,{depthBuffer:true}),b=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{oldTex:{value:a.texture},newTex:{value:b.texture},mixAmount:{value:0},aspect:{value:1}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 vUv;uniform sampler2D oldTex;uniform sampler2D newTex;uniform float mixAmount;uniform float aspect;
 void main(){
  vec2 p=vUv-.5;p.x*=aspect;float d=length(p)/length(vec2(.5*aspect,.5));
  float edge=mixAmount*1.28-.14;
  float m=1.-smoothstep(edge-.13,edge+.13,d);
  m=mix(m,0.,1.-smoothstep(0.,.09,mixAmount));m=mix(m,1.,smoothstep(.88,1.,mixAmount));
  vec3 oldC=texture2D(oldTex,vUv).rgb,newC=texture2D(newTex,vUv).rgb;
  vec3 c=mix(oldC,newC,m);float vignette=1.-.22*pow(clamp(d,0.,1.),2.);
  gl_FragColor=vec4(c*vignette,1.);
  #include <colorspace_fragment>
 }`});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);screen.add(quad);
 let width=0,height=0;
 function resize(){const ratio=Math.min(window.devicePixelRatio||1,1.6,1920/Math.max(1,host.clientWidth));width=Math.max(1,Math.round(host.clientWidth*ratio));height=Math.max(1,Math.round(host.clientHeight*ratio));renderer.setSize(width,height,false);a.setSize(width,height);b.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();material.uniforms.aspect.value=camera.aspect;}
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 function renderLayer(index,local,time,target){
  let w=worlds.get(index);if(!w){w=BUILDERS[index]();worlds.set(index,w);}
  const t=smooth(local),[far,near]=distances[index],z=far*Math.pow(near/far,t);
  const [x,y]=offsets[index],tilt=1-t;
  camera.position.set(x*tilt+Math.sin(local*Math.PI)*.4,y*tilt,z);
  camera.lookAt(0,0,0);
  animateWorld(w,time,local);
  renderer.setRenderTarget(target);renderer.render(w.scene,camera);
 }
 function draw(progress,time){const s=sampleJourney(progress);
  renderLayer(s.index,s.local,time,a);
  if(s.blend>0)renderLayer(s.next,0,time,b);
  material.uniforms.mixAmount.value=s.blend;
  renderer.setRenderTarget(null);renderer.render(screen,ortho);
 }
 function dispose(){observer.disconnect();const gs=new Set(),ms=new Set();for(const w of worlds.values())w.scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m)});gs.forEach(g=>g.dispose());/* shared materials are retained for a new renderer */a.dispose();b.dispose();quad.geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();}
 return {draw,dispose,canvas:renderer.domElement};
}
