import * as THREE from 'three';
/* ============================================================
   PENGUIN EXPRESS: every model, texture and sound is generated in code.
   1. Theme  2. Geometry helpers  3. Terrain  4. Materials
   5. Models  6. World  7. Post-processing and VFX  8. Audio  9. Gameplay
   ============================================================ */

/* ---------- 1. THEME: add an object here to add a world ---------- */
const HATS=['#ea4b3c','#ffc02e','#2f8fe8','#a45be0'];
const THEMES=[
 {id:'paper',name:'Papercut',sub:'Soft layers of blue paper, like a handmade model',paper:true,
  sun:'#fff0d6',sunI:3.0,dir:[-.55,1,.42],sky:'#bcdcff',gnd:'#d8c6ac',hemi:1.25,rim:'#ffffff',rimI:.12,
  snow:'#fdfaf4',shade:'#c9d8ef',ice:['#b9e0f2','#7cc0ea','#4a9be0','#2f7bcb'],bed:'#e9dfcd',deep:'#2467b8',web:.5,
  pine:['#2e9c7d','#5cbf6a','#1f7f86'],rock:'#c79f6d',rock2:'#a9a6c4',wood:'#c98f55',sled:'#e2513f',driver:'#f2a93b',
  bloom:.18,vig:.28,sat:1.12,flake:'#ffffff',flakes:.6},
 {id:'morning',name:'Morning',sub:'Turquoise ice in clear early sun',
  sun:'#fff0cf',sunI:3.3,dir:[-.6,1,.35],sky:'#a9d8ff',gnd:'#8fb6d8',hemi:1.1,rim:'#dff3ff',rimI:.45,
  snow:'#f7fbff',shade:'#a9cdf0',ice:['#a6efe6','#45c6cf','#1690b4','#0a5686'],bed:'#e6dab4',deep:'#07507c',web:.5,
  pine:['#1f7a5c','#2a8a5a','#17695f'],rock:'#7d8ea6',rock2:'#697b95',wood:'#a8652f',sled:'#e0412f',driver:'#ffb02e',
  bloom:.32,vig:.34,sat:1.12,flake:'#ffffff',flakes:.8},
 {id:'dusk',name:'Sunset',sub:'Low peach light and long shadows',
  sun:'#ffc48c',sunI:3.7,dir:[-1,.66,.28],sky:'#a9b0ff',gnd:'#d99aa8',hemi:1.15,rim:'#ffc9a0',rimI:.6,
  snow:'#fff1ea',shade:'#a9a2ea',ice:['#ffd2bd','#a9a5e6','#5f7fd0','#34408f'],bed:'#eec3a4',deep:'#2f357f',web:.5,
  pine:['#3b6b6e','#4f7a66','#355a72'],rock:'#8b7396',rock2:'#75638c',wood:'#a35a34',sled:'#d8393c',driver:'#ffc24a',
  bloom:.5,vig:.4,sat:1.12,flake:'#fff0e0',flakes:.7,lamps:.8},
 {id:'aurora',name:'Aurora',sub:'A glowing night of lanterns and moths',night:1,
  sun:'#9fc4ff',sunI:1.25,dir:[.5,1,.35],sky:'#4a63d6',gnd:'#2a2766',hemi:.85,rim:'#7ff5d8',rimI:.9,
  snow:'#b9cdf7',shade:'#4b5fc0',ice:['#4fd9d2','#2a7fc0','#23409a','#120f4a'],bed:'#4a5aa6',deep:'#0b0c3a',web:.5,
  pine:['#1b5a66','#21566f','#1a4a63'],rock:'#4a558f',rock2:'#3f4a80',wood:'#8a5236',sled:'#d93a4a',driver:'#ffb63a',
  bloom:1.0,vig:.46,sat:1.15,flake:'#cfe8ff',flakes:.7,lamps:2.2,aurora:1}];

