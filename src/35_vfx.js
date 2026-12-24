
/* ---------- 7b. VFX ---------- */
/* 2048px noise baked on the GPU: R clouds, G voronoi web, B grain, A paper fibre */
{const S=matchMedia('(pointer:coarse)').matches?1024:2048,rt=new THREE.WebGLRenderTarget(S,S,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:8});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 v;
  float h(vec2 p,float s){vec3 q=fract(vec3(p.xyx)*.1031+s*.0137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 p,float w,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,w),b=mod(i+1.,w);return mix(mix(h(a,s),h(vec2(b.x,a.y),s),f.x),mix(h(vec2(a.x,b.y),s),h(b,s),f.x),f.y);}
  float fb(vec2 p,float w,float s){float a=.5,r=0.,t=0.;for(int i=0;i<5;i++){r+=a*n(p,w,s+float(i));t+=a;a*=.5;p*=2.;w*=2.;}return r/t;}
  float vor(vec2 p,float K){vec2 g=floor(p),f=p-g,mr,mg;float md=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(i,j),c=mod(g+o,K);vec2 r=o+vec2(h(c,51.),h(c,87.))*.86+.07-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=o;}}
   md=9.;for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec2 o=mg+vec2(i,j),c=mod(g+o,K);vec2 r=o+vec2(h(c,51.),h(c,87.))*.86+.07-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return md;}
  void main(){vec2 w=(vec2(fb(v*8.,8.,5.),fb(v*8.,8.,19.))-.5)*.9;gl_FragColor=vec4(fb(v*6.,6.,1.),clamp(vor(v*9.+w,9.)*2.2,0.,1.),h(floor(v*${S}.),7.),clamp(.5+(n(v*vec2(128.,24.),0.+128.,8.)-.5)*.6+(n(v*vec2(24.,150.),150.,4.)-.5)*.6,0.,1.));}`}));
 q.frustumCulled=false;const s=new THREE.Scene();s.add(q);ren.setRenderTarget(rt);ren.render(s,new THREE.Camera());ren.setRenderTarget(null);U.noise.value=rt.texture;q.material.dispose()}

/* Ripples on the ice: 10 sources, evaluated in the ice shader */
const RIP=[...Array(10)].map(()=>new THREE.Vector4(0,0,9,0));let ripk=0;U.rip={value:RIP};
function ripple(x,z,k=1){const r=RIP[ripk=(ripk+1)%10];r.set(x,z,0,k)}

/* Tapered light ribbons: sled wake, wind swirls, fireworks, all in one draw call */
const ribbons=(()=>{const MAX=3600,g=new THREE.BufferGeometry(),P=new Float32Array(MAX*3),Q=new Float32Array(MAX*4),W=new Float32Array(MAX*3),I=new Uint16Array(MAX*3);const A=(n,a,k)=>{const b=new THREE.BufferAttribute(a,k);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b},ap=A('position',P,3),aq=A('col',Q,4),aw=A('uvw',W,3);const ai=new THREE.BufferAttribute(I,1);ai.setUsage(THREE.DynamicDrawUsage);g.setIndex(ai);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{paper:{value:0}},vertexShader:'attribute vec4 col;attribute vec3 uvw;varying vec4 c;varying vec3 u;void main(){c=col;u=uvw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec4 c;varying vec3 u;uniform float paper;void main(){float x=abs(u.x),a;vec3 k=c.rgb;if(paper>.5){a=step(x,.62)*step(.22,fract(u.y*.9));k*=.92+.08*step(0.,u.x);a*=min(1.,c.a*1.6);gl_FragColor=vec4(k*a,a);}else{float e=smoothstep(1.,.0,x);a=e*e*c.a;float core=smoothstep(.42,.05,x);k=mix(k,vec3(1.)*max(1.,max(k.r,max(k.g,k.b))),core*.65);gl_FragColor=vec4(k*a,a*u.z);}}'});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;scene.add(o);const L=[];
 return{m,make(w,life,col,o={}){const r={p:[],w,life,col:C(col),a:o.a??1,solid:o.solid??.5,min:o.min??.12,d:0};L.push(r);return r},
  add(r,x,y,z,k=1){const l=r.p[r.p.length-1];if(l&&Math.hypot(l.x-x,l.y-y,l.z-z)<r.min){l.k=Math.max(l.k,k);return}if(l){const j=Math.hypot(l.x-x,l.z-z);if(j>3)r.p.push({...l,k:0},{x,y,z,k:0,l:r.life,d:r.d});r.d+=Math.min(j,3)}r.p.push({x,y,z,k,l:r.life,d:r.d});if(r.p.length>90)r.p.shift()},
  cut(r){const l=r.p[r.p.length-1];if(l)l.k=0},
  up(dt){let v=0,i=0;for(const r of L){while(r.p.length&&r.p[0].l<=0)r.p.shift();const n=r.p.length;for(let j=0;j<n;j++){const a=r.p[j];a.l-=dt;if(v+2>MAX)break;const b=r.p[Math.max(0,j-1)],c=r.p[Math.min(n-1,j+1)];let dx=c.x-b.x,dz=c.z-b.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const u=clamp(a.l/r.life),w=r.w*a.k*Math.pow(u,.7)*Math.min(1,(n-1-j)/3+.15),al=r.a*Math.pow(u,.8)*Math.min(1,a.k*1.5);
    for(const s of[-1,1]){P.set([a.x-dz*w*s,a.y,a.z+dx*w*s],v*3);Q.set([r.col.r,r.col.g,r.col.b,al],v*4);W.set([s,a.d,r.solid],v*3);v++}
    if(j){I.set([v-4,v-3,v-2,v-3,v-1,v-2],i);i+=6}}}
   g.setDrawRange(0,i);if(i)ap.needsUpdate=aq.needsUpdate=aw.needsUpdate=ai.needsUpdate=true}}})();
const RB={};function buildRibbons(){for(const k in RB)RB[k].p.length=0;const wc=T.night?C('#57e6ff').multiplyScalar(2.1):T.paper?C('#ffffff'):T.id==='dusk'?C('#ffe2b8').multiplyScalar(1.5):C('#f2ffff').multiplyScalar(1.25);
 const mk=(n,w,l,c,o)=>{if(!RB[n])RB[n]=ribbons.make(w,l,c,o);Object.assign(RB[n],{w,life:l,col:C(c)},o)};
 for(const s of[-1,1]){mk('run'+s,.17,1.15,wc,{a:.95,solid:.3});mk('wave'+s,.10,1.5,wc,{a:.6,solid:.25});mk('orb'+s,.10,.62,T.night?C('#8dffdf').multiplyScalar(1.8):C('#fff6d8').multiplyScalar(1.3),{a:.85,min:.16,solid:.4})}
 for(let i=0;i<5;i++)mk('wind'+i,.075,1.05,T.night?C('#8fe9ff').multiplyScalar(1.1):C('#ffffff').multiplyScalar(1.05),{a:.62,min:.2,solid:.45});for(let i=0;i<8;i++)mk('fw'+i,.085,.5,'#fff',{a:1,min:.12,solid:.1});ribbons.m.uniforms.paper.value=0}

/* Glow particles: soft halo, four-point star, heart, ring */
const glows=(()=>{const N=640,L=[],g=new THREE.BufferGeometry(),p=new Float32Array(N*3),c=new Float32Array(N*4),s=new Float32Array(N*3);for(let i=0;i<N;i++)L.push({l:0});const A=(n,a,k)=>{const b=new THREE.BufferAttribute(a,k);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b},ap=A('position',p,3),ac=A('col',c,4),as=A('sz',s,3);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{h:parts.m.uniforms.h},vertexShader:'attribute vec4 col;attribute vec3 sz;varying vec4 v;varying vec2 k;uniform float h;void main(){v=col;k=sz.yz;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(sz.x*h/-q.z,220.);}',
  fragmentShader:`varying vec4 v;varying vec2 k;void main(){vec2 q=(gl_PointCoord-.5)*2.;q.y=-q.y;float r=length(q);if(r>1.)discard;float a,o=0.;vec3 c=v.rgb;
   if(k.y<.5){a=pow(1.-r,2.4)+.9*smoothstep(.22,.05,r);}
   else if(k.y<1.5){float s=sin(k.x),e=cos(k.x);q=mat2(e,-s,s,e)*q;vec2 z=abs(q);float f=max(0.,1.-r);a=(.035/(z.x*z.y*9.+.035))*f*f*f*1.3+pow(f,5.)*.9;a=min(a,2.);}
   else if(k.y<2.5){q*=1.25;q.y+=.12;q.x=abs(q.x);float d=length(q-vec2(.36,.22))-.42;vec2 t=q-vec2(0.,-.72);float w=max(dot(t,normalize(vec2(1.,-.98))),q.y-.32);w=min(d,w);a=smoothstep(.03,-.03,w);o=a;c=mix(c,vec3(1.),smoothstep(.25,.05,length(q-vec2(.34,.36)))*.7);}
   else{a=smoothstep(.12,.0,abs(r-.8))*.9;}
   if(k.y<1.5)c=mix(c,vec3(max(c.r,max(c.g,c.b))),smoothstep(.35,.0,r)*.75);gl_FragColor=vec4(c*a*v.a,o*v.a);}`});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=7;scene.add(o);let k=0;
 return{add(x,y,z,vx,vy,vz,sz,life,col,o={}){const q=L[k=(k+1)%N];Object.assign(q,{x,y,z,vx,vy,vz,s:sz,l:life,L:life,c:col,t:o.t??1,g:o.g??0,d:o.d??1.4,r:Math.random()*.6-.3,w:o.w??0,ph:Math.random()*9,tw:o.tw??.35,grow:o.grow??0,a:o.a??1})},
  up(dt){for(let i=0;i<N;i++){const q=L[i];if(q.l<=0){s[i*3]=0;c[i*4+3]=0;continue}q.l-=dt;const f=Math.exp(-q.d*dt);q.vx*=f;q.vy=q.vy*f-q.g*dt;q.vz*=f;q.x+=(q.vx+Math.sin(tNow*2.3+q.ph)*q.w)*dt;q.y+=q.vy*dt;q.z+=(q.vz+Math.cos(tNow*1.9+q.ph)*q.w)*dt;const u=clamp(q.l/q.L),e=Math.min(1,(1-u)*7)*Math.min(1,u*2.4);p.set([q.x,q.y,q.z],i*3);c.set([q.c.r,q.c.g,q.c.b,q.a*e*(1-q.tw*(.5+.5*Math.sin(tNow*13+q.ph)))],i*4);s[i*3]=q.s*(q.grow?1+(1-u)*q.grow:.55+.45*u);s[i*3+1]=q.r;s[i*3+2]=q.t}ap.needsUpdate=ac.needsUpdate=as.needsUpdate=true}}})();
const HDR=(c,k)=>C(c).multiplyScalar(k*(T.paper?.75:T.night?1.35:1));
function sparkle(v,c,n=14,sp=2.6,o={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=sp*(.35+Math.random()*.8);glows.add(v.x,v.y+.3,v.z,Math.sin(a)*s,1.2+Math.random()*sp,Math.cos(a)*s,.32+Math.random()*.5,.6+Math.random()*.8,HDR(i%3?c:'#ffffff',1.5),{g:1.6,w:.6,...o})}}
function hearts(v,c,n=5){for(let i=0;i<n;i++)glows.add(v.x+R(-.8,.8),v.y+R(0,.8),v.z+R(-.4,.4),R(-.5,.5),1.5+Math.random()*1.3,0,.42+Math.random()*.3,1.5+Math.random()*.6,C(i%2?c:'#ff7f93'),{t:2,w:.9,tw:0,d:.6})}
let fwk=0;const bursts=[];
function firework(x,y,z,c){for(let j=0;j<4;j++){const r=RB['fw'+(fwk=(fwk+1)%8)];r.p.length=0;r.col=HDR(c,2);const a=j/4*TAU+Math.random();bursts.push({r,x,y,z,vx:Math.sin(a)*6,vz:Math.cos(a)*6,vy:4.5+Math.random()*2,l:.62,c})}glows.add(x,y,z,0,0,0,5,.35,HDR(c,.9),{t:0,tw:0})}

/* Igloos: light beam and chimney smoke */
const beamMat=c=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:C(c)},k:{value:0},t:U.t},vertexShader:'varying vec2 u;varying float f;void main(){u=uv;vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying float f;uniform vec3 c;uniform float k,t;void main(){float s=.55+.45*sin(u.x*62.8+t*1.4)*sin(u.x*25.1-t*.9);float a=pow(clamp(1.-u.y,0.,1.),1.8)*s*(.25+.75*pow(clamp(f,0.,1.),1.2))*.8;a+=smoothstep(.06,.0,u.y)*.6;gl_FragColor=vec4(c*a*k,1.);}'});

/* Ice flower: crystal petals, glowing core (currently unused) */
function flowerGeo(a,b){const l=[];for(let k=0;k<3;k++){const n=k<2?8:6,L=[.62,.47,.3][k],t=[.28,.62,1.02][k];for(let i=0;i<n;i++){const an=(i+k*.5)/n*TAU,g=new THREE.BufferGeometry(),w=L*.24;
   const P=[[0,0,0],[-w,L*.05,L*.5],[0,-L*.03,L*.55],[0,L*.12,L],[w,L*.05,L*.5]],F=[[0,2,1],[1,2,3],[0,4,2],[2,4,3]],v=[],c=[],A=C(a),B=C(b),W=C('#fff'),K=[W.clone().lerp(A,.35),A,A.clone().lerp(W,.25),B,A];F.forEach(f=>f.forEach(j=>{v.push(...P[j]);c.push(K[j].r,K[j].g,K[j].b)}));
   g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();g.rotateX(-t);g.rotateY(an);l.push(g)}}
 return merge(l)}
const flowerMat=()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:T.paper?.9:.35,flatShading:true});m.onBeforeCompile=s=>{s.uniforms.t=U.t;s.vertexShader='varying vec3 vp;varying float vph;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvp=position;vph=instanceMatrix[3].x*3.+instanceMatrix[3].z;');s.fragmentShader='varying vec3 vp;varying float vph;uniform float t;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*(${T.night?'.75':T.paper?'.12':'.3'})*(1.+.25*sin(t*1.6+vph));outgoingLight+=vec3(1.,.93,.75)*exp(-length(vp)*8.)*${T.night?'2.6':T.paper?'.35':'.9'};\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'flw'+T.id;return m};

/* Ground litter: scraps the sled blows into the air */
const litter=(()=>{let o,P=[],grid,act=new Set(),d=new THREE.Object3D();const cell=(x,z)=>(((x+60)/4)|0)*40+(((z+60)/4)|0);const wr=(i)=>{const q=P[i];d.position.set(q.x,q.y,q.z);d.rotation.set(q.rx,q.ry,q.rz);d.scale.setScalar(q.s);d.updateMatrix();o.setMatrixAt(i,d.matrix)};
 const reg=i=>{const c=cell(P[i].x,P[i].z);(grid[c]||(grid[c]=new Set())).add(i);P[i].c=c};
 return{build(ok){act.clear();grid=[];P=[];const cols=T.paper?['#ff8a70','#ffd166','#7ccbf0','#b79be8','#fffdf6','#8fd3a6','#efe3c8']:T.id==='morning'?['#f27c5e','#ffb84d','#e9f7ff','#cfeefc','#d95a4a','#fff']:T.id==='dusk'?['#ff8c6b','#ffd08a','#ff6f91','#ffe9dc','#c86bb0']:['#7ff3ff','#b79bff','#ff9be8','#8dffd0','#dff6ff'];
   const g=new THREE.PlaneGeometry(.36,.2,4,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.18,y=p.getY(i)/.1;if(!T.paper)p.setY(i,y*.1*Math.sqrt(Math.max(0,1-x*x))*(1.05-.25*x));p.setZ(i,.05*x*x+(T.paper?.045:.03)*Math.abs(y))}g.rotateX(-Math.PI/2);g.computeVertexNormals();
   const N=520;let n=0;while(n<N){const cx=R(-WR,WR),cz=R(-WR,WR),r=Math.hypot(cx,cz);if(r>WR+2)continue;const m=7+R(0,9)|0;for(let k=0;k<m&&n<N;k++){const a=R(0,TAU),q=R(0,2.8)*Math.sqrt(rnd()),x=cx+Math.sin(a)*q,z=cz+Math.cos(a)*q;if(!ok(x,z))continue;P.push({x,y:surf(x,z)+.06,z,rx:R(-.18,.18),ry:R(0,TAU),rz:R(-.18,.18),s:R(.6,1.25),vx:0,vy:0,vz:0,w:0});n++}if(m<4)n++}
   const mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.8});if(T.night){mat.emissive=C('#fff');mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*.75;')}}
   o=new THREE.InstancedMesh(g,mat,N);o.receiveShadow=true;o.castShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<N;i++){wr(i);o.setColorAt(i,C(cols[Math.random()*cols.length|0]));reg(i)}world.add(o)},
  blow(x,z,r,k,vx=0,vz=0){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const S=grid?.[cell(x+i*4,z+j*4)];if(S)for(const n of S){const q=P[n],dx=q.x-x,dz=q.z-z,e=Math.hypot(dx,dz);if(e>r||q.vy>2)continue;const f=(1-e/r)*k;q.vx+=dx/(e+.2)*f*.75+vx*f*.055+R(-.5,.5);q.vz+=dz/(e+.2)*f*.75+vz*f*.055+R(-.5,.5);q.vy=Math.max(q.vy,f*(.55+Math.random()*.75));q.w=R(-9,9);act.add(n)}}},
  up(dt){if(!act.size)return;for(const i of act){const q=P[i];q.vy-=6.5*dt;const f=Math.exp(-1.7*dt);q.vx*=f;q.vz*=f;q.vy*=Math.exp(-1.2*dt);q.x+=(q.vx+Math.sin(tNow*5+i)*.7)*dt;q.y+=q.vy*dt;q.z+=(q.vz+Math.cos(tNow*4+i)*.7)*dt;q.rx+=q.w*dt;q.ry+=q.w*.6*dt;q.rz+=q.w*.8*dt;const y=surf(q.x,q.z)+.06;if(q.y<=y&&q.vy<=0){q.y=y;q.rx=R(-.18,.18);q.rz=R(-.18,.18);q.vx=q.vy=q.vz=0;act.delete(i)}wr(i);const c=cell(q.x,q.z);if(c!==q.c){grid[q.c]?.delete(i);reg(i)}}o.instanceMatrix.needsUpdate=true}}})();

let flowers=[],beams=[],flies=[],winds=[];
function buildVfx(place){flowers=[];flies=[];winds=[];bursts.length=0;buildRibbons();RIP.forEach(r=>r.set(0,0,9,0));
 const FC=T.night?[['#c56bff','#7ff0ff'],['#ff6fd0','#b8f4ff']]:T.id==='dusk'?[['#ff8f9f','#fff0d0'],['#ffb56b','#fff']]:T.paper?[['#ff9fb5','#fff'],['#fff4dc','#ffc9d4']]:[['#8fd8ff','#ffffff'],['#ffb3cf','#fff']];
 /* no flowers on the ice: decoration must never look like an obstacle */ const l=[];l.forEach(o=>{o.y=Math.max(0,o.y)+.05;o.s=R(.85,1.45);o.k=0;flowers.push(o);blobs.push({x:o.x,z:o.z,r:.75*o.s});if(T.night||T.lamps)lights.push({x:o.x,z:o.z,r:2.7*o.s,col:T.night?'#a05cff':'#ff8a90',i:T.night?.9:.35})});
 /* igloo light beams */
 beams=homes.map((h,i)=>{const g=new THREE.CylinderGeometry(4.75,4.45,6.5,56,1,true);g.translate(0,3.2,0);const m=new THREE.Mesh(g,beamMat(HATS[i]));m.position.set(h.x,.1,h.z);m.renderOrder=6;world.add(m);return{m,k:0,f:0}});
 /* glowing moths */
 const n=T.night?12:5,bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.1,.32,0,-.2,.24,0,.06, 0,0,-.02,.24,0,.06,.15,0,.24, 0,0,-.1,.24,0,.06,0,0,.1],3));bg.computeVertexNormals();const cs=T.night?['#7ff3ff','#ff8df0','#b6a0ff']:T.paper?['#ff8a70','#ffd166','#b79be8']:['#ffffff','#ffe08a','#ffb0c8'];
 const bm=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),bo=new THREE.InstancedMesh(bg,bm,n*2),d=new THREE.Object3D();bo.frustumCulled=false;bo.renderOrder=3;for(let i=0;i<n;i++){const e=R(0,TAU),er=R(9,WR-8),f={x:Math.sin(e)*er,z:Math.cos(e)*er},q={x:f.x,z:f.z,hx:f.x,hz:f.z,a:R(0,TAU),ph:R(0,9),c:i%3};flies.push(q);for(const s of[0,1])bo.setColorAt(i*2+s,HDR(cs[i%3],T.night?2.6:T.paper?1.2:1.15))}world.add(bo);
 anim.push((t,dt)=>{flies.forEach((q,i)=>{const near=Math.hypot(sled.p.x-q.x,sled.p.z-q.z)<2.6;const tx=q.hx+Math.sin(t*.37+q.ph)*2.4,tz=q.hz+Math.cos(t*.31+q.ph*2)*2.4;q.a+=angd(q.a,Math.atan2(tx-q.x,tz-q.z)+(near?Math.PI:0))*(1-Math.exp(-dt*3));const v=near?5:1.2;q.x+=Math.sin(q.a)*v*dt;q.z+=Math.cos(q.a)*v*dt;const y=surf(q.x,q.z)+.75+Math.sin(t*2.2+q.ph)*.25,fl=Math.sin(t*15+q.ph)*.95+.25;for(const s of[0,1]){d.position.set(q.x,y,q.z);d.rotation.set(0,q.a,s?-fl:fl,'YXZ');d.scale.set(s?-1:1,1,1);d.updateMatrix();bo.setMatrixAt(i*2+s,d.matrix)}
   if(T.night&&Math.random()<dt*1.5&&Math.abs(q.x-camP.x)<14)glows.add(q.x,y,q.z,0,-.2,0,.22,.9,HDR(cs[q.c],.9),{t:0})});bo.instanceMatrix.needsUpdate=true});
 litter.build((x,z)=>fAt(x,z)>.05&&!HOMES.some(h=>Math.hypot(h.x-x,h.z-z)<3)&&!obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r*.8))}

let amb=0,windT=0,orbA=0;
function upVfx(dt,play){const s=sled,fx=Math.sin(s.a),fz=Math.cos(s.a),spd=clamp((s.sp-1.2)/5);
 for(const r of RIP)r.z+=dt;
 /* light trails behind the runners and side wake */
 for(const q of[-1,1]){const x=s.p.x+fz*q*.5-fx*1.25,z=s.p.z-fx*q*.5-fz*1.25,r=RB['run'+q],w=RB['wave'+q];if(!s.air&&s.sp>1.2){const dr=clamp(s.slip/3);ribbons.add(r,x,s.y+.07,z,spd*(.55+dr*.75+(s.boost>0?.6:0)));for(const p of w.p){p.x+=p.nx*dt*1.15*(p.l/w.life);p.z+=p.nz*dt*1.15*(p.l/w.life)}if(s.ice){const n=w.p.length;ribbons.add(w,s.p.x+fz*q*.62+fx*.9,.06,s.p.z-fx*q*.62+fz*.9,spd*.45);if(w.p.length){const l=w.p[w.p.length-1];if(l.nx===undefined){l.nx=fz*q;l.nz=-fx*q}}for(const p of w.p)if(p.nx===undefined)p.nx=p.nz=0}else ribbons.cut(w)}else{ribbons.cut(r);ribbons.cut(w);for(const p of w.p){p.nx??=0;p.nz??=0}}}
 if(!s.air&&s.ice&&s.sp>1&&(s.rt=(s.rt||0)-dt*s.sp)<0){s.rt=9;ripple(s.p.x+fx*.4,s.p.z+fz*.4,.2+spd*.12)}
 /* flying litter */
 if(s.sp>1&&s.y-surf(s.p.x,s.p.z)<.7){litter.blow(s.p.x-fx*.4,s.p.z-fz*.4,1.55,dt*(16+s.sp*7+s.slip*13)*(s.boost>0?1.6:1),s.v.x,s.v.z);litter.blow(s.d.x,s.d.z,1,dt*(8+s.sp*3),s.v.x,s.v.z)}
 /* snow billows while drifting */
 const dr=clamp((s.slip-.8)/3);if(!s.air&&s.sp>2&&Math.random()<dt*(8+70*dr+(s.ice?0:16))*(T.paper?.6:1)){const e=-Math.sign(s.v.x*fz-s.v.z*fx)||1,k=.5+dr;parts.add(s.p.x-fx*R(.6,1.4)-fz*e*.6,s.y+.15,s.p.z-fz*R(.6,1.4)+fx*e*.6,s.v.x*.35+R(-.7,.7),.9+R(0,1.3)*k,s.v.z*.35+R(-.7,.7),(T.paper?.5:.62)*(.7+k*.6),.75+R(0,.5),SNOWC().lerp(C(T.shade),Math.random()*.35),{g:1.6,d:2.6,a:.62,puff:1});if(Math.random()<.35)glows.add(s.p.x-fx,s.y+.3,s.p.z-fz,R(-1.5,1.5),R(1,2.5),R(-1.5,1.5),.35,.7,HDR(T.night?'#8ff5ff':'#ffffff',1.1),{g:2})}
 /* boost: golden sparks */
 if(s.boost>0&&play){for(let i=0;i<2;i++)if(Math.random()<dt*45)glows.add(s.p.x-fx*1.3+R(-.6,.6),s.y+R(.2,1),s.p.z-fz*1.3+R(-.6,.6),-fx*2+R(-.8,.8),R(.3,1.6),-fz*2+R(-.8,.8),R(.3,.7),.6,HDR('#ffc23d',1.7))}
 /* orbiting wind ribbons for tall towers or boost */
 const on=play&&(s.boost>0||stack.length>=7),tw=Math.min(stack.length,12);orbA+=dt*(4.6+s.sp*.15);for(const q of[-1,1]){const r=RB['orb'+q];if(on){const a=orbA+(q>0?Math.PI:0),rad=1.55+.25*Math.sin(tNow*1.3+q),h=(.5+.5*Math.sin(tNow*.8+q*1.6));ribbons.add(r,s.p.x+Math.sin(a)*rad,s.y+.6+h*(tw*STEP*.8+.5),s.p.z+Math.cos(a)*rad,1);if(Math.random()<dt*7)glows.add(s.p.x+Math.sin(a)*rad,s.y+.6+h*(tw*STEP*.8),s.p.z+Math.cos(a)*rad,0,.4,0,.4,.8,HDR(tw?HATS[stack[Math.random()*tw|0]?.c||0]:'#ffd04a',1.5))}else ribbons.cut(r)}
 /* looping wind swirls */
 windT-=dt;if(windT<0){windT=R(3,5.5);const i=winds.length;if(i<2){const u=[0,1,2,3,4].find(k=>!winds.some(w=>w.i===k));winds.push({i:u,x:camP.x-10+Math.random()*9,z:camP.z+(Math.random()-.5)*15,t:0,L:2.1+Math.random(),y:.9+Math.random()*1.4,sp:5+Math.random()*2,loop:Math.random()<.65?.35+Math.random()*.2:9,ph:Math.random()*9})}}
 for(let k=winds.length;k--;){const w=winds[k];w.t+=dt;const u=w.t/w.L,r=RB['wind'+w.i];let a=1.25+Math.sin(w.t*1.9+w.ph)*.42;if(u>w.loop&&u<w.loop+.3)a+=(u-w.loop)/.3*TAU;w.x+=Math.sin(a)*w.sp*dt;w.z+=Math.cos(a)*w.sp*dt*.8;ribbons.add(r,w.x,surf(w.x,w.z)+w.y+Math.sin(w.t*2+w.ph)*.25,w.z,Math.sin(Math.min(1,u)*Math.PI)**.6||0);if(Math.random()<dt*3)litter.blow(w.x,w.z,1.1,2.2,4,1);if(w.t>w.L){ribbons.cut(r);winds.splice(k,1)}}
 for(let k=bursts.length;k--;){const b=bursts[k];b.l-=dt;b.vy-=9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;ribbons.add(b.r,b.x,b.y,b.z,1);if(Math.random()<dt*38)glows.add(b.x,b.y,b.z,R(-.6,.6),R(-.5,.5),R(-.6,.6),R(.25,.6),.7,HDR(b.c,1.8),{g:1.5});if(b.l<0){ribbons.cut(b.r);for(let i=0;i<5;i++)glows.add(b.x,b.y,b.z,R(-2,2),R(-1,2),R(-2,2),R(.4,.8),.7,HDR(b.c,2),{g:2});bursts.splice(k,1)}}
 /* ice flower reaction */
 for(const f of flowers){const d=Math.hypot(f.x-s.p.x,f.z-s.p.z);if(d<1.7&&f.k<=0&&s.sp>1.5&&!f.in){f.in=1;f.k=1;const c=T.night?'#d08bff':T.id==='dusk'?'#ffc27a':'#ff9fc0';sparkle(V(f.x,f.y,f.z),c,11,1.9);ripple(f.x,f.z,.8);if(play)snd.chime()}else if(d>2.6)f.in=0}
 /* beam, smoke and motes around igloos */
 beams.forEach((b,i)=>{const h=homes[i],has=play&&stack.some(p=>p.c===i),dd=Math.hypot(h.x-s.p.x,h.z-s.p.z);b.f*=Math.exp(-dt*2.2);const want=(has?.36+.1*Math.sin(tNow*3):.0)*(T.paper?.75:T.night?1.15:.9)+b.f*.9;b.k=lerp(b.k,want,1-Math.exp(-dt*6));b.m.material.uniforms.k.value=b.k;b.m.visible=b.k>.01;b.m.rotation.y=tNow*.12;h.ring.scale.setScalar(1);
  if(dd<19){if(Math.random()<dt*(has?9:2.5)){const a=Math.random()*TAU;glows.add(h.x+Math.sin(a)*4.5,h.y+.3,h.z+Math.cos(a)*4.5,0,.7+Math.random(),0,.2+Math.random()*.35,1.8,HDR(HATS[i],1.6),{w:.5,t:Math.random()<.5?0:1})}if(Math.random()<dt*2.6)parts.add(h.x+1.25,h.y+2.3,h.z-1.2,.35,1.15,-.1,T.paper?.7:.85,2.6,SNOWC(),{g:-.12,d:.35,a:.42,puff:1})}});
 /* floating motes */
 amb-=dt;if(amb<0){amb=T.night?.16:.5;const x=camP.x+R(-13,13)+0*rnd(),z=camP.z+R(-11,10);glows.add(x,surf(x,z)+R(.2,1.6),z,R(-.2,.2),R(.05,.4),R(-.2,.2),T.night?R(.16,.42):R(.12,.28),R(1.8,3.2),HDR(T.night?pick(['#7ff0ff','#d28bff','#9dffd8']):T.id==='dusk'?'#ffd79a':'#ffffff',T.paper?.7:1),{w:.5,t:Math.random()<.55?1:0})}
 /* idle penguins make ripples */
 for(const p of pens)if(p.st==='idle'){p.rp=(p.rp||Math.random()*3)-dt;if(p.rp<0){p.rp=6+Math.random()*4;if(Math.abs(p.p.x-s.p.x)<13&&Math.abs(p.p.z-s.p.z)<11&&fAt(p.p.x,p.p.z)<0)ripple(p.p.x,p.p.z,.42)}}
 litter.up(dt);ribbons.up(dt);glows.up(dt);
 post.out.uniforms.boost.value=lerp(post.out.uniforms.boost.value,s.boost>0&&play?1:0,1-Math.exp(-dt*5));post.out.uniforms.pan.value.set(camP.x,camP.z)}

/* minimap */
let mapT=0;function upMap(dt){mapT-=dt;if(mapT>0||state!=='play')return;mapT=.08;const c=$('map'),S=c.width,g=c.getContext('2d'),k=S/2/(WR+3);if(!upMap.bg||upMap.id!==T.id){upMap.id=T.id;const b=upMap.bg=document.createElement('canvas');b.width=b.height=S;const q=b.getContext('2d'),im=q.createImageData(S,S),sn=C(T.snow).convertLinearToSRGB(),ic=C(T.ice[1]).convertLinearToSRGB(),i2=C(T.ice[2]).convertLinearToSRGB();for(let y=0;y<S;y++)for(let x=0;x<S;x++){const X=(x-S/2)/k,Z=(y-S/2)/k,f=fAt(X,Z),r=Math.hypot(X,Z),o=(y*S+x)*4,e=f>0?sn:f>-.16?ic:i2;im.data.set([e.r*255,e.g*255,e.b*255,r<WR+2.6?255:0],o)}q.putImageData(im,0,0)}
 g.clearRect(0,0,S,S);g.drawImage(upMap.bg,0,0);const dot=(x,z,r,f,s='#fff',w=2)=>{g.beginPath();g.arc(S/2+x*k,S/2+z*k,r,0,TAU);g.fillStyle=f;g.fill();if(w){g.lineWidth=w;g.strokeStyle=s;g.stroke()}};
 HOMES.forEach((h,i)=>{const on=stack.some(p=>p.c===i);dot(h.x,h.z,on?12+Math.sin(tNow*6)*2:10,HATS[i],'#fff',4)});for(const p of pens)if(p.st==='idle'||p.st==='come'||p.st==='fall')dot(p.p.x,p.p.z,4.5,HATS[p.c],'#26344f',1.5);
 g.save();g.translate(S/2+sled.p.x*k,S/2+sled.p.z*k);g.rotate(Math.PI-sled.a);g.beginPath();g.moveTo(0,-13);g.lineTo(9,9);g.lineTo(0,4);g.lineTo(-9,9);g.closePath();g.fillStyle='#1f3350';g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.fill();g.restore()}
