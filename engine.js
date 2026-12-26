// Dhoond Ke Dikhao: data-driven hide-and-seek cutaway world. A story is only a list of scenes with an action name `a`.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const W=1080,H=1920;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,u)=>a+(b-a)*u,seg=(u,a,b)=>ease((u-a)/(b-a)),S=Math.sin,PI=Math.PI;
let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+rnd()*(b-a);
const D=-1.7; // depth of every hollow

/* ---------- places: look of the heap and the land ---------- */
export const PLACES={
 bhoosa:{cols:['#c9973f','#e3b75c','#a87328','#f0cf86','#8a5a1d'],base:'#b07f33',kind:'straw',bg:'farm',top:'#6f8a3c',soil:'#6e4328',sky:['#7fb0dc','#e8eef0'],r:3.5,h:6.2},
 barf:{cols:['#ffffff','#e6f0fa','#cfe0f2','#f6fbff'],base:'#dbe8f5',kind:'snow',bg:'pines',top:'#e9f1f8',soil:'#5b4a44',sky:['#8fb0cf','#eef3f7'],r:3.7,h:5.8},
 patte:{cols:['#c4561c','#e08a25','#a33a16','#d9a92f','#7d3a18','#b8722a'],base:'#8f431a',kind:'leaf',bg:'autumn',top:'#8a7a3a',soil:'#5f3d27',sky:['#93a9bd','#f3e3cc'],r:3.7,h:5.7},
 ret:{cols:['#e0b672','#d3a25a','#edcb90','#c4924c'],base:'#d6a862',kind:'sand',bg:'desert',top:'#dfb878',soil:'#a8743f',sky:['#6fb1e0','#fbe6c3'],r:4,h:5.4},
 lakdi:{cols:['#8a5a33','#a8733f','#6d4426','#c08d55'],base:'#4c301c',kind:'log',bg:'pines',top:'#5f7a3a',soil:'#5a3a26',sky:['#88a9bf','#e6ece6'],r:3.5,h:6},
 koyla:{cols:['#26262b','#38383f','#17171b','#4b4b55'],base:'#1f1f24',kind:'rock',bg:'factory',top:'#6b665f',soil:'#57432f',sky:['#8797a6','#e9dccb'],r:3.7,h:5.8},
 kapas:{cols:['#fffdf6','#f3efe2','#e2dccb','#ffffff'],base:'#e9e4d5',kind:'puff',bg:'farm',top:'#7c9440',soil:'#6b3f26',sky:['#78b0e4','#f2f1e6'],r:3.7,h:5.9},
 pathar:{cols:['#8d8a84','#a7a39b','#716e69','#bdb8ae'],base:'#55524e',kind:'rock',bg:'desert',top:'#c2a877',soil:'#8d5c36',sky:['#79aed6','#f4e6cf'],r:3.6,h:5.9}
};

/* ---------- textures drawn once in 2D ---------- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const shade=(c,k)=>{const q=new THREE.Color(c).convertLinearToSRGB();q.r=cl(q.r*k);q.g=cl(q.g*k);q.b=cl(q.b*k);return `rgb(${q.r*255|0},${q.g*255|0},${q.b*255|0})`};
function tex(c){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
function wrap(x,N,px,py,rad,fn){for(const dx of[0,-N,N])for(const dy of[0,-N,N]){if(px+dx<-rad||px+dx>N+rad||py+dy<-rad||py+dy>N+rad)continue;x.save();x.translate(px+dx,py+dy);fn();x.restore()}}
function soilTex(col){const N=1024,c=cv(N,N),x=c.getContext('2d');x.fillStyle=shade(col,1);x.fillRect(0,0,N,N);
 for(let i=0;i<2600;i++){const r=rr(8,46),a=rr(.03,.1),k=rr(.55,1.5),px=rr(0,N),py=rr(0,N);x.globalAlpha=a;x.fillStyle=shade(col,k);wrap(x,N,px,py,r,()=>{x.beginPath();x.ellipse(0,0,r,r*.6,0,0,7);x.fill()})}
 for(let i=0;i<14000;i++){x.globalAlpha=rr(.25,.7);x.fillStyle=shade(col,rr(.45,1.7));const s=rr(1,4.5);x.fillRect(rr(0,N),rr(0,N),s,s)}
 for(let i=0;i<70;i++){const s=rr(4,17),px=rr(0,N),py=rr(0,N),k=rr(.75,1.3),rot=rr(0,3);wrap(x,N,px,py,30,()=>{x.rotate(rot);x.globalAlpha=.5;x.fillStyle='#000';x.beginPath();x.ellipse(2,4,s*1.05,s*.75,0,0,7);x.fill();x.globalAlpha=1;x.fillStyle=shade('#a59a8b',k);x.beginPath();x.ellipse(0,0,s,s*.68,0,0,7);x.fill();x.globalAlpha=.45;x.fillStyle='#fff';x.beginPath();x.ellipse(-s*.25,-s*.25,s*.45,s*.22,0,0,7);x.fill()})}
 return tex(c)}
function heapTex(P){const N=1024,c=cv(N,N),x=c.getContext('2d');x.fillStyle=P.base;x.fillRect(0,0,N,N);const n={straw:9000,snow:2600,leaf:2600,sand:3000,log:0,rock:900,puff:700}[P.kind];const pick=()=>P.cols[rnd()*P.cols.length|0];
 for(let i=0;i<n;i++){const px=rr(0,N),py=rr(0,N),a=rr(0,PI),d=.55+.6*i/n,co=pick();
  wrap(x,N,px,py,70,()=>{x.rotate(P.kind=='straw'?a*.45-.7:a);x.fillStyle=shade(co,d);
   if(P.kind=='straw'){const l=rr(30,95),w=rr(1.6,4);x.fillStyle='rgba(40,20,0,.35)';x.fillRect(-l/2,2,l,w);x.fillStyle=shade(co,d*1.1);x.fillRect(-l/2,0,l,w)}
   else if(P.kind=='leaf'){const s=rr(14,30);x.fillStyle='rgba(25,8,0,.4)';x.beginPath();x.ellipse(2,4,s,s*.5,0,0,7);x.fill();x.fillStyle=shade(co,d*1.1);x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.85,s,0);x.quadraticCurveTo(0,s*.85,-s,0);x.fill();x.strokeStyle='rgba(60,20,0,.5)';x.beginPath();x.moveTo(-s,0);x.lineTo(s*1.2,0);x.stroke()}
   else if(P.kind=='rock'){const s=rr(20,48),k=7;const pts=[...Array(k)].map((_,j)=>[Math.cos(j/k*6.283)*s*rr(.75,1.1),S(j/k*6.283)*s*rr(.6,.95)]);const poly=(ox,oy,f)=>{x.beginPath();pts.forEach((q,j)=>x[j?'lineTo':'moveTo'](q[0]*f+ox,q[1]*f+oy));x.fill()};x.fillStyle='rgba(0,0,0,.6)';poly(3,6,1.06);x.fillStyle=shade(co,d);poly(0,0,1);x.fillStyle=shade(co,d*1.35);poly(-s*.12,-s*.16,.62)}
   else if(P.kind=='puff'){const s=rr(26,56),g=x.createRadialGradient(-s*.2,-s*.3,2,0,0,s);g.addColorStop(0,'#fff');g.addColorStop(.7,shade(co,.93));g.addColorStop(1,'rgba(150,140,120,.15)');x.rotate(-a);x.fillStyle=g;x.beginPath();x.arc(0,0,s,0,7);x.fill()}
   else{const s=P.kind=='snow'?rr(6,60):rr(4,40);x.globalAlpha=.14;x.beginPath();x.ellipse(0,0,s,s*.4,0,0,7);x.fill();x.globalAlpha=.8;x.fillRect(0,0,rr(1,3),rr(1,3));x.globalAlpha=1}})}
 if(P.kind=='log'){const R=64;for(let j=0;j<9;j++)for(let i=0;i<8;i++){const px=i*128+(j%2)*64,py=j*114;wrap(x,N,px,py,90,()=>{const co=pick();x.fillStyle='#1d1008';x.beginPath();x.arc(0,0,R,0,7);x.fill();x.fillStyle='#4d2f19';x.beginPath();x.arc(0,0,R-3,0,7);x.fill();x.fillStyle=shade(co,1.45);x.beginPath();x.arc(0,0,R-11,0,7);x.fill();x.strokeStyle='rgba(80,40,10,.55)';for(let r=8;r<R-12;r+=7){x.lineWidth=rr(1,2.6);x.beginPath();x.ellipse(rr(-2,2),rr(-2,2),r,r*rr(.93,1),0,0,7);x.stroke()}})}}
 return tex(c)}
function woodTex(){const N=512,c=cv(N,N),x=c.getContext('2d');for(let j=0;j<4;j++){const k=[1,.86,1.1,.94][j];x.fillStyle=shade('#94592c',k);x.fillRect(0,j*128,N,128);for(let i=0;i<150;i++){x.globalAlpha=rr(.08,.3);x.fillStyle=rnd()<.6?'#3a1d0a':'#d79a5a';x.fillRect(0,j*128+rr(0,126),N,rr(1,2.5))}x.globalAlpha=1;x.fillStyle='rgba(15,6,0,.85)';x.fillRect(0,j*128,N,5);x.fillStyle='rgba(255,220,170,.25)';x.fillRect(0,j*128+5,N,2);for(const q of[24,488]){x.fillStyle='#2b2b2e';x.beginPath();x.arc(q,j*128+64,5,0,7);x.fill()}}return tex(c)}
function spriteTex(st){const c=cv(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);st.forEach(([a,b])=>g.addColorStop(a,b));x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}

/* ---------- shared hole field: rounded boxes ---------- */
const NH=8;
const HOLE=`uniform vec4 hb[${NH}];uniform float hr[${NH}];uniform vec4 md;uniform vec3 bite;
float hole(vec2 p){float d=9.;for(int i=0;i<${NH};i++){if(hb[i].z<=0.)continue;vec2 q=abs(p-hb[i].xy)-hb[i].zw+hr[i];float e=length(max(q,0.))+min(max(q.x,q.y),0.)-hr[i];d=min(d,e);}return d;}
float wob(float a){return .5*sin(a*5.)+.3*sin(a*11.+1.)+.2*sin(a*23.);}
float mound(vec2 p){if(p.y<-.05)return -1.;float a=atan(p.y,p.x);vec2 q=p/vec2(md.x,md.y);float e=(pow(pow(abs(q.x),2.3)+pow(max(q.y,0.),2.),.45)-1.)*3.+.035*md.z*wob(a);if(bite.z>0.)e=max(e,bite.z-length(p-bite.xy));return e;}
`;