/* ---------- 2. HELPERS ---------- */
const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const TAU=Math.PI*2,angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.random()*a.length|0];
const h2=(x,y,s=0)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,974634777)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
function vn(x,y,p=0,s=0){const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10),w=(a,b)=>p?h2((a%p+p)%p,(b%p+p)%p,s):h2(a,b,s);
 return lerp(lerp(w(X,Y),w(X+1,Y),u),lerp(w(X,Y+1),w(X+1,Y+1),u),v)}
function fbm(x,y,o=4,p=0,s=0){let a=.5,r=0,t=0;for(let i=0;i<o;i++){r+=a*vn(x,y,p,s+i);t+=a;a*=.5;x*=2;y*=2;if(p)p*=2}return r/t}
let T=THEMES[0];           // current theme
const seg=n=>Math.max(12,Math.round(n*1.5));
/* primitives: rounded, smooth normals */
const sph=(r,n=20)=>new THREE.SphereGeometry(r,Math.max(14,Math.round(n*1.4)),Math.max(10,n));
const cyl=(a,b,h,n=16,open=false)=>new THREE.CylinderGeometry(a,b,h,seg(n),1,open);
const cone=(r,h,n=16)=>new THREE.ConeGeometry(r,h,seg(n),1);
const tor=(r,t,n=24)=>new THREE.TorusGeometry(r,t,14,Math.round(n*1.5));
function box(w,h,d,r=.06){const g=new THREE.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position,n=g.attributes.normal;r=Math.min(r,w/2,h/2,d/2);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=(v,s)=>{const k=v/(s/2);const a=[-1,-.92,-.6,.6,.92,1][Math.round((k+1)*2.5)];const l=s/2-r;return[a*s/2,l]};
  const[a,A]=f(x,w),[b,B]=f(y,h),[c,D]=f(z,d);const cx=clamp(a,-A,A),cy=clamp(b,-B,B),cz=clamp(c,-D,D);let dx=a-cx,dy=b-cy,dz=c-cz;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;p.setXYZ(i,cx+dx*r,cy+dy*r,cz+dz*r);n.setXYZ(i,dx,dy,dz)}
 return g}
const tube=(pts,r,n=24)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),Math.round(n*1.4),r,12);
/* part: bake vertex colour and transform; merge: join into one mesh */
function part(g,c,p=[0,0,0],r=[0,0,0],s=1,c2){g=g.index?g.toNonIndexed():g.clone();s=typeof s==='number'?[s,s,s]:s;
 g.computeBoundingBox();const b=g.boundingBox,a=C(c),e=c2?C(c2):a,n=g.attributes.position.count,k=new Float32Array(n*3),q=new THREE.Color();
 for(let i=0;i<n;i++){const t=(g.attributes.position.getY(i)-b.min.y)/(b.max.y-b.min.y||1);q.copy(e).lerp(a,c2?t:1);k.set([q.r,q.g,q.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(k,3));
 g.applyMatrix4(new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s)));return g}
function merge(l){let n=0;for(const g of l)n+=g.attributes.position.count;const o=new THREE.BufferGeometry();
 for(const k of['position','normal','color']){const a=new Float32Array(n*3);let i=0;for(const g of l){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(a,3))}
 o.computeBoundingSphere();return o}
function xf(g,p=[0,0,0],r=[0,0,0],s=1){g=g.clone();s=typeof s==='number'?[s,s,s]:s;return g.applyMatrix4(new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s)))}
/* ---------- 3. TERRAIN: field f>0 is snow, f<0 is frozen lake ---------- */
const SIZE=150,TS=112,WR=46,FN=512;
const HOMES=[{x:-25,z:-17},{x:27,z:-13},{x:21,z:24},{x:-22,z:22}];
const field=new Float32Array(FN*FN);
function rawField(x,z){let f=(fbm(x*.042+31.7,z*.042+12.3,4,0,3)-.53)*2.4;const r=Math.hypot(x,z);
 for(const h of HOMES){const d=Math.hypot(x-h.x,z-h.z);f=Math.max(f,lerp(f,.42,sstep(9.5,4.5,d)))}
 {const d=Math.hypot(x,z+1);f=lerp(f,.4,sstep(7.5,3.4,d))}{const d=Math.hypot(x-1,z-10);f=lerp(f,-.34,sstep(8.5,3,d))}
 return f+sstep(39,52,r)*1.1}
