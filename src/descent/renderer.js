import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {cameraPose} from './cinema.js';
import {BUILDERS,animateWorld} from './worlds.js';
import {sampleJourney,smooth} from './scales.js';
export function createDescentRenderer(host){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.055);room.dispose();pmrem.dispose();
 const pointer=new T.Vector2(),look=new T.Vector2();
 const move=e=>{const r=host.getBoundingClientRect();pointer.set((e.clientX-r.left)/Math.max(1,r.width)*2-1,(e.clientY-r.top)/Math.max(1,r.height)*2-1)};
 const leave=()=>pointer.set(0,0);host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);
 host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
 const camera=new T.PerspectiveCamera(48,1,.035,120),worlds=new Map();
 const a=new T.WebGLRenderTarget(1,1,{depthBuffer:true,type:T.HalfFloatType}),b=new T.WebGLRenderTarget(1,1,{depthBuffer:true,type:T.HalfFloatType});
 a.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);b.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{oldTex:{value:a.texture},newTex:{value:b.texture},mixAmount:{value:0},aspect:{value:1},texel:{value:new T.Vector2(1,1)},oldDepth:{value:a.depthTexture},newDepth:{value:b.depthTexture},time:{value:0},focusOld:{value:12},focusNew:{value:12}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 vUv;uniform sampler2D oldTex;uniform sampler2D newTex;uniform float mixAmount;uniform float aspect;uniform vec2 texel;uniform sampler2D oldDepth;uniform sampler2D newDepth;uniform float time;uniform float focusOld;uniform float focusNew;
 float linearDepth(float d){return .035*120./(120.-d*(120.-.035));}
 vec3 lens(sampler2D tex,sampler2D depth,vec2 uv,float focus){float z=linearDepth(texture2D(depth,uv).r);float blur=clamp(abs(z-focus)/max(2.,focus)*2.3,0.,3.5);vec2 o=texel*blur;return texture2D(tex,uv).rgb*.54+(texture2D(tex,uv+vec2(o.x,0.)).rgb+texture2D(tex,uv-vec2(o.x,0.)).rgb+texture2D(tex,uv+vec2(0.,o.y)).rgb+texture2D(tex,uv-vec2(0.,o.y)).rgb)*.115;}
 void main(){
  vec2 p=vUv-.5;p.x*=aspect;float d=length(p)/length(vec2(.5*aspect,.5));
  float edge=mixAmount*1.35-.16;
  float m=1.-smoothstep(edge-.19,edge+.19,d);
  m=mix(m,0.,1.-smoothstep(0.,.09,mixAmount));m=mix(m,1.,smoothstep(.88,1.,mixAmount));
  float wave=sin(mixAmount*3.14159265);vec2 oldUV=.5+(vUv-.5)*(1.-.10*wave);vec2 newUV=.5+(vUv-.5)*(1.+.14*wave);vec3 oldC=lens(oldTex,oldDepth,oldUV,focusOld),newC=lens(newTex,newDepth,newUV,focusNew);
  vec3 c=mix(oldC,newC,m);vec3 glow=vec3(0.);for(int i=0;i<4;i++){float ang=float(i)*1.5707963;vec2 delta=vec2(cos(ang),sin(ang))*texel*4.;vec3 s=mix(texture2D(oldTex,oldUV+delta).rgb,texture2D(newTex,newUV+delta).rgb,m);glow+=max(s-vec3(.68),vec3(0.));}c+=glow*.115;float vignette=1.-.35*pow(clamp(d,0.,1.),2.);float grain=fract(sin(dot(gl_FragCoord.xy+floor(time*12.),vec2(12.9898,78.233)))*43758.5453)-.5;c=max(c*vignette+grain*.008,vec3(0.));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);screen.add(quad);
 let width=0,height=0;
 function resize(){const ratio=Math.min(window.devicePixelRatio||1,1.6,1920/Math.max(1,host.clientWidth));width=Math.max(1,Math.round(host.clientWidth*ratio));height=Math.max(1,Math.round(host.clientHeight*ratio));renderer.setSize(width,height,false);a.setSize(width,height);b.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();material.uniforms.aspect.value=camera.aspect;material.uniforms.texel.value.set(1/width,1/height);}
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 function renderLayer(index,local,time,target){
  let w=worlds.get(index);if(!w){w=BUILDERS[index]();w.scene.environment=environment.texture;w.scene.environmentIntensity=index>=9?.55:.95;w.scene.traverse(o=>{if(o.isMesh&&!o.material.transparent&&index<9){o.castShadow=true;o.receiveShadow=true;}if(o.isDirectionalLight&&index<9&&!w.shadow){w.shadow=o;o.castShadow=true;o.shadow.mapSize.set(1024,1024);Object.assign(o.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:45});o.shadow.normalBias=.025;o.shadow.bias=-.0002;o.shadow.intensity=.65;o.shadow.autoUpdate=false;o.shadow.needsUpdate=true;o.shadow.camera.updateProjectionMatrix();}});worlds.set(index,w);}
  const pose=cameraPose(index,local,camera.aspect);camera.fov=pose.fov;camera.updateProjectionMatrix();camera.position.set(...pose.position);camera.position.x+=look.x*.38;camera.position.y-=look.y*.28;camera.lookAt(...pose.target);const distance=camera.position.distanceTo(new T.Vector3(...pose.target));material.uniforms[target===a?'focusOld':'focusNew'].value=distance;
  animateWorld(w,time,Math.max(0,local));
  renderer.setRenderTarget(target);renderer.render(w.scene,camera);
 }
 function draw(progress,time){if(time===0)look.set(0,0);else look.lerp(pointer,.055);material.uniforms.time.value=time;const s=sampleJourney(progress);
  renderLayer(s.index,s.local,time,a);
  if(s.blend>0)renderLayer(s.next,-.14*(1-s.blend),time,b);
  material.uniforms.mixAmount.value=s.blend;
  renderer.setRenderTarget(null);renderer.render(screen,ortho);
 }
 function dispose(){observer.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);environment.dispose();const gs=new Set(),ms=new Set();for(const w of worlds.values())w.scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m)});gs.forEach(g=>g.dispose());for(const w of worlds.values())w.shadow?.shadow.dispose();/* shared materials are retained for a new renderer */a.dispose();b.dispose();quad.geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();}
 return {draw,dispose,canvas:renderer.domElement};
}