const hs0=i=>{const q=S(i*91.7)*43758.5;return q-Math.floor(q)};
export function makeWorld(E){
 const P=PLACES[E.place];sd=(E.seed||1)*7919%2147483646+1;for(let i=0;i<5;i++)rnd();
 const cvs=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:cvs,antialias:true,preserveDrawingBuffer:true});
 r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,W/H,.5,400);sc.fog=new THREE.Fog(P.sky[1],45,150);
 const sun=new THREE.DirectionalLight('#fff0d6',3.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
 const hemi=new THREE.HemisphereLight('#dcebff','#8a6a48',1.5);sc.add(hemi);
 const lamp=new THREE.PointLight('#ffb35a',0,9,1.6);sc.add(lamp);const fireL=new THREE.PointLight('#ff7a22',0,22,1.4);sc.add(fireL);
 const U={hb:{value:[...Array(NH)].map(()=>new THREE.Vector4())},hr:{value:Array(NH).fill(.2)},md:{value:new THREE.Vector4(P.r,P.h,{snow:.5,sand:.3,log:1.2,rock:1.5,puff:1.3}[P.kind]||1,0)},bite:{value:new THREE.Vector3(0,0,0)}};
 const tS=soilTex(P.soil),tM=heapTex(P),tW=woodTex();
 const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o}),MC={},M=(c,o)=>o?std(c,o):MC[c]??=std(c);
 const add=(...o)=>{sc.add(...o);return o[0]};
 const mesh=(g,m,x=0,y=0,z=0,sh=1)=>{const q=new THREE.Mesh(g,typeof m=='string'?M(m):m);q.position.set(x,y,z);q.castShadow=!!sh;q.receiveShadow=true;return q};
 const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z),cyl=(a,b,h,m,x,y,z)=>mesh(new THREE.CylinderGeometry(b,a,h,16),m,x,y,z),ball=(a,m,x,y,z)=>mesh(new THREE.SphereGeometry(a,20,14),m,x,y,z),cap=(a,l,m,x,y,z)=>mesh(new THREE.CapsuleGeometry(a,l,6,14),m,x,y,z);
 const grp=(...m)=>{const g=new THREE.Group();if(m.length)g.add(...m);return g};
 const clip=(m,extra='')=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');s.fragmentShader='varying vec3 vW;\n'+HOLE+s.fragmentShader.replace('void main() {','void main() {\n'+extra)};m.customProgramCacheKey=()=>extra;return m};

 /* cut face: ground + heap + ray-marched hollows */
 const face=new THREE.Mesh(new THREE.PlaneGeometry(70,34),new THREE.ShaderMaterial({uniforms:{...U,tS:{value:tS},tM:{value:tM},tW:{value:tW},lampP:{value:new THREE.Vector4()},day:{value:new THREE.Vector3(1,1,1)},wood:{value:new THREE.Vector4()},fire:{value:0},dk:{value:E.place=='koyla'?1.7:.62},wet:{value:new THREE.Vector4()}},
  vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:HOLE+`varying vec3 w;uniform sampler2D tS,tM,tW;uniform vec4 lampP,wood,wet;uniform vec3 day;uniform float fire,dk;uniform mat4 projectionMatrix;
  float jit(vec2 p){return .05*sin(p.x*7.+p.y*3.)+.035*sin(p.y*13.-p.x*5.)+.02*sin(p.x*29.)*sin(p.y*31.);}
  vec3 mat(vec2 p,vec2 uv,bool m){if(m)return texture2D(tM,uv*.24).rgb;vec3 c=texture2D(tS,uv*.2).rgb;vec3 c2=texture2D(tS,uv*.071+.3).rgb;c=mix(c,c*(.55+c2.g*2.6),.6);c=mix(vec3(dot(c,vec3(.35,.5,.15))),c,.78)*1.12;float y=p.y+.12*sin(p.x*1.3)+.06*sin(p.x*4.1);c*=mix(1.,.48,smoothstep(-.75,-.1,y));c*=mix(.72,1.,smoothstep(-9.,-1.,y));c=mix(c,c*vec3(1.25,1.15,1.),smoothstep(.25,0.,abs(y+3.1))*.6);return c;}
  void main(){vec2 p=w.xy;float g=.03*sin(p.x*3.)+.02*sin(p.x*9.);bool ground=p.y<g;bool isM=!ground&&mound(p)<0.;if(!ground&&!isM)discard;
   float j=jit(p);bool wd=wood.z>0.&&abs(p.x-wood.x)<wood.z+.12&&abs(p.y-wood.y)<wood.w+.12;if(wd)j=0.;float h=hole(p)+j;vec3 pos=w,n=vec3(0,0,1),c;float ao=1.;bool inside=false;
   if(h>0.){vec2 e=vec2(.012,0);c=mat(p,p,isM);float l0=dot(c,vec3(.33)),lx=dot(mat(p+e.xy,p+e.xy,isM),vec3(.33)),ly=dot(mat(p+e.yx,p+e.yx,isM),vec3(.33));n=normalize(vec3((l0-lx)*3.,(l0-ly)*3.,1.));ao=.55+.45*smoothstep(0.,.22,h);if(isM)ao*=.6+.4*smoothstep(-.05,.7,p.y);}
   else{inside=true;vec3 d=normalize(w-cameraPosition);float k=length(d.xy)+1e-4,tb=${D.toFixed(2)}/d.z,t=0.;bool back=false;
    for(int i=0;i<22;i++){vec3 q=w+d*t;float s=-(hole(q.xy)+(wd?0.:jit(q.xy)));if(s<.012)break;t+=max(s/k*.9,.02);if(t>=tb){t=tb;back=true;break;}}
    pos=w+d*t;float dep=-pos.z;bool mm=pos.y>-.25&&w.y>-.05;vec2 e=vec2(.03,0);vec2 gr=vec2(hole(pos.xy+e.xy)-hole(pos.xy-e.xy),hole(pos.xy+e.yx)-hole(pos.xy-e.yx));
    n=back?vec3(0,0,1):vec3(-normalize(gr+1e-5),.15);vec2 uv=back?pos.xy:(abs(n.x)>abs(n.y)?vec2(pos.z,pos.y):vec2(pos.x,pos.z));
    if(wd){c=texture2D(tW,uv*.45).rgb;}else c=mat(pos.xy,uv+vec2(.37,.11),mm)*.82;
    float edge=smoothstep(0.,.55,-(hole(pos.xy)));ao=back?.34+.4*edge:mix(.8,.36,dep/1.7);if(mm&&!wd)ao*=dk;}
   vec3 L=normalize(vec3(-.45,.75,.8));vec3 li=day*(inside?(.5+.75*max(dot(n,L),0.)):(.42+1.05*max(dot(n,L),0.)));
   vec3 q=lampP.xyz-pos;float dl=length(q);li+=vec3(1.,.62,.28)*lampP.w*max(dot(n,q/dl)*.7+.3,0.)/(1.+dl*dl*.8);
   if(fire>0.)li+=vec3(1.,.4,.1)*fire*exp(-length(p-vec2(0.,3.2))*.32)*1.6;
   c*=ao*li;if(wet.w>0.&&!inside)c*=mix(1.,.55,wet.w*smoothstep(.9,0.,abs(p.x-wet.x)-wet.z));
   gl_FragColor=vec4(c,1.);vec4 cp=projectionMatrix*viewMatrix*vec4(pos,1.);gl_FragDepth=cp.z/cp.w*.5+.5;
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));face.position.y=-5;add(face);const FU=face.material.uniforms;delete FU.projectionMatrix;

 /* land, sky, heap body and loose bits */
 const gt=heapTex({base:P.top,cols:[P.top,shade(P.top,1.25),shade(P.top,.8)],kind:P.bg=='desert'?'sand':P.bg=='pines'&&E.place=='barf'?'snow':P.bg=='autumn'?'leaf':'straw'});gt.repeat.set(26,26);
 const land=mesh(new THREE.PlaneGeometry(160,120),clip(std('#ffffff',{map:gt,roughness:1}),'if(vW.z>'+D.toFixed(2)+'&&hole(vW.xy)<0.)discard;'),0,0,-60,0);land.rotation.x=-PI/2;add(land);
 const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(P.sky[0])},b:{value:new THREE.Color(P.sky[1])},n:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 a,b;uniform float n;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);}float s(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(b,a,smoothstep(0.,.45,y));vec2 q=d.xz/(d.y+.12)*1.6;float f=s(q)*.5+s(q*2.1)*.25+s(q*4.3)*.13+s(q*9.)*.07;c=mix(c,vec3(1.),smoothstep(.47,.8,f)*.75*smoothstep(0.,.12,y));vec3 k=mix(vec3(.05,.08,.17),vec3(.012,.02,.06),y*2.);k+=step(.9975,h(floor(d.xy*220.)))*.7;gl_FragColor=vec4(mix(c,k,n),1.);
  #include <colorspace_fragment>
  }`});add(new THREE.Mesh(new THREE.SphereGeometry(300,24,16),skyM));
 const heapG=new THREE.SphereGeometry(1,40,20,PI,PI,0,PI/2);const heapT=tM.clone();heapT.repeat.set(5,2.5);heapT.needsUpdate=true;
 const heap=mesh(heapG,clip(std('#ffffff',{map:heapT,roughness:1,side:THREE.DoubleSide}),'if(mound(vW.xy)>-.02||hole(vW.xy)<.15)discard;'),0,0,-.02,0);heap.scale.set(P.r*.985,P.h*.985,3.4);add(heap);
 // loose pieces along outline and on the face
 {const k=P.kind,geo={straw:new THREE.BoxGeometry(.62,.018,.018),snow:new THREE.IcosahedronGeometry(.11,1),leaf:new THREE.CircleGeometry(.13,5).scale(1.4,.7,1),sand:new THREE.IcosahedronGeometry(.03,0),log:new THREE.CylinderGeometry(.27,.27,1.1,14).rotateX(PI/2),rock:new THREE.IcosahedronGeometry(.25,0),puff:new THREE.IcosahedronGeometry(.25,2)}[k];
  const n={straw:5200,snow:900,leaf:2600,sand:900,log:60,rock:330,puff:260}[k];const m=clip(std('#ffffff',{side:THREE.DoubleSide,roughness:1,flatShading:k=='rock'}),'if(hole(vW.xy)<.04||mound(vW.xy)>.2)discard;');const im=new THREE.InstancedMesh(geo,m,n);const o=new THREE.Object3D(),co=new THREE.Color();
  for(let i=0;i<n;i++){const edge=k=='log'||k=='rock'||k=='puff'||k=='snow'?i<n*.97:i<n*.45,a=rr(.02,PI-.02),ca=Math.cos(a),sa=S(a),ex=Math.pow(1/(Math.pow(Math.abs(ca)/P.r,2.3)+Math.pow(sa/P.h,2)),.47),f=edge?rr(.97,k=='straw'||k=='leaf'?1.03:1):Math.sqrt(rnd())*.96;
   o.position.set(ca*ex*f,Math.max(.05,sa*ex*f),edge?rr(-1.6,.02):rr(0,.05));if(k=='log'){o.position.z=-.5;o.rotation.set(0,0,rr(0,6))}else if(k=='straw')o.rotation.set(rr(-.3,.3),rr(-.5,.5),edge?a+PI/2+rr(-.9,.9):rr(-1.1,.5));else o.rotation.set(rr(-.7,.7),rr(-.7,.7),rr(0,6));o.scale.setScalar(rr(.6,1.35));o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,co.set(P.cols[rnd()*P.cols.length|0]).multiplyScalar(rr(.75,1.15)))}
  im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;add(im)}
 // foot of the grass line
 if(!['desert','factory'].includes(P.bg)&&E.place!='barf'){const im=new THREE.InstancedMesh(new THREE.ConeGeometry(.022,.3,4),std('#ffffff'),2200),o=new THREE.Object3D(),co=new THREE.Color();for(let i=0;i<2200;i++){o.position.set(rr(-16,18),.1,-Math.pow(rnd(),2)*7);if(Math.abs(o.position.x)<P.r)o.position.y=-90;o.rotation.set(rr(-.4,.4),0,rr(-.4,.4));o.scale.set(1,rr(.5,1.3),1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,co.set(P.top).multiplyScalar(rr(.7,1.5)))}add(im)}
 /* background */
 const bg=grp();add(bg);
 const LEAF=new THREE.SphereGeometry(1,6,4).scale(1,.32,.62);
 const inst=(g,m,L)=>{const im=new THREE.InstancedMesh(g,m,L.length),o=new THREE.Object3D(),co=new THREE.Color();L.forEach((q,i)=>{o.position.set(...q.p);o.rotation.set(...(q.r||[0,0,0]));Array.isArray(q.s)?o.scale.set(...q.s):o.scale.setScalar(q.s||1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,co.set(q.c||'#fff'))});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;return im};
 {const tr=[],lf=[],cone=[],fe=[],leafC=P.bg=='autumn'?['#b8561d','#d98e2b','#9c3b19','#c9a035']:['#3f6b2a','#54823a','#2f5522','#6b9445'];
  if(P.bg=='farm'||P.bg=='autumn')for(const[x,z,s]of[[-8.5,-9,1],[-13,-13,1.3],[7.5,-10,1.05],[12,-8,1],[17,-14,1.4],[2,-20,1.3],[-3,-22,1.5],[-20,-20,1.5],[24,-22,1.6]]){tr.push({p:[x,1.3*s,z],s:[.28*s,2.6*s,.28*s],c:'#5a4030'});for(let i=0;i<1100;i++){const a=rr(0,6.28),b=Math.acos(rr(-.8,1)),q=2.1*s*(i<60?rr(.2,.6):rr(.62,1.04)+.12*S(a*4+x)*S(b*5));lf.push({p:[x+Math.cos(a)*S(b)*q*1.15,3.8*s+Math.cos(b)*q*.85,z+S(a)*S(b)*q],r:[rr(0,6),rr(0,6),0],s:(i<60?1.1:rr(.2,.4))*s,c:i<60?shade(leafC[0],.45):leafC[rnd()*4|0]})}}
  if(P.bg=='pines')for(let i=0;i<34;i++){const x=rr(-26,28),z=rr(-34,-9),s=rr(.9,1.6);tr.push({p:[x,.8*s,z],s:[.2*s,1.6*s,.2*s],c:'#4a3323'});for(let j=0;j<5;j++)cone.push({p:[x,(1.7+j*1.05)*s,z],r:[0,rr(0,6),0],s:[(1.6-j*.27)*s,1.6*s,(1.6-j*.27)*s],c:E.place=='barf'?['#dfeaf3','#6f8f86','#c4d6de'][(i+j)%3]:['#28492f','#345c39','#1f3d29'][(i+j)%3]})}
  if(P.bg=='desert'){for(const[x,z,s]of[[-14,-26,9],[10,-34,12],[26,-30,9],[-30,-36,13]])bg.add((()=>{const q=mesh(new THREE.SphereGeometry(1,24,12),P.top,x,-1,z,0);q.scale.set(s*1.5,s*.45,s*.7);return q})());for(const[x,z]of[[-8.5,-8],[8.5,-11],[13,-9]]){tr.push({p:[x,.95+.7,z],s:[.33,3.3,.33],c:'#4f7a3d'},{p:[x+.75,2.1,z],s:[.2,1.4,.2],c:'#4f7a3d'},{p:[x+.4,1.6,z],r:[0,0,PI/2],s:[.18,.8,.18],c:'#4f7a3d'},{p:[x-.7,2.5,z],s:[.19,1.2,.19],c:'#4f7a3d'},{p:[x-.4,2,z],r:[0,0,PI/2],s:[.17,.7,.17],c:'#4f7a3d'})}}
  if(P.bg=='factory'){for(const[x,z,w,h,c]of[[-12,-16,9,7,'#8b5a44'],[10,-18,10,9,'#79604f'],[0,-26,12,6,'#8d7f70'],[22,-22,9,7,'#6d5548']]){bg.add(box(w,h,6,c,x,h/2,z));for(let i=0;i<4;i++)bg.add(box(w*.14,1.2,.1,'#2c3a44',x-w*.36+i*w*.24,h*.6,z+3.03))}for(const x of[-9.5,13.5])bg.add(cyl(.9,.65,14,'#9a5b45',x,7,-20))}
  if(P.bg!='factory')for(let i=-9;i<11;i++){if(Math.abs(i*2)<P.r+.3)continue;const c=P.bg=='desert'?'#a9845a':'#8a6a48';fe.push({p:[i*2,.55,-3.6],s:[.13,1.15,.13],c});for(const y of[.4,.85])fe.push({p:[i*2+1,y,-3.55],s:[2,.1,.06],c})}
  if(tr.length)bg.add(inst(new THREE.CylinderGeometry(1,1,1,10),std('#fff'),tr));if(lf.length)bg.add(inst(LEAF,std('#fff',{side:THREE.DoubleSide}),lf));if(cone.length)bg.add(inst(new THREE.ConeGeometry(1,1,9),std('#fff',{flatShading:true}),cone));if(fe.length)bg.add(inst(new THREE.BoxGeometry(1,1,1),std('#fff'),fe));}

 /* ---------- people ---------- */
 const SK='#d99a6c';
 function man(o){const g=grp(),hip=grp(),tor=grp(),hd=grp();g.add(hip);const pt=M(o.pants),sh=M(o.shirt),sk=M(o.skin||SK);
  hip.add(mesh(new THREE.SphereGeometry(.17,18,12).scale(1.05,.8,.8),pt));tor.position.y=.08;hip.add(tor);
  tor.add(mesh(new THREE.CapsuleGeometry(.175,.27,8,18).scale(1.12,1,.8),sh,0,.27,0),cyl(.065,.06,.14,sk,0,.6,0));if(o.belt)tor.add(mesh(new THREE.TorusGeometry(.175,.03,8,24).rotateX(PI/2).scale(1.12,1,.85),'#2a2018',0,.06,0));if(o.vest)tor.add(box(.36,.32,.3,o.vest,0,.3,0));
  hd.position.y=.66;tor.add(hd);hd.add(mesh(new THREE.SphereGeometry(.145,22,18).scale(.92,1.12,1),sk,0,.13,0),ball(.028,sk,0,.11,.15),ball(.03,sk,.135,.12,0),ball(.03,sk,-.135,.12,0));
  const eyes=[-1,1].map(s=>{const e=grp(mesh(new THREE.SphereGeometry(.03,12,10).scale(1,1.1,.5),'#ffffff'),mesh(new THREE.SphereGeometry(.016,10,8),'#1c120c',0,0,.012));e.position.set(s*.052,.155,.128);hd.add(e);return e});
  const br=[-1,1].map(s=>{const e=box(.06,.013,.02,'#1a100a',s*.054,.21,.135);hd.add(e);return e});const mo=mesh(new THREE.SphereGeometry(.026,12,8).scale(1.3,1,.5),'#5c1f1a',0,.055,.135);hd.add(mo);
  if(o.helmet){hd.add(mesh(new THREE.SphereGeometry(.18,22,12,0,PI*2,0,PI/2).scale(1,.95,1.1),o.helmet,0,.17,0),mesh(new THREE.CylinderGeometry(.19,.205,.03,22).scale(1,1,1.12),o.helmet,0,.175,.01),box(.1,.025,.03,'#1a100a',0,.085,.15))}
  else{hd.add(mesh(new THREE.SphereGeometry(.158,22,14,0,PI*2,0,PI*.52).scale(.96,1.12,1.02),'#17100c',0,.145,-.018));for(let i=0;i<9;i++){const q=mesh(new THREE.ConeGeometry(.045,.13,7),'#17100c',-.1+i%5*.05,.29+(i>4?.02:0),i>4?-.03:.07);q.rotation.set(.7-(i>4)*.9,0,(2-i%5)*.25);hd.add(q)}}
  if(o.hood){const q=mesh(new THREE.TorusGeometry(.13,.055,10,20).rotateX(PI/2-.4),sh,0,.55,-.04);tor.add(q);tor.add(box(.2,.1,.02,shade(o.shirt,.8),0,.16,.145))}
  const lim=(par,x,y,r1,l1,m1,r2,l2,m2,end)=>{const a=grp();a.position.set(x,y,0);par.add(a);a.add(cap(r1,l1,m1,0,-l1/2,0));const b=grp();b.position.y=-l1-.02;a.add(b);b.add(cap(r2,l2,m2,0,-l2/2,0));const e=end();e.position.y=-l2-.05;b.add(e);return[a,b,e]};
  const arm=[-1,1].map(s=>lim(tor,s*.235,.45,.062,.24,sh,.048,.22,o.hood||o.helmet?sh:sk,()=>{const q=grp(mesh(new THREE.SphereGeometry(.052,12,10).scale(.8,1.15,.9),sk));return q})),leg=[-1,1].map(s=>lim(hip,s*.095,-.04,.085,.36,pt,.064,.36,pt,()=>grp(mesh(new THREE.CapsuleGeometry(.055,.13,5,12).rotateX(PI/2),o.shoe||'#2a2019',0,-.02,.05))));
  g.J={hip,tor,hd,arm,leg,eyes,br,mo};
  // pose: y hip height, l lean, hx/hy head, sh[2] shoulder, so[2] out, el[2], th[2], to[2], kn[2], f face(0 calm,1 fear,2 smile), rx body
  g.pose=q=>{const A=(v,i)=>Array.isArray(v)?v[i]:v||0;hip.position.y=q.y;hip.rotation.x=q.rx||0;tor.rotation.x=q.l||0;tor.rotation.y=q.ty||0;hd.rotation.set(q.hx||0,q.hy||0,q.hz||0);for(const i of[0,1]){const s=i?1:-1;arm[i][0].rotation.set(A(q.sh,i),0,s*(A(q.so,i)||.1),'YXZ');arm[i][1].rotation.x=A(q.el,i);leg[i][0].rotation.set(A(q.th,i),0,s*(A(q.to,i)||.03));leg[i][1].rotation.x=A(q.kn,i);const f=q.f||0;br[i].rotation.z=s*(f==1?-.45:f==3?.4:-.08);br[i].position.y=f==1?.222:.208;eyes[i].scale.setScalar(f==1?1.3:1)}const f=q.f||0;mo.scale.set(f==2?1.7:1,f==1?1.6:f==2?.75:.35,1);return g};return g}
 const mix=(a,b,u)=>{if(u<=0)return a;if(u>=1)return b;const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const p=a[k]??0,q=b[k]??0;o[k]=Array.isArray(p)||Array.isArray(q)?[0,1].map(i=>lerp(Array.isArray(p)?p[i]:p,Array.isArray(q)?q[i]:q,u)):k=='f'?(u>.5?q:p):lerp(p,q,u)}return o};
 const POSE={
  sit:t=>({y:.13,l:.12+.02*S(t*2.2),sh:[-1.15,-1.15],el:[-.75,-.75],so:[-.12,-.12],th:[-2.15,-2.15],to:[.12,.12],kn:[1.95,1.95],hy:.35*S(t*1.1),hx:.05}),
  fear:t=>({y:.13,l:.3+.02*S(t*31),sh:[-2.55,-2.55],el:[-2,-2],so:[.25,.25],th:[-2.3,-2.3],to:[.08,.08],kn:[2.15,2.15],hy:.25*S(t*5),hx:-.15,f:1}),
  think:t=>({y:.13,l:.15,sh:[-1.1,-1.65],el:[-.6,-2.2],so:[-.12,-.25],th:[-2.15,-2.15],to:[.12,.12],kn:[1.95,1.95],hz:.12*S(t*1.7),hx:-.2}),
  smile:t=>({y:.13,l:-.05,sh:[-1.1,-2.3+.12*S(t*6)],el:[-.6,-1.1],so:[-.1,.3],th:[-2.1,-1.7],to:[.12,.12],kn:[1.9,1.5],hz:.08*S(t*4),f:2}),
  hold:t=>({y:.13,l:-.03,sh:[-1.55+.1*S(t*7),-1.55-.1*S(t*7)],el:[-.55,-.55],so:[-.1,-.1],th:[-2.1,-2.1],to:[.2,.2],kn:[1.9,1.9],hx:-.1}),
  up:t=>({y:.13,l:-.1,sh:[-2.75+.12*S(t*8),-2.75-.12*S(t*8)],el:[-.35,-.35],so:[.05,.05],th:[-2.1,-2.1],to:[.2,.2],kn:[1.9,1.9],hx:-.5}),
  kdig:t=>({y:.47,l:.55+.18*S(t*9),sh:[-1.7+.5*S(t*9),-1.5+.5*S(t*9)],el:[-.6,-.6],th:[-.35,.25],kn:[1.75,1.35],hx:-.15}),
  crawl:t=>({y:.5,l:1.35,sh:[-1.45+.45*S(t*8),-1.45-.45*S(t*8)],el:[-.25,-.25],th:[-.1-.4*S(t*8),-.1+.4*S(t*8)],kn:[1.5,1.5],hx:-1.05}),
  lie:t=>({y:.16,rx:1.45,l:.02,sh:[-2.6,-2.4],el:[-.9,-.9],so:[.4,.4],th:[.02,.05],kn:[.15,.05],hx:-.7+.04*S(t*2),hy:.3*S(t*1.4)}),
  stand:t=>({y:.92,l:.03,sh:[.08,-.08],el:[-.25,-.25],so:[.14,.14],hy:.4*S(t*1.3)}),
  walk:t=>({y:.91+.02*S(t*14),l:.08,sh:[.5*S(t*7),-.5*S(t*7)],el:[-.5,-.5],th:[-.5*S(t*7),.5*S(t*7)],kn:[.35+.35*S(t*7+1),.35-.35*S(t*7+1)]}),
  cheer:t=>({y:.92+.09*Math.abs(S(t*7)),sh:[-2.8,-2.8],so:[.35+.15*S(t*9),.35-.15*S(t*9)],el:[-.2,-.2],th:[-.1,.08],kn:[.2,.1],f:2,hx:-.1}),
  poke:t=>({y:.88,l:.2+.15*S(t*6),sh:[-1.35+.25*S(t*6),-1.15+.25*S(t*6)],el:[-.35,-.6],th:[-.45,.35],kn:[.4,.15]}),
  point:t=>({y:.92,l:.05,sh:[-1.5,.1],el:[-.05,-.3],so:[.02,.1],hx:.05*S(t*5),f:3}),
  puzzled:t=>({y:.92,l:.05,sh:[-.1,-2.3],el:[-.3,-1.9],so:[.12,.3],hz:.15*S(t*2.4),hy:.3*S(t*1.6)}),
  listen:t=>({y:.72,l:.55,sh:[-1.7,-.9],el:[-.8,-.5],th:[-.75,-.2],kn:[.95,.75],hz:-.3})
 };
 const hero=add(man({shirt:E.shirt||'#d8402f',pants:'#34507c',hood:1,shoe:'#f2f2f2'}));
 const K={shirt:'#5c6b3c',pants:'#4b5733',helmet:'#46522f',vest:'#3b4529',...(E.seek||{})};
 const sold=[0,1,2].map(i=>add(man({shirt:K.shirt,pants:K.pants,helmet:K.helmet,vest:K.vest,belt:1,skin:K.skin||['#c98d61','#d9a06f','#b97c52'][i]})));
 const dog=()=>{const g=grp(),c='#6b4526',k='#2a1b12';const b=mesh(new THREE.CapsuleGeometry(.17,.5,8,14).rotateZ(PI/2),c,0,.55,0);g.add(b,mesh(new THREE.CapsuleGeometry(.175,.12,8,14).rotateZ(PI/2),k,-.05,.6,0));const h=grp(ball(.15,c,0,0,0),mesh(new THREE.CapsuleGeometry(.07,.14,6,10).rotateZ(PI/2),k,-.17,-.04,0),ball(.03,'#0c0807',-.28,-.02,0),mesh(new THREE.ConeGeometry(.055,.16,8),k,.04,.17,.07),mesh(new THREE.ConeGeometry(.055,.16,8),k,.04,.17,-.07),ball(.02,'#0c0807',-.11,.05,.1));h.position.set(-.47,.82,0);g.add(h);const n=cap(.1,.2,c,-.36,.7,0);n.rotation.z=.8;g.add(n);const L=[[-.27,.1],[-.27,-.1],[.27,.1],[.27,-.1]].map(([x,z])=>{const l=grp(cap(.045,.38,c,0,-.22,0));l.position.set(x,.48,z);g.add(l);return l}),tl=grp(cap(.035,.3,k,0,.17,0));tl.position.set(.38,.65,0);g.add(tl);g.anim=(t,run,sn)=>{L.forEach((l,i)=>l.rotation.z=run*.6*S(t*14+(i%3?PI:0)));h.rotation.z=sn*(.5+.12*S(t*13));h.position.y=.82-sn*.33;tl.rotation.z=-.7+.35*S(t*15)};return g};
 const dogs=[add(dog()),add(dog())];

 /* ---------- props ---------- */
 const wm=std('#ffffff',{map:tW}),plank=(w,h,d,x,y,z)=>box(w,h,d,wm,x,y,z);
 const BX={x:0,y:1.12,w:1.55,h:1.12};
 const crate=add(grp(plank(3.3,.13,.5,0,2.3,-.12),plank(3.3,.13,.5,0,-.05,-.12),plank(.13,2.3,.5,-1.6,1.12,-.12),plank(.13,2.3,.5,1.6,1.12,-.12)));
 const bam=(h)=>{const g=grp(cyl(.075,.075,h,'#c9b24a',0,h/2,0));for(let y=.4;y<h;y+=.62)g.add(cyl(.088,.088,.05,'#8f7d2c',0,y,0));return g};const tube=add(bam(6));
 const flower=add(grp());for(let i=0;i<9;i++){const q=mesh(new THREE.SphereGeometry(.16,8,6).scale(.35,1.5,.12),i%2?'#3f7a2e':'#5a9a3d',S(i*2.2)*.17,.12,Math.cos(i*2.2)*.17);q.rotation.set(Math.cos(i*2.2)*.7,0,-S(i*2.2)*.7);flower.add(q)}for(const[x,y]of[[0,.55],[-.24,.38],[.25,.42]]){flower.add(cap(.018,.3,'#3f7a2e',x*.6,y-.2,0),ball(.075,'#f4c52c',x,y,.03));for(let i=0;i<7;i++)flower.add(mesh(new THREE.SphereGeometry(.075,8,6).scale(1,1,.4),'#e8457a',x+Math.cos(i*.9)*.12,y+S(i*.9)*.12,0))}
 const spear=()=>{const g=grp(mesh(new THREE.CylinderGeometry(.035,.035,4.4,10).rotateZ(PI/2),'#7a5230',2.4,0,0),mesh(new THREE.ConeGeometry(.09,.42,10).rotateZ(PI/2),std('#cdd5dc',{metalness:.8,roughness:.25}),0,0,0));return g};const spears=[0,1,2].map(()=>add(spear()));
 const lantern=add(grp(cyl(.09,.09,.04,'#3b3b3f',0,.02,0),mesh(new THREE.CylinderGeometry(.075,.075,.17,14),new THREE.MeshBasicMaterial({color:'#ffc46b'}),0,.125,0,0),cyl(.09,.04,.07,'#3b3b3f',0,.24,0),mesh(new THREE.TorusGeometry(.07,.01,6,16),'#3b3b3f',0,.3,0)));
 const garlic=add(grp());for(let i=0;i<9;i++){const a=-1.3+i*.325;garlic.add(mesh(new THREE.SphereGeometry(.11,12,10).scale(1,.95,.9),'#f4ecdd',a,-.28*Math.cos(a*1.1)-.02,0),mesh(new THREE.ConeGeometry(.045,.13,8),'#d9c7a8',a,-.28*Math.cos(a*1.1)+.12,0))}
 const foil=add(grp());for(let i=0;i<7;i++)foil.add(box(.46,.13,.6,std('#e6edf4',{metalness:.9,roughness:.22+.1*(i%3)}),-1.32+i*.44,(i%2)*.05,0));
 const pads=add(grp());for(let i=0;i<8;i++)for(const s of[-1,1])pads.add(mesh(new THREE.SphereGeometry(.19,10,8),'#f6f2ea',s*1.42,.25+i*.27,-.35+(i%2)*.15));for(let i=0;i<11;i++)pads.add(mesh(new THREE.SphereGeometry(.19,10,8),'#f0ebe0',-1.4+i*.28,2.12,-.35+(i%2)*.15));
 const basket=add(grp(cyl(.24,.3,.26,'#a9783c',0,.13,0)));for(let i=0;i<7;i++)basket.add(ball(.095,i%3?'#d2332b':'#e9a82b',S(i*2.4)*.16*(i<6),.29+(i==6)*.1,Math.cos(i*2.4)*.16*(i<6)));
 const cans=add(grp());for(let i=0;i<5;i++){const c=cyl(.1,.1,.26,std('#b9c1c9',{metalness:.85,roughness:.35}),(i-2)*.2,(i%2)*.12,(i%3)*.08);c.rotation.z=i;cans.add(c)}
 const drone=add(grp(box(.55,.16,.4,'#2c2f36',0,0,0),ball(.1,std('#ff3b2f',{emissive:'#ff2a1a',emissiveIntensity:2}),0,-.12,.1)));const rot=[];for(const[x,z]of[[-.55,.35],[.55,.35],[-.55,-.35],[.55,-.35]]){const a=mesh(new THREE.CylinderGeometry(.33,.33,.015,20),new THREE.MeshStandardMaterial({color:'#9fb0bd',transparent:true,opacity:.45}),x,.14,z,0);rot.push(a);drone.add(a,box(Math.abs(x),.05,.05,'#1d1f24',x/2,.04,z))}
 const cone=add(mesh(new THREE.ConeGeometry(1,1,30,1,true),new THREE.MeshBasicMaterial({color:'#ff4a35',transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),0,0,.4,0));
 const det=add(grp(mesh(new THREE.CylinderGeometry(.27,.27,.05,24),'#e0a92b',0,.05,0)));{const s=cyl(.025,.025,1.25,'#33363c',.4,.55,0);s.rotation.z=-.72;det.add(s)}
 const rings=[0,1,2].map(()=>add(mesh(new THREE.TorusGeometry(1,.03,8,40),new THREE.MeshBasicMaterial({color:'#ffd23b',transparent:true}),0,0,.15,0)));
 const digger=add(grp());{const y='#e8a81d',k='#25272b';digger.add(box(1.9,.55,1.4,k,0,.32,0),box(1.9,.8,1.3,y,.15,1.05,0),box(.9,1,1.1,'#9cc3d6',-.35,1.85,0),box(1,.12,1.2,y,-.35,2.4,0));for(let i=0;i<4;i++){const q=cyl(.25,.25,1.5,'#4b4e55',-.7+i*.47,.3,0);q.rotation.x=PI/2;digger.add(q)}}
 const beam=()=>add(box(1,.28,.28,'#e8a81d',0,0,.3)),b1=beam(),b2=beam(),bucket=add(grp(box(.95,.12,.9,'#3a3d44',0,-.35,0),box(.12,.75,.9,'#3a3d44',.45,0,0)));for(let i=0;i<4;i++)bucket.add(box(.22,.07,.08,'#c9ced6',-.55,-.36,-.33+i*.22));
 const link=(m,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1];m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,.3);m.scale.x=Math.hypot(dx,dy);m.rotation.z=Math.atan2(dy,dx)};
 const hose=add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[7,.1,.3],[5.6,1.3,.3],[4.2,1.25,.3]].map(v=>new THREE.Vector3(...v))),30,.1,10),'#c23a2b'));
 const watM=new THREE.MeshStandardMaterial({color:'#3f9fd0',transparent:true,opacity:.62,roughness:.08,metalness:.1,depthWrite:false}),water=add(mesh(new THREE.BoxGeometry(1,1,1.5),watM,0,0,-.86,0)),sump=add(mesh(new THREE.BoxGeometry(1,1,1.5),watM,0,0,-.86,0));
 const lid=add(plank(1.5,.12,1.5,0,0,-.85)),spade=add(grp(cyl(.025,.025,.8,'#8a5a33',0,.4,0),box(.2,.28,.03,'#9aa3ab',0,-.1,0)));
 const snake=add(grp());const sn=[];for(let i=0;i<16;i++){const q=ball(i?.115-i*.0045:.15,i%2?'#4f9a34':'#e8cf3a',0,0,0);sn.push(q);snake.add(q)}
 const door=add(box(.12,1.35,1.4,std('#8f98a1',{metalness:.7,roughness:.4}),0,0,-.85));
 // particle sprites
 const spT={fire:spriteTex([[0,'rgba(255,245,190,1)'],[.3,'rgba(255,170,40,.9)'],[.65,'rgba(230,60,10,.45)'],[1,'rgba(120,10,0,0)']]),smoke:spriteTex([[0,'rgba(70,66,64,.85)'],[.6,'rgba(70,66,64,.35)'],[1,'rgba(70,66,64,0)']]),drop:spriteTex([[0,'rgba(225,245,255,.95)'],[.5,'rgba(120,195,235,.6)'],[1,'rgba(90,170,220,0)']]),dust:spriteTex([[0,shade(P.soil,1.5).replace('rgb','rgba').replace(')',',.8)')],[1,'rgba(120,90,60,0)']])};
 const pool=Array.from({length:150},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,fog:false}));s.visible=false;add(s);return s});let pi=0;
 const puff=(k,x,y,z,s,a=1)=>{if(pi>=pool.length)return;const p=pool[pi++];p.visible=true;p.material.map=spT[k];p.material.blending=k=='fire'?THREE.AdditiveBlending:THREE.NormalBlending;p.material.opacity=a;p.position.set(x,y,z);p.scale.setScalar(s);p.material.needsUpdate=false};
 const hs=(i,j)=>{const q=S(i*127.1+j*311.7)*43758.5;return q-Math.floor(q)};
 const fx={
  fire:(k,t)=>{for(let i=0;i<46*k;i++){const a=.15+hs(i,1)*2.85,l=(t*(.7+hs(i,2)*.6)+hs(i,3))%1;puff('fire',Math.cos(a)*P.r*.98,S(a)*P.h*.93+l*1.5,.25+hs(i,4)*.3,(1.5-l)*1*(.6+hs(i,5)*.6),(1-l)*k)}for(let i=0;i<14*k;i++){const l=(t*.35+hs(i,7))%1;puff('smoke',(hs(i,8)-.5)*P.r*1.6+l,P.h*.8+l*5,.1,1.6+l*3,(1-l)*.7*k)}},
  smoke:(k,t,x,y,w)=>{for(let i=0;i<40*k;i++){const l=(t*.45+hs(i,7))%1;puff('smoke',x+(hs(i,8)-.5)*w*(.4+l),y+l*2*hs(i,9),.06+.01*i%.2,.7+l*1.5,Math.sin(l*PI)*k)}},
  stream:(k,t,A,B,n=34)=>{for(let i=0;i<n*k;i++){const l=(t*1.7+i/n)%1;puff('drop',lerp(A[0],B[0],l)+hs(i,1)*.1,lerp(A[1],B[1],l)+S(l*PI)*(A[2]||0),.3,.34,.9)}},
  dig:(k,t,x,y)=>{for(let i=0;i<14*k;i++){const l=(t*1.6+hs(i,2))%1;puff('dust',x+(hs(i,3)-.5)*1.2*l*1.6,y+S(l*PI)*.55*hs(i,4),-.2,.16+.3*l,(1-l)*.9)}}};

 /* ---------- state + actions ---------- */
 const PIT=-3.35,EX=9.2; // floor of the lower room, exit x
 const all=[];let st={};const keys=['cave','box','tube','lamp','garlic','foil','pad','food','cans','flower','pit','drain','door','tun'];
 const SETS={hook:['cave'],f_spear:['box'],f_box:['box'],f_lamp:['lamp'],f_rain:['foil'],f_cold:['pad'],f_air:['tube','lamp'],f_dog:['garlic'],f_drone:['foil'],f_sound:['pad'],f_food:['food'],f_metal:['cans'],f_pipe:['flower'],f_pit:['pit'],f_flood:['drain'],f_snake:['door'],tunnel:['tun']};
 E.scenes.forEach(s=>{const b={...st};(SETS[s.a]||[]).forEach(k=>st[k]=1);all.push(b)});
 const vis=(o,v)=>{o.visible=!!v;return v};
 let CP=null;
 const CAMS={ // x,y,dist
  hook:[.3,2.1,27],settle:[0,.6,13],t_roof:[.3,2.9,24],f_box:[0,.8,14.5],t_dark:[0,.6,10.5],f_lamp:[-.3,.6,11],t_rain:[.5,2.8,25],f_rain:[0,1.2,17],t_cold:[0,.6,11.5],f_cold:[0,.7,14],t_spear:[2,1.3,22],f_spear:[.5,.6,15.5],t_air:[0,.55,11],f_air:[.2,2.2,24],t_dog:[2.6,.9,20],f_dog:[2.2,.9,21],t_drone:[.6,3.6,28],f_drone:[0,1,16],t_sound:[2.2,.9,20],f_sound:[0,.6,14],t_food:[0,.5,10.5],f_food:[0,.5,11],t_metal:[2.4,.8,21],f_metal:[-3.4,.4,23],t_pipe:[1.6,3.4,26],f_pipe:[.4,3.9,23],t_fire:[.7,2.4,28],t_smoke:[1.4,1.4,23],t_digger:[2.3,2.8,31],f_pit:[0,-1.6,20],calm:[0,-3.1,12],t_flood:[1.6,-1.2,27],f_flood:[-.4,-4,17],t_snake:[.2,-3.2,13],f_snake:[.3,-3.2,13],tunnel:[4,-2.6,20],e_khema:[8.6,-.6,20],e_gari:[8.8,-.5,20],e_wardi:[8.6,-.5,19],e_darakht:[8.8,-.4,20],cta:[8.6,.2,16]};
 /* end sets */
 const tent=add(grp());{const s=new THREE.Shape([[-1.9,0],[1.9,0],[0,2.7]].map(v=>new THREE.Vector2(...v)));tent.add(mesh(new THREE.ExtrudeGeometry(s,{depth:2.6,bevelEnabled:false}),std('#7d8450',{side:THREE.DoubleSide}),0,0,-4.6),mesh(new THREE.ShapeGeometry(new THREE.Shape([[-.6,0],[.6,0],[0,1.9]].map(v=>new THREE.Vector2(...v)))),'#23261a',0,0,-1.98));const pot=grp(cyl(.3,.34,.4,'#2b2c30',0,.62,0),box(1,.06,.06,'#6b4a2a',0,.12,0),box(.06,.06,.7,'#6b4a2a',0,.14,0));pot.position.set(1.7,0,-1.2);tent.add(pot)}
 const jeep=add(grp());{const g='#5f6b3a';jeep.add(box(3.4,.7,1.6,g,0,.85,0),box(1.1,.35,1.6,g,-1.15,1.35,0),box(.08,.65,1.4,'#a9c9d8',-.55,1.75,0),box(1.2,.5,.2,g,1,1.4,.7),box(.1,.8,1.5,g,1.65,1.4,0),box(.12,.14,.14,'#fff3b8',-1.72,1,.5));jeep.W=[];for(const x of[-1.05,1.05]){const w=grp(mesh(new THREE.CylinderGeometry(.45,.45,.3,20).rotateX(PI/2),'#1a1a1c'),mesh(new THREE.CylinderGeometry(.2,.2,.32,6).rotateX(PI/2),'#b8bdc4'));w.position.set(x,.45,.75);jeep.add(w);jeep.W.push(w)}}
 const tree=add(grp(cyl(.55,.42,4.4,'#5a4030',0,2.2,-2.6)));{const L=[];for(let i=0;i<1300;i++){const a=rr(0,6.28),b=Math.acos(rr(-.8,1)),q=i<60?rr(.4,1.3):rr(1.6,2.5);L.push({p:[Math.cos(a)*S(b)*q*1.2,5.4+Math.cos(b)*q*.85,-2.6+S(a)*S(b)*q],r:[rr(0,6),rr(0,6),0],s:i<60?1.1:rr(.2,.38),c:i<60?'#1d3315':['#3f6b2a','#54823a','#2f5522','#6b9445'][rnd()*4|0]})}tree.add(inst(LEAF,std('#fff',{side:THREE.DoubleSide}),L))}
 /* the thing this story is about, kept beside the hero */
 const thing=add(grp());{const g=thing,wh='#f4f1ea',k='#1c1714',el=(x,y,z,a,b,c,m)=>g.add(mesh(new THREE.SphereGeometry(1,16,12).scale(a,b,c),m,x,y,z)),bx=(...a)=>g.add(box(...a)),cy=(...a)=>g.add(cyl(...a));
  const beast=(m,m2,ear)=>{el(0,.16,0,.13,.14,.2,m);el(0,.33,.14,.11,.1,.1,m);el(0,.3,.23,.05,.04,.04,m2);for(const q of[-1,1]){el(q*.045,.36,.23,.018,.02,.012,k);el(q*.08,.03,.12,.04,.04,.07,m2);ear(q)}};
  const T={paper:()=>{bx(.42,.56,.02,'#ecdcae',0,.3,0);for(let i=0;i<4;i++)bx(.28,.02,.03,'#8a5a33',0,.42-i*.08,0);bx(.08,.08,.035,'#c22e22',.1,.12,0)},key:()=>{g.add(mesh(new THREE.TorusGeometry(.12,.035,10,24),'#e2b23a',0,.45,0));cy(.03,.03,.36,'#e2b23a',0,.16,0);bx(.12,.05,.05,'#e2b23a',.07,.03,0);bx(.09,.05,.05,'#e2b23a',.06,.12,0)},button:()=>{bx(.42,.22,.34,'#3b4048',0,.11,0);cy(.13,.13,.1,std('#e8261c',{emissive:'#a01008'}),0,.27,0)},
   rabbit:()=>beast(wh,'#e9b9b4',q=>el(q*.045,.52,.12,.03,.14,.02,wh)),cat:()=>{beast('#e08a35','#f6e3cb',q=>g.add(mesh(new THREE.ConeGeometry(.045,.1,4),'#e08a35',q*.06,.44,.13)));const t=cap(.025,.26,'#e08a35',.12,.24,-.17);t.rotation.z=-.5;g.add(t)},cub:()=>{el(0,.33,.09,.17,.17,.06,'#9a5a22');beast('#dba24a','#f3dcae',q=>el(q*.1,.43,.12,.04,.04,.03,'#dba24a'))},
   camera:()=>{bx(.42,.28,.2,'#25272c',0,.2,0);const l=cyl(.1,.1,.14,'#6a7480',0,.2,.15);l.rotation.x=PI/2;g.add(l);bx(.12,.06,.1,'#c3c9cf',.1,.37,0)},ball:()=>{el(0,.1,0,.1,.1,.1,'#c4281f');const b=box(.14,.62,.06,'#d6a868',.26,.34,0);b.rotation.z=-.25;g.add(b);const h=cyl(.03,.03,.24,'#25272c',.37,.74,0);h.rotation.z=-.25;g.add(h)},
   rocket:()=>{cy(.12,.12,.5,wh,0,.4,0);g.add(mesh(new THREE.ConeGeometry(.12,.24,16),'#d8332a',0,.77,0));for(const q of[-1,1])bx(.1,.2,.04,'#d8332a',q*.15,.2,0);el(0,.46,.1,.05,.05,.04,'#4aa3dc')},bag:()=>{bx(.5,.38,.18,'#7a4a26',0,.2,0);bx(.5,.04,.19,'#d9b25a',0,.27,0);g.add(mesh(new THREE.TorusGeometry(.08,.02,8,18),'#4d2d15',0,.42,0))},cup:()=>{cy(.12,.09,.2,wh,0,.13,0);g.add(mesh(new THREE.TorusGeometry(.06,.018,8,18),wh,.15,.14,0));cy(.105,.105,.01,'#a5622d',0,.235,0);cy(.18,.18,.02,wh,0,.02,0)},
   plate:()=>{cy(.28,.2,.05,wh,0,.06,0);for(let i=0;i<26;i++)el(S(i*2.4)*.15,.12+hs0(i)*.09,Math.cos(i*2.4)*.13,.035,.02,.02,i%3?'#f0c65a':'#e08a2c');el(.02,.24,0,.09,.06,.06,'#9a5426')},book:()=>{bx(.4,.54,.12,'#7a1f2b',0,.28,0);bx(.36,.5,.1,'#f0e6cc',.03,.28,.005);bx(.2,.04,.13,'#d9b25a',-.02,.4,0)},kite:()=>{const q=box(.42,.42,.015,'#e63a7a',0,.42,0);q.rotation.z=PI/4;g.add(q);bx(.015,.58,.03,'#5a3a20',0,.42,0);bx(.58,.015,.03,'#5a3a20',0,.42,0);bx(.03,.2,.02,'#ffd23b',0,.06,0)},
   bot:()=>{bx(.26,.26,.2,'#59b3c9',0,.24,0);bx(.3,.2,.22,'#8fd6e6',0,.49,0);for(const q of[-1,1]){el(q*.07,.5,.115,.035,.04,.015,std('#fff6b0',{emissive:'#ffe95a'}));bx(.08,.12,.12,'#3a7f92',q*.08,.06,0);bx(.05,.2,.08,'#3a7f92',q*.17,.24,0)}cy(.012,.012,.12,'#3a7f92',0,.64,0);el(0,.71,0,.03,.03,.03,'#e8261c')},mango:()=>{for(const q of[-1,0,1]){el(q*.17,q?.1:.12,q?0:.12,.1,.12,.09,q?'#f2a81d':'#f0c02c');bx(.015,.05,.015,'#4b3a1c',q*.17,.23,q?0:.12)}},clock:()=>{const c=cyl(.22,.22,.09,'#d9b25a',0,.26,0);c.rotation.x=PI/2;g.add(c);const f=cyl(.18,.18,.1,wh,0,.26,0);f.rotation.x=PI/2;g.add(f);bx(.02,.13,.12,k,0,.31,0);bx(.1,.02,.12,k,.05,.26,0)},
   chest:()=>{bx(.56,.3,.34,'#7a4a26',0,.15,0);bx(.58,.12,.36,'#94592c',0,.36,0);bx(.06,.44,.38,'#d9b25a',-.18,.22,0);bx(.06,.44,.38,'#d9b25a',.18,.22,0);bx(.08,.1,.4,'#d9b25a',0,.28,0)},sprout:()=>{cy(.14,.1,.18,'#a4552d',0,.09,0);cy(.012,.012,.18,'#4f8a34',0,.26,0);el(-.07,.35,0,.08,.03,.04,'#69b045');el(.07,.38,0,.08,.03,.04,'#69b045')},phone:()=>{bx(.26,.48,.04,'#17181b',0,.27,0);bx(.22,.4,.045,std('#7fd0ff',{emissive:'#3a8fc8'}),0,.27,0);bx(.08,.03,.05,'#e8261c',-.04,.42,0)},pad:()=>{bx(.44,.2,.1,'#5a3fa0',0,.16,0);for(const q of[-1,1])el(q*.2,.12,0,.09,.13,.06,'#5a3fa0');el(.12,.19,.06,.03,.03,.02,'#ffd23b');el(.18,.14,.06,.03,.03,.02,'#e8261c');bx(.1,.03,.12,'#e6e6e6',-.13,.17,0);bx(.03,.1,.12,'#e6e6e6',-.13,.17,0)}};
  T[E.prop]?.();thing.scale.setScalar(1.25)}
 const hat=(()=>{const g=mesh(new THREE.SphereGeometry(.185,22,12,0,PI*2,0,PI/2).scale(1,.95,1.1),K.helmet,0,.18,0);hero.J.hd.add(g);const v=box(.38,.36,.32,K.vest,0,.3,0);hero.J.tor.add(v);return[g,v]})();
 const ends=E.scenes.map(s=>s.a).find(a=>a.startsWith('e_'));

 const C0=a=>CAMS[a][0];let last={};
 function frame(i,u,t,l){ // u progress, l seconds in scene
  const s=E.scenes[i],a=s.a,B=all[i],SE=SETS[a]||[],p={};for(const k of keys)p[k]=B[k]?1:SE.includes(k)?(k=='tun'?seg(u,.05,.85):seg(u,.12,.62)):0;if(a=='hook')p.cave=1;
  pi=0;pool.forEach(q=>q.visible=false);const T=t;const ei=E.scenes.findIndex(q=>q.a=='tunnel'),late=i>ei&&ei>=0;
  const night=s.n?1:0,nk=seg(l,0,.7),pn=i&&E.scenes[i-1].n?1:0,N=lerp(pn,night,nk);
  /* light */
  sun.color.set('#fff0d6').lerp(new THREE.Color('#86a8e8'),N);sun.intensity=lerp(3.1,.75,N);hemi.intensity=lerp(1.5,.8,N);skyM.uniforms.n.value=N;sc.fog.color.set(P.sky[1]).lerp(new THREE.Color('#0d1526'),N);FU.day.value.set(lerp(1.08,.3,N),lerp(1,.35,N),lerp(.92,.52,N));
  /* people default */
  const hide=o=>o.visible=false;[...sold,...dogs,...spears,drone,cone,det,...rings,digger,b1,b2,bucket,hose,water,sump,lid,spade,snake,tent,jeep,tree,...hat,flower].forEach(hide);
  /* hollows */
  const hb=U.hb.value,hr=U.hr.value,set=(k,x,y,w,h,r)=>{hb[k].set(x,y,w,h);hr[k]=Math.min(r,w,h)};
  const wc=p.box;set(0,0,lerp(.86,BX.y,wc),lerp(1.3,BX.w,wc)*(a=='hook'?Math.max(.01,seg(u,.02,.3)):1),lerp(.88,BX.h,wc),lerp(.8,.03,wc));if(a=='hook')hb[0].w=Math.max(.05,.88*seg(u,.02,.3)),hb[0].y=hb[0].w-.02;
  const sh=cl(p.pit*2),rm=cl(p.pit*2-1);set(1,0,-1.45*sh,.5*(sh>0),1.5*sh+.02,.12);set(2,0,PIT+.86*Math.max(.6,rm),.5+1.25*rm,rm>0?.86*Math.max(.6,rm):0,.45);if(!rm)hb[2].z=0;
  const dr=p.drain;set(3,-1.05,PIT-.55*dr,.24*(dr>0),.75*dr,.1);set(4,-.6,PIT-1.75,1.5*cl(dr*2-1),.5,.3);if(dr<.5)hb[4].z=0;
  const tl=(EX-1.2)*p.tun;set(5,1.2+tl/2,PIT+.62,p.tun?tl/2+.3:0,.6,.4);const up=late?1:0;set(6,EX,(PIT+.1)/2+.3,up?.62:0,-PIT/2+.28,.2);
  FU.wood.value.set(BX.x,BX.y,wc>.55?BX.w:0,BX.h);
  U.bite.value.set(1.4,P.h+.3,0);U.bite.value.z=B.dig?2.6:0;const di=E.scenes.findIndex(q=>q.a=='t_digger');if(di>=0&&(i>di||(i==di&&u>.45)))U.bite.value.z=i>di?2.6:2.6*seg(u,.45,.55);
  FU.fire.value=0;fireL.intensity=0;FU.wet.value.set(0,0,0,0);
  /* fixed props */
  vis(crate,wc>0);crate.position.y=(1-wc)*.0;crate.scale.set(1,Math.max(.01,wc),1);
  vis(tube,p.tube);tube.scale.y=Math.max(.01,p.tube)*(p.pit>.9?1:1);const tb=lerp(2.1,PIT+1.5,cl(p.pit)*0);tube.position.set(1.05,tb,.05);
  vis(flower,p.flower);flower.position.set(1.05,tb+6+(1-p.flower)*1.6,.1);flower.scale.setScalar(1.5);
  vis(garlic,p.garlic);garlic.position.set(0,1.95,.12);garlic.scale.setScalar(Math.max(.01,p.garlic));
  vis(foil,p.foil);foil.position.set(0,2.42+(1-p.foil)*.0,.12);foil.scale.x=Math.max(.01,p.foil);
  vis(pads,p.pad);pads.children.forEach((q,k)=>q.visible=k<p.pad*pads.children.length);
  vis(basket,p.food);basket.position.set(-.95,.02+(1-p.food)*1.2,-.7);basket.scale.setScalar(Math.max(.01,p.food));
  vis(cans,p.cans);cans.position.set(-5.4,-.45,-.1);if(p.cans)set(7,-5.4,-.42,.65*p.cans,.33*p.cans,.3);else hb[7].z=0;
  vis(door,p.door);door.position.set(1.35,PIT+.7-(1-p.door)*1.3,-.85);if(p.tun)door.visible=false;
  /* hero place */
  const low=B.pit||p.pit>.55,HY=low?PIT+.03:0.03;let hp=[0,HY,-.75],hy=0,pose='sit',hsup=true;
  const HX=low?.1:0;hp[0]=HX;
  let lampOn=p.lamp,lp=[low?-1.05:-1.15,HY,-.55];
  const put=(m,x,z,ry,ps,y=0)=>{m.visible=true;m.position.set(x,y,z);m.rotation.y=ry;m.pose(ps);return m};
  const Ps=(n,tt=t)=>POSE[n](tt);
  const guards=(n=2,x=4.9,ps='puzzled')=>{for(let k=0;k<n;k++)put(sold[k],x+k*1.05,-1.2-k*.5,-PI/2+.55,Ps(ps,t+k*1.7))};
  let hpose=null;
  switch(a){
  case'hook':{hp=[lerp(-5.2,0,seg(u,0,.42)),0.03,-.75];hy=PI/2*(1-seg(u,.42,.52));pose=u<.42?'walk':'sit';if(u<.15)hp[2]=lerp(.6,.3,u/.15);else hp[2]=lerp(.3,-.75,seg(u,.15,.42));if(u>.5)for(let k=0;k<3;k++)put(sold[k],lerp(11,4.9+k*.9,seg(u,.45,.95)),-1.2-k*.5,-PI/2,u<.95?Ps('walk',t+k):Ps('stand',t+k));break}
  case'settle':pose='think';break;
  case't_spear':{guards(3,4.6,'poke');sold.forEach(m=>m.rotation.y=-PI/2);spears.forEach((q,k)=>{q.visible=true;const z=seg(u,.05+k*.1,.3+k*.12);q.position.set(lerp(4.6,1.05+k*.25,z)+.2*S(t*6+k),[1.35,.75,1.9][k],.1);q.rotation.z=[.04,.1,-.05][k]});pose='fear';hp[0]=-.45;break}
  case'f_spear':{pose=u<.65?'hold':'smile';spears.forEach((q,k)=>{q.visible=u>.6;q.position.set(1.75+.12*S(t*9+k)+(1-seg(u,.6,.75))*2.5,[1.35,.75,1.9][k],.1);q.rotation.z=0});break}
  case't_roof':{for(let k=0;k<30;k++){const q=(t*(.6+hs(k,2)*.5)+hs(k,1))%1;puff('dust',(hs(k,3)-.5)*1.9,1.75-q*q*1.7,-.3,.12+hs(k,4)*.3,1-q*.6)}put(sold[0],-.6,-.5,PI/2,Ps('walk'),P.h*.96);put(sold[1],.7,-.6,-PI/2,Ps('poke'),P.h*.93);guards(1);pose='fear';break}
  case'f_box':pose=u<.65?'hold':'smile';break;
  case't_dark':guards(2,4.8,'listen');hpose={...Ps('fear',t*.4),sh:[-1.5-.3*S(t*2),-1.5+.3*S(t*2)],el:[-.3,-.3],hy:.6*S(t*1.6)};break;
  case'f_lamp':pose=u<.45?'hold':'smile';break;
  case't_rain':case'f_rain':{const f=a=='f_rain',k=1-(f?.35*seg(u,.7,1):0);for(let j=0;j<120*k;j++){const q=(t*1.5+hs(j,1))%1;puff('drop',(hs(j,2)-.5)*15+C0(a),P.h+5-q*(P.h+5.2),1+hs(j,3)*2,.1,1);const d=pool[pi-1];if(d)d.scale.set(.075,1.5,1)}if(!f)for(let j=0;j<14;j++){const q=(t*1.1+hs(j,5))%1;puff('drop',(hs(j,6)-.5)*2.4,2.1-q*2,-.1,.24,1)}guards(2);sun.intensity*=.45;hemi.intensity*=.8;pose=f?(u<.6?'up':'smile'):'fear';break}
  case't_cold':case'f_cold':{const f=a=='f_cold';hpose=f&&u>.6?Ps('smile'):f?Ps('hold'):{...Ps('fear'),sh:[-1.35,-1.35],el:[-1.9,-1.9],so:[-.45,-.45],y:.13+.008*S(t*47)};if(!f)for(let j=0;j<4;j++){const q=(t*.7+j/4)%1;puff('smoke',hp[0]+.1+q*.35,.95+q*.25,-.3,.08+q*.2,.4*(1-q))}break}
  case't_air':hpose={...Ps('fear',t*.5),sh:[-2.2,-2.2],el:[-2.35,-2.35],hx:-.35};for(let k=0;k<5;k++){const q=(t*.6+k*.2)%1;puff('smoke',hp[0]+(k-2)*.12,1.1+q*.7,-.2,.12+q*.25,.28*(1-q))}break;
  case'f_air':pose=u<.6?'up':'smile';hp[0]=u<.6?.75:.2;if(u>.6)for(let k=0;k<8;k++){const q=(t*.5+k/8)%1;puff('drop',1.05+S(q*9)*.1,8-q*6.2,.2,.18,.5)}break;
  case't_dog':dogs.forEach((d,k)=>{d.visible=true;const x=lerp(8,3.95+k*.95,seg(u,0,.35));d.position.set(x,0,.1-k*.7);d.anim(t+k,u<.35?1:.1,seg(u,.3,.45))});put(sold[0],lerp(9,6.4,seg(u,0,.4)),-1.3,-PI/2,u<.4?Ps('walk'):Ps('point'));pose='fear';break;
  case'f_dog':dogs.forEach((d,k)=>{d.visible=true;const f=seg(u,.6,1);d.position.set(3.95+k*.95+f*5,0,.1-k*.7);d.scale.x=u>.6?-1:1;d.anim(t+k,f>0?1.2:.1,u<.6?.8:0)});if(u<=.6)dogs.forEach(d=>d.scale.x=1);put(sold[0],6.4,-1.3,-PI/2,Ps('puzzled'));pose=u<.6?'hold':'smile';break;
  case't_drone':{const x=2.6*S(t*1.1),y=P.h+2.3+.15*S(t*3);drone.visible=cone.visible=true;drone.position.set(x,y,.5);drone.rotation.z=-.12*Math.cos(t*1.1);rot.forEach(q=>q.rotation.y=t*40);cone.position.set(x,y-2.05,.45);cone.scale.set(1.3,3.9,1);cone.material.opacity=.2+.07*S(t*9);guards(2,4.9,'point');pose='fear';break}
  case'f_drone':pose=u<.6?'up':'smile';break;
  case't_sound':{put(sold[0],4.15,-.35,-PI/2,Ps('listen'));put(sold[1],5.5,-1.2,-PI/2,Ps('stand'));pose='sit';hpose={...Ps('sit'),hx:.45,hz:.25,f:1};rings.forEach((q,k)=>{const z=(t*.7+k/3)%1;q.visible=true;q.position.set(.3,1,.12);q.scale.setScalar(.3+z*3.3);q.material.opacity=1-z;q.material.color.set('#ffd23b')});break}
  case'f_sound':pose=u<.6?'hold':'smile';break;
  case't_food':hpose={...Ps('sit'),sh:[-.55,-.55],el:[-1.7,-1.7],so:[-.35,-.35],l:.45+.03*S(t*4),hx:.25,f:1};break;
  case'f_food':pose=u<.6?'hold':'smile';if(u>.6)hpose={...Ps('smile'),sh:[-1,-1.7+.15*S(t*8)],el:[-.6,-2]};break;
  case't_metal':case'f_metal':{const f=a=='f_metal',x=f?-5.4:4.3-.35*S(t*2.5);det.visible=true;det.position.set(x-(f?0:.2)+.25*S(t*3)*(f?1:0),.03,.15);det.scale.x=f?-1:1;put(sold[0],f?-6.6:x+.8,-.1,f?PI/2:-PI/2,{...Ps('stand'),l:.2,sh:[-.7,-.9],el:[-.5,-.4],hx:.3});rings.forEach((q,k)=>{const z=(t*1.3+k/3)%1;q.visible=!f||u>.45;q.position.set(det.position.x,f?-.25:.1,.2);q.scale.setScalar(.2+z*(f?.8:1.5));q.material.opacity=1-z;q.material.color.set(f?'#59e06c':'#ff4635')});if(f&&u>.55){put(sold[1],-4.2,-.9,-PI/2,Ps('cheer'));}pose=f?'smile':'fear';break}
  case't_pipe':put(sold[0],4.6,-1.2,-PI/2,Ps('point'));put(sold[1],5.7,-1.4,-PI/2,Ps('puzzled'));rings.forEach((q,k)=>{if(k)return;q.visible=true;q.position.set(1.05,P.h+1.2,.3);q.scale.setScalar(.75+.1*S(t*7));q.material.opacity=1;q.material.color.set('#ff4635')});pose=low?'think':'fear';break;
  case'f_pipe':pose='smile';break;
  case't_fire':{const k=seg(u,.05,.4);fx.fire(k,t);FU.fire.value=k*(1+.15*S(t*17));fireL.intensity=60*k;fireL.position.set(0,4,3);guards(2,5.1,'cheer');pose='fear';break}
  case't_smoke':{const k=seg(u,.05,.35);fx.smoke(k,t,.3,.3,3);fx.smoke(k*.7,t+3,3.4,.4,1.6);guards(2,4.8,'poke');pose='fear';break}
  case't_digger':{const z=seg(u,.15,.45),w=seg(u,.5,.85);digger.visible=b1.visible=b2.visible=bucket.visible=true;digger.position.set(6.5+(1-seg(u,0,.15))*3,0,-.2);const A=[digger.position.x-.4,1.6],bk=[lerp(lerp(3.6,2.2,z),4.2,w),lerp(lerp(8.6,P.h-.6,z),8.4,w)],m=[lerp(A[0],bk[0],.35)+.7,Math.max(bk[1],5)+1.5];link(b1,A,m);link(b2,m,bk);bucket.position.set(bk[0],bk[1]-.3,.3);bucket.rotation.z=.5-w*.5;if(u>.42)for(let k=0;k<26;k++){const q=(l*1.1+hs(k,1))%1;puff('dust',2+hs(k,2)*2,P.h-.3-q*q*5,.5,.3+hs(k,3)*.35,1-q)}pose='fear';break}
  case'f_pit':{const d=p.pit;hp=[0,lerp(0,PIT+.03,seg(u,.12,.58)),-.75];if(u<.6){pose='kdig';hy=.6;spade.visible=true;spade.position.set(.35,hp[1]+.3+.15*S(t*9),-.35);spade.rotation.z=-.4;fx.dig(1,t,0,hp[1]+.1)}else{pose='smile';lid.visible=true;lid.position.set(0,.02,-.85)}lp[1]=hp[1];break}
  case'calm':pose='think';break;
  case't_flood':{const k=seg(u,.05,.95);hose.visible=true;fx.stream(1,t,[4.2,1.25,.7],[1.6,.6]);fx.stream(seg(u,.15,.3),t,[.3,.4,0],[.1,PIT+.8],16);put(sold[0],5,-.2,-PI/2,Ps('poke',t*.5));put(sold[1],6.2,-1.2,-PI/2,Ps('cheer'));water.visible=true;const h=.95*k+.02;water.scale.set(3.3,h,1);water.position.y=PIT+h/2;pose='fear';hpose=mix(Ps('fear'),{...Ps('stand'),sh:[-2.7,-2.7],so:[.4,.4],f:1},seg(u,.35,.6));break}
  case'f_flood':{const f=1-seg(u,.5,.95);water.visible=f>.02;const h=.95*f+.02;water.scale.set(3.3,h,1);water.position.y=PIT+h/2;const g=seg(u,.55,.95);sump.visible=g>.02;sump.scale.set(2.8,.7*g+.01,1);sump.position.set(-.6,PIT-2.2+.35*g,-.86);if(u<.55){hp[0]=-.6;pose='kdig';hy=-.6;fx.dig(1,t,-1.05,PIT+.1)}else{pose='smile';hp[0]=.5}if(u>.5&&u<.95)fx.stream(1,t,[-1.05,PIT,0],[-1.05,PIT-1.9],14);break}
  case't_snake':case'f_snake':{const f=a=='f_snake',hx=f?lerp(.95,2.3,seg(u,.15,.4)):lerp(3.2,.95,seg(u,.05,.5));snake.visible=!(f&&u>.45);sn.forEach((q,k)=>{q.position.set(hx+k*.11,PIT+.16+(k<4&&!f?(4-k)*.13:0),-.55+.14*S(k*.8-t*7));q.visible=q.position.x<1.72});pose=f&&u>.5?'smile':'fear';hp[0]=-.6;break}
  case'tunnel':{hp=[lerp(.6,EX-.75,p.tun),HY,-.7];hy=PI/2;pose='crawl';lp=[hp[0]+1,HY,-.4];fx.dig(1,t,hp[0]+.75,HY+.5);for(let k=0;k<2;k++)put(sold[k],2.2+k*2.3+1.8,-1.2,-PI/2,Ps('puzzled',t+k));break}
  }
  if(late){lampOn=1;lp=[EX-1.2,HY,-.4];const z=a.startsWith('e_')?seg(u,.05,.4):1;hp=[EX,lerp(PIT,0,z),lerp(-.8,z>=1?-.9:-.8,z)];pose=z<1?'up':'cheer';if(z<1)hpose={...Ps('stand'),sh:[-2.7+.5*S(t*8),-2.7-.5*S(t*8)],th:[-.7+.6*S(t*8),-.7-.6*S(t*8)],kn:[1,1],hx:-.3};
   const w=a=='cta'?1:seg(u,.45,.95);
   if(ends=='e_khema'){tent.visible=true;tent.position.set(EX-.6,0,-1.2);if(z>=1){hp=[EX+.25,0,-1.0];hy=.4;hpose={...Ps('stand'),sh:[-1.2,-1.9+.3*S(t*6)],el:[-.8,-1.7],f:2}}}
   if(ends=='e_gari'){jeep.visible=true;const jx=EX-.6+w*0;jeep.position.set(jx,.03*S(t*30)*w,-1.9);jeep.W.forEach(q=>q.rotation.z=t*8*w);if(z>=1){hp=[jx-.05,.35,-1.75];hy=-.4;hpose={...Ps('sit'),y:.75,sh:[-1.25,-2.6+.2*S(t*8)],el:[-.4,-.4],th:[-1.5,-1.5],kn:[1.2,1.2],f:2};for(let k=0;k<8;k++){const q=(t+k/8)%1;puff('smoke',jx+2+q*1.6,.5+q*.6,-1.6,.3+q*.8,.5*(1-q))}}}
   if(ends=='e_wardi'){hat.forEach(q=>q.visible=w>.05);if(z>=1){hy=.1;hpose={...Ps('stand'),sh:[.05,-2.15],el:[-.2,-2.1],so:[.1,.55],f:2,hy:0};put(sold[0],EX-1.1,-1.5,.15,Ps('stand'));put(sold[1],EX+1.15,-1.5,-.15,Ps('puzzled'))}}
   if(ends=='e_darakht'){tree.visible=true;tree.position.set(EX+.1,0,-.6);if(z>=1){hp=[EX+.1,0,-1.1];hy=0}}
   if(ends!='e_wardi'){for(let k=0;k<2;k++)put(sold[k],4.6+k*.8,-1.6-k*.5,-PI/2,Ps(k?'puzzled':'poke',t+k))}
  }
  /* hero */
  hero.position.set(...hp);hero.rotation.y=hy;hero.pose(hpose||Ps(pose));hero.scale.setScalar(1);thing.visible=!(late&&ends=='e_gari');thing.position.set(hp[0]+(a=='tunnel'?-1.05:.65),hp[1],hp[2]+(late?.35:.2));thing.rotation.y=.25*S(t*1.3);if(a=='mid'||s.mid)thing.scale.setScalar(1.55+.1*S(t*4));else thing.scale.setScalar(1.25);
  if(ends=='e_wardi'&&late&&a!='cta'&&u<.45)hat.forEach(hide);
  vis(lantern,lampOn);lantern.position.set(...lp);const fl=(.9+.1*S(t*13)+.05*S(t*29))*(lampOn?1:0);lamp.position.set(lp[0],lp[1]+.5,.25);lamp.intensity=fl*lerp(5,11,N);FU.lampP.value.set(lp[0],lp[1]+.45,-.35,fl*lerp(1.1,1.7,N));
  if(late&&a!='cta'&&u>.5)lantern.visible=true;
  /* camera */
  const cm=a=>[...(CAMS[a]||CAMS.settle)];let C=cm(a);if(['t_dog','t_metal','f_dog','f_metal','t_sound'].includes(a)&&low){C[1]-=1;C[2]+=5}if(low&&['t_fire','t_digger','t_drone'].includes(a))C[1]-=1.2;
  if(a=='tunnel')C[0]=lerp(1.5,7.2,p.tun);if(a=='f_pit')C[1]=lerp(.2,-2.6,seg(u,.1,.6)),C[2]=lerp(16,14,seg(u,.1,.6));if(a=='hook')C=[lerp(-1.6,.6,seg(u,.1,.7)),1.9,lerp(20,26,seg(u,.3,.9))];
  if(late&&a!='cta'){C[1]=lerp(-2.4,.35,seg(u,.05,.45));C[2]=lerp(14,19,seg(u,.05,.45))}
  if(s.mid)C=[.3,low?-3.05:.6,9.2];
  s.C=C;const pr=i?(E.scenes[i-1].C||cm(E.scenes[i-1].a)):C;let k=i&&!s.cut?ease(l/.65):1;if(i&&i==ei)k=ease(l/.9);C=C.map((v,j)=>lerp(pr[j],v,k));const zo=1-.055*u;
  // captions sit at 77% height, so lift the subject a little
  cam.position.set(C[0]+.35*S(t*.5),C[1]+C[2]*.05,C[2]*zo);cam.lookAt(C[0],C[1]-C[2]*.012,0);
  if(a=='t_digger'&&u>.42&&u<.6)cam.position.x+=.07*S(t*60);
  sun.position.set(C[0]-11,20,17);sun.target.position.set(C[0],0,-2);const R=C[2]*.62+3,q=sun.shadow.camera;q.left=-R;q.right=R;q.top=R;q.bottom=-R;q.near=1;q.far=60;q.updateProjectionMatrix();
  r.render(sc,cam)}
 return{canvas:cvs,frame};
}