for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)field[j*FN+i]=rawField(((i+.5)/FN-.5)*SIZE,((j+.5)/FN-.5)*SIZE);
function fAt(x,z){const u=clamp((x/SIZE+.5)*FN-.5,0,FN-1.01),v=clamp((z/SIZE+.5)*FN-.5,0,FN-1.01),i=u|0,j=v|0,a=u-i,b=v-j,k=j*FN+i;return(field[k]*(1-a)+field[k+1]*a)*(1-b)+(field[k+FN]*(1-a)+field[k+FN+1]*a)*b}
const hOf=(f,r)=>(f>0?1.5*(1-Math.exp(-f*1.9)):-2.5*(1-Math.exp(f*5.5)))+sstep(46,66,r)*4.5;
const terr=(x,z)=>hOf(fAt(x,z),Math.hypot(x,z)),surf=(x,z)=>Math.max(0,terr(x,z));
const RAMPS=[{x:-9,z:9,a:-.9},{x:12,z:-14,a:2.3},{x:33,z:6,a:.2},{x:-34,z:2,a:3},{x:-3,z:31,a:1.7}].map(r=>({...r,L:3.2,W:2.6,H:1.15}));
function rampAt(x,z){for(const r of RAMPS){const dx=x-r.x,dz=z-r.z,s=Math.sin(r.a),c=Math.cos(r.a),l=dx*s+dz*c,w=dx*c-dz*s;if(Math.abs(w)<r.W/2&&Math.abs(l)<r.L/2)return(l/r.L+.5)*r.H}return 0}

function makeNews(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#efe8d8';g.fillRect(0,0,512,512);g.fillStyle='#4a4742';
 for(let col=0;col<3;col++){let y=12;const x=14+col*168;while(y<500){const k=h2(col,y,4);if(k>.93){g.globalAlpha=.9;g.fillRect(x,y,150,13);g.fillRect(x,y+18,95,13);y+=44}else if(k<.05){g.globalAlpha=.32;g.fillRect(x,y,150,56);y+=66}else{g.globalAlpha=.55;let u=x;while(u<x+146){const w=6+h2(u|0,y,9)*20;g.fillRect(u,y,Math.min(w,x+150-u),4);u+=w+4}y+=9}}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const newsT=makeNews();
const fieldT=(()=>{const h=new Uint16Array(FN*FN);for(let i=0;i<h.length;i++)h[i]=THREE.DataUtils.toHalfFloat(field[i]);const t=new THREE.DataTexture(h,FN,FN,THREE.RedFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();

/* ---------- 4. MATERIALS ---------- */
const U={t:{value:0},noise:{value:null},news:{value:newsT},field:{value:fieldT},trail:{value:null},ao:{value:null},lit:{value:null},rim:{value:C('#fff')},snow:{value:C('#fff')},shade:{value:C('#fff')},
 i0:{value:C('#fff')},i1:{value:C('#fff')},i2:{value:C('#fff')},i3:{value:C('#fff')},bed:{value:C('#fff')},deep:{value:C('#fff')},web:{value:.4},aur:{value:0},lamp:{value:0},sledP:{value:V()},sunD:{value:V()},dusk:{value:0}};
const bind=s=>{for(const k in U)s.uniforms['u_'+k]=U[k]};
const HEAD=`uniform float u_t,u_web,u_aur,u_lamp;uniform vec4 u_rip[10];uniform sampler2D u_noise,u_news,u_field,u_trail,u_ao,u_lit;uniform vec3 u_rim,u_snow,u_shade,u_i0,u_i1,u_i2,u_i3,u_bed,u_deep,u_sledP,u_sunD;\n#define SZ ${SIZE.toFixed(1)}\n#define TZ ${TS.toFixed(1)}\n`;
/* toy material: rim light, snow cap, paper fibre, wind */
function toy(o={}){const paper=!!T.paper,m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough??(paper?.92:.62),metalness:0,side:o.side??THREE.FrontSide});
 m.onBeforeCompile=s=>{bind(s);
  s.vertexShader='uniform float u_t;varying vec3 vOP,vON,vWP;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvON=objectNormal;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   vOP=transformed;vec4 wq=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;
   #endif
   wq=modelMatrix*wq;vWP=wq.xyz;
   ${o.wind?`transformed.xz+=vec2(sin(u_t*1.3+wq.x*.4+wq.z*.3),cos(u_t*1.1+wq.z*.4))*${o.wind.toFixed(3)}*transformed.y*transformed.y;`:''}`);
  s.fragmentShader=HEAD+'varying vec3 vOP,vON,vWP;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 wn=inverseTransformDirection(normal,viewMatrix);
   ${paper?`{vec3 a=abs(vON);vec2 g=a.y>a.x&&a.y>a.z?vOP.xz:(a.x>a.z?vOP.zy:vOP.xy);
     float fb=texture2D(u_noise,g*.55).a,gr=texture2D(u_noise,g*2.3).b;
     ${o.news?'vec3 nw=texture2D(u_news,g*.62).rgb;diffuseColor.rgb=nw*mix(vec3(1.),diffuseColor.rgb*1.6,.35);':''}
     ${o.corr?'if(a.y<.62){float st=sin(vOP.y*34.);diffuseColor.rgb*=.86+.16*st;}':''}
     diffuseColor.rgb*=.95+.08*fb+.03*(gr-.5);}`:`{float fn=texture2D(u_noise,(vWP.xz+vWP.y)*.35).r;diffuseColor.rgb*=.92+.16*fn;}`}
   ${o.cap?`{float nn=texture2D(u_noise,vWP.xz*.22).r;float k=smoothstep(.42,.66,wn.y+(nn-.5)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,${o.berg?'vec3(1.)':'u_snow'},k);}`:''}`)
   .replace('#include <opaque_fragment>',`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=u_rim*fr*(diffuseColor.rgb*.75+.25)*(.55+.45*wn.y);
    ${o.berg?`outgoingLight+=diffuseColor.rgb*${T.night?'vec3(.42,.50,.56)':T.id==='dusk'?'vec3(.16,.19,.26)':'vec3(.08)'};`:''}float ld=length(vWP.xz-u_sledP.xz);outgoingLight+=diffuseColor.rgb*vec3(1.,.62,.28)*u_lamp*.13*exp(-ld*ld*.06);
    outgoingLight+=diffuseColor.rgb*texture2D(u_lit,vWP.xz/SZ+.5).rgb*.28;}
    ${o.moss?`{float mm=texture2D(u_noise,vOP.xz*.35+vOP.y*.22).r,mf=texture2D(u_noise,vOP.xz*1.6+vOP.y).r;float k=smoothstep(.5,.62,mm*.6+mf*.42)*smoothstep(-.1,.6,wn.y+.4);outgoingLight+=mix(vec3(.05,.55,.75),vec3(.35,.25,1.),smoothstep(.4,.6,texture2D(u_noise,vWP.xz*.03).r))*k*${o.moss.toFixed(2)};outgoingLight+=vec3(.6,1.,1.)*step(.985,texture2D(u_noise,vOP.xz*.11+vOP.y*.13).b)*k*1.4;}`:''}
    if(vWP.y<-.12){float dd=saturate(-vWP.y*.5);outgoingLight=mix(outgoingLight,u_i2*(${T.night?'.35':'.62'}),.25+.5*dd);}
    #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>['toy',paper,o.berg,o.moss,T.night,o.wind,o.cap,o.news,o.corr].join();return m}
const glow=(c,i=1.6)=>{const m=new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(i)});return m};

const PAPERF=`
 float bandOf(vec2 p){float n=texture2D(u_noise,p*.012).r;return floor((texture2D(u_field,p/SZ+.5).r+(n-.5)*.05)*4.2);}
 vec3 bandCol(float b){ if(b<-3.)return u_i3; if(b<-2.)return mix(u_i3,u_i2,.75); if(b<-1.)return u_i1; if(b<0.)return u_i0;
   if(b<1.)return mix(u_snow,u_bed,.8); if(b<2.)return u_snow; if(b<3.)return mix(u_snow,u_shade,.5); return mix(u_snow,u_shade,mod(b,2.)*.55);}
`;
function terrainMat(){const paper=!!T.paper,m=new THREE.MeshStandardMaterial({roughness:.95});
 m.onBeforeCompile=s=>{bind(s);s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=HEAD+'varying vec3 vWP;vec3 gEm;\n'+(paper?PAPERF:'')+s.fragmentShader.replace('#include <normal_fragment_maps>',`
  vec2 p=vWP.xz;vec3 wn=inverseTransformDirection(normal,viewMatrix);vec4 tr=texture2D(u_trail,p/TZ+.5);float n1=texture2D(u_noise,p*.021).r,n2=texture2D(u_noise,p*.13+.3).r,gr=texture2D(u_noise,p*1.7).b;gEm=vec3(0.);
  float land=smoothstep(-.03,.05,vWP.y),dp=clamp(-vWP.y/2.4,0.,1.);
  ${paper?`
  float b=bandOf(p);vec3 col=bandCol(b);vec2 so=-normalize(u_sunD.xz);
  float sh=0.;for(int i=1;i<=5;i++){sh+=step(b+.5,bandOf(p-so*.085*float(i)))*(1.-float(i)*.13);}
  float rimL=step(bandOf(p+so*.07),b-.5);
  float fb=texture2D(u_noise,p*.33).a,fb2=texture2D(u_noise,p.yx*.12).a;
  col*=.93+.08*fb+.06*fb2;
  col=mix(col,col*vec3(.55,.63,.82),clamp(sh*.24,0.,.62));col=mix(col,vec3(1.),rimL*.75);
  vec2 cr=vec2(dot(p,vec2(.98,.2)),dot(p,vec2(-.31,.95)))/11.;vec2 cf=(abs(fract(cr)-.5))*11.;float cl=min(cf.x,cf.y);
  
  vec2 qq=floor(cr+.5);
  col=mix(col,vec3(.33,.47,.72),tr.r*.75*land);col=mix(col,vec3(1.),tr.g*(1.-tr.r)*.5);
  `:`
  float e=TZ/2048.*1.2;vec2 tv=p/TZ+.5;float ex=e/TZ;
  #define HH(o) dot(texture2D(u_trail,tv+o).rg,vec2(-1.,.55))
  vec2 gd=vec2(HH(vec2(ex,0.))-HH(vec2(-ex,0.)),HH(vec2(0.,ex))-HH(vec2(0.,-ex)));
  float ne=.35;vec2 gn=vec2(texture2D(u_noise,(p+vec2(ne,0.))*vec2(.10,.22)).r-texture2D(u_noise,(p-vec2(ne,0.))*vec2(.10,.22)).r,texture2D(u_noise,(p+vec2(0.,ne))*vec2(.10,.22)).r-texture2D(u_noise,(p-vec2(0.,ne))*vec2(.10,.22)).r);
  wn=normalize(wn-vec3(gd.x,0.,gd.y)*.75*land-vec3(gn.x,0.,gn.y)*.8*land);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
  vec3 sn=mix(u_snow,mix(u_snow,u_shade,.55),smoothstep(.35,.75,n1)*.42);sn=mix(sn,u_shade,tr.r*.62);sn=mix(sn,u_shade,smoothstep(.22,.0,vWP.y)*.35);
  vec3 bd=mix(u_bed,u_bed*.72,smoothstep(.4,.7,n2));vec3 wc=mix(bd,mix(u_i0,u_i1,.5),.35);wc=mix(wc,u_i2,smoothstep(.12,.62,dp));wc=mix(wc,u_deep,smoothstep(.6,1.,dp)*.85);
  float c1=texture2D(u_noise,p*.085+u_t*vec2(.012,.007)+n2*.03).g,c2=texture2D(u_noise,p*.079-u_t*vec2(.009,.011)+.37).g;
  float ca=pow(1.-min(1.,min(c1,c2)*1.9),3.);gEm+=wc*ca*.8*(1.-dp*.8)*(1.-land);
  vec3 col=mix(wc,sn,land);
  float gl=texture2D(u_noise,p*.62).b*texture2D(u_noise,p*.41+cameraPosition.xz*.012).b;gEm+=u_snow*smoothstep(.9,.985,gl)*land*1.6;
  float cl=texture2D(u_noise,p*.0075+u_t*.0025).r;col*=mix(.8,1.06,smoothstep(.36,.56,cl));
  `}
  float ao=texture2D(u_ao,p/SZ+.5).r;col*=mix(${paper?'vec3(.5,.56,.72)':'u_shade*.62'},vec3(1.),ao);
  vec3 lt=texture2D(u_lit,p/SZ+.5).rgb;float ld=length(p-u_sledP.xz);lt+=vec3(1.,.6,.25)*u_lamp*.16*exp(-ld*ld*.05);gEm+=col*lt*.72;
  diffuseColor.rgb=col;`).replace('#include <opaque_fragment>','outgoingLight+=gEm;\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'terr'+paper;return m}
function iceMat(){const paper=!!T.paper,m=new THREE.MeshStandardMaterial({roughness:paper?.7:.16,transparent:true,depthWrite:false});
 m.onBeforeCompile=s=>{bind(s);s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=HEAD+'varying vec3 vWP;vec3 gEm;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
  vec2 p=vWP.xz;float f=texture2D(u_field,p/SZ+.5).r;if(f>.03)discard;float d=-f;vec3 vd=normalize(cameraPosition-vWP);vec2 px=-vd.xz/max(vd.y,.3);
  float n1=texture2D(u_noise,p*.017+.13).r,n2=texture2D(u_noise,p*.09).r;vec4 tr=texture2D(u_trail,p/TZ+.5);gEm=vec3(0.);
  vec2 rg=vec2(0.);float rl=0.;for(int i=0;i<10;i++){vec4 r=u_rip[i];if(r.z<2.4){vec2 e=p-r.xy;float q=length(e),w=q-r.z*2.5,am=r.w*exp(-r.z*1.9)*smoothstep(2.2,1.3,r.z)*smoothstep(.30,.62,texture2D(u_noise,p*.043+r.xy*.13).r+.12);float a1=exp(-w*w*95.),a2=exp(-(w+.5)*(w+.5)*80.)*.55,a3=exp(-(w+.95)*(w+.95)*70.)*.3;rl+=(a1+a2+a3)*am;rg+=e/(q+.01)*(a1-a2)*am;}}
  p+=rg*.35;
  float k1=texture2D(u_noise,p*.019+n2*.010).g,k2=texture2D(u_noise,(p+px*.55)*.041+.31).g;
  float vw=smoothstep(.3,.7,texture2D(u_noise,p*.024+.4).r);
  float L1=(1.-smoothstep(.010,.030+.035*vw,k1))*(.35+.65*vw),L2=1.-smoothstep(.01,.07,k2);
  /* slow drifting light web: two voronoi layers crossing */
  float cA=texture2D(u_noise,p*.021+u_t*vec2(.0045,.003)+(n2-.5)*.05).g,cB=texture2D(u_noise,p*.019-u_t*vec2(.0035,.004)+.47+(n1-.5)*.08).g;
  float cv=smoothstep(.28,.68,texture2D(u_noise,p*.013+u_t*.003).r);float ca=pow(1.-min(1.,min(cA,cB)*1.9),4.)*(.35+cv)+pow(1.-min(1.,(cA+cB)*.95),6.)*1.6;
  ${paper?`
  float ml=min(cA,cB);float wb=(1.-smoothstep(.004+.016*cv,.022+.034*cv,ml))*(.55+.45*cv)+(1.-smoothstep(.0,.35,ml))*.10;
  vec3 col=vec3(1.);float a=wb*u_web*.32;a=max(a,(1.-smoothstep(.0,.012,d))*.8);a=max(a,tr.r*.85);a=max(a,smoothstep(.10,.16,rl)*.85);gEm+=ca*.10;
  `:`
  vec2 wd=mat2(.89,.45,-.45,.89)*p;float dust=smoothstep(.50,.70,texture2D(u_noise,wd*vec2(.018,.085)+.6).r*.62+texture2D(u_noise,wd*vec2(.05,.30)).r*.38)*(1.-tr.r*.8)*.3;float fr=1.-smoothstep(.0,.07,d+(n2-.5)*.06);
  vec3 col=mix(u_i0,u_i1,smoothstep(.0,.3,d));float a=mix(.14,.34,smoothstep(.05,.4,d));
  float ln=L1*.16+L2*.10;col=mix(col,u_snow,clamp(ln,0.,1.));a=max(a,clamp(ln,0.,.92));
  col=mix(col,u_snow,dust*.85);a=max(a,dust*.62);col=mix(col,u_snow,fr*.9);a=max(a,fr*.85);
  col=mix(col,u_snow,tr.r*.9);a=max(a,tr.r*.8);a=max(a,min(.85,rl*1.5));col=mix(col,vec3(1.),min(.8,rl*1.4));gEm+=mix(u_i0,vec3(1.),.5)*(rl*${T.night?'1.6':'.55'}+ca*u_web*${T.night?'.55':'.42'}*(1.-dust*.7));a=max(a,ca*u_web*.35);
  vec3 up=normalize((viewMatrix*vec4(normalize(vec3((n2-.5)*.10,1.,(n1-.5)*.10)),0.)).xyz);normal=up;
  roughnessFactor=mix(.14,.85,max(dust,max(fr,tr.r)));
  float fz=pow(1.-vd.y,2.);gEm+=u_rim*fz*.35*(1.-dust);
  if(u_aur>0.){vec2 q=p*vec2(.022,.010)+px*.02;float w=texture2D(u_noise,q*.7+u_t*.004).r;float v=texture2D(u_noise,vec2(q.x*1.3+w*.55+u_t*.006,q.y*.32)).r;
   float r1=smoothstep(.47,.60,v)*smoothstep(.76,.60,v),ray=.55+.45*texture2D(u_noise,vec2(p.x*.09+w,.2)).r;
   vec3 au=mix(vec3(.08,.95,.62),vec3(.62,.22,1.),smoothstep(.35,.65,texture2D(u_noise,q*.9+.5).r));gEm+=au*r1*ray*.95*u_aur*(1.-dust*.6);a=max(a,r1*.45);
   gEm+=mix(vec3(.2,.9,1.),vec3(.8,.4,1.),n1)*(L1*.12+tr.r*.8)*u_aur;}
  `}
  float ao=texture2D(u_ao,p/SZ+.5).r;col*=mix(.62,1.,ao);a=max(a,(1.-ao)*.35);
  vec3 lt=texture2D(u_lit,p/SZ+.5).rgb;float ld=length(p-u_sledP.xz);lt+=vec3(1.,.6,.25)*u_lamp*.14*exp(-ld*ld*.05);gEm+=col*lt*.55;
  diffuseColor=vec4(col,a);`).replace('#include <opaque_fragment>','outgoingLight+=gEm;\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'ice'+T.id;return m}
