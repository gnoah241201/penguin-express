
/* ---------- 6. WORLD ---------- */
const canvas=$('c');
const ren=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__test});
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.NoToneMapping;ren.autoClear=false;ren.info.autoReset=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,140);
const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=4;
Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:90});
const hemi=new THREE.HemisphereLight('#fff','#fff',1);scene.add(sun,sun.target,hemi);
let world=null,anim=[],obstacles=[];

/* trail map: segments are added to one render target covering the lake */
const trailRT=new THREE.WebGLRenderTarget(2048,2048,{depthBuffer:false,generateMipmaps:false});U.trail.value=trailRT.texture;
const trail=(()=>{const MAX=400,pos=new Float32Array(MAX*18),uv=new Float32Array(MAX*18),g=new THREE.BufferGeometry();const pa=new THREE.BufferAttribute(pos,3),ua=new THREE.BufferAttribute(uv,3);pa.setUsage(THREE.DynamicDrawUsage);ua.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('uvs',ua);
 const m=new THREE.ShaderMaterial({uniforms:{paper:{value:0}},depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
  vertexShader:`attribute vec3 uvs;varying vec3 v;void main(){v=uvs;gl_Position=vec4(position.xy/${TS.toFixed(1)}*2.,0.,1.);}`,
  fragmentShader:`varying vec3 v;uniform float paper;void main(){float x=abs(v.x);float g=smoothstep(.5,.28,x),r=smoothstep(1.,.62,x)*smoothstep(.3,.55,x);gl_FragColor=vec4(g*v.z,r*v.z,0.,1.);}`});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;const sc=new THREE.Scene();sc.add(mesh);const cm=new THREE.Camera();
 const fg=new THREE.PlaneGeometry(2,2),fm=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.ReverseSubtractEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(vec3(1./255.),0.);}'});
 const fs=new THREE.Scene();const fmMesh=new THREE.Mesh(fg,fm);fmMesh.frustumCulled=false;fs.add(fmMesh);let n=0,ft=0;
 return{m,seg(x0,z0,x1,z1,w,k,d=0){if(n>=MAX)return;let dx=x1-x0,dz=z1-z0;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const e=w*.12;x0-=dx*e;z0-=dz*e;x1+=dx*e;z1+=dz*e;const nx=-dz*w,nz=dx*w,P=[[x0+nx,z0+nz,1,d],[x0-nx,z0-nz,-1,d],[x1+nx,z1+nz,1,d+L],[x1+nx,z1+nz,1,d+L],[x0-nx,z0-nz,-1,d],[x1-nx,z1-nz,-1,d+L]];
   P.forEach((q,i)=>{const o=(n*6+i)*3;pos[o]=q[0];pos[o+1]=q[1];uv[o]=q[2];uv[o+1]=q[3];uv[o+2]=k});n++},
  dot(x,z,r,k=.8){this.seg(x-r*.5,z,x+r*.5,z,r,k,.3)},
  flush(dt){ft+=dt;const f=ft>.3;if(!n&&!f)return;ren.setRenderTarget(trailRT);if(f){ft=0;ren.render(fs,cm)}if(n){pa.needsUpdate=ua.needsUpdate=true;g.setDrawRange(0,n*6);ren.render(sc,cm);n=0}ren.setRenderTarget(null)},
  clear(){ren.setRenderTarget(trailRT);ren.setClearColor(0,1);ren.clear();ren.setRenderTarget(null)}}})();

/* contact shadows and lamp light baked onto the ground */
const blobs=[],lights=[];
function bake(){const mk=(bg,l,comp)=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,1024);g.globalCompositeOperation=comp;const s=1024/SIZE;
  for(const b of l){const x=(b.x/SIZE+.5)*1024,y=(b.z/SIZE+.5)*1024,r=b.r*s,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,b.c);gr.addColorStop(b.k??.5,b.m);gr.addColorStop(1,b.e);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  const t=new THREE.CanvasTexture(c);t.flipY=false;return t};
 U.ao.value?.dispose();U.lit.value?.dispose();
 U.ao.value=mk('#fff',blobs.map(b=>({...b,c:'rgba(0,0,0,.72)',m:'rgba(0,0,0,.42)',e:'rgba(0,0,0,0)',k:.55})),'source-over');
 U.lit.value=mk('#000',lights.map(b=>{const q=C(b.col),f=(k)=>`rgb(${[q.r,q.g,q.b].map(v=>Math.round(v*255*k*b.i)).join()})`;return{...b,c:f(1),m:f(.36),e:'rgb(0,0,0)',k:.4}}),'lighter');U.lit.value.colorSpace=THREE.NoColorSpace}

function inst(geo,m,list,cast=true){if(!list.length)return;const o=new THREE.InstancedMesh(geo,m,list.length),d=new THREE.Object3D();list.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(p.rx||0,p.a||0,p.rz||0);if(p.sv)d.scale.set(...p.sv);else d.scale.setScalar(p.s||1);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,C('#fff').multiplyScalar(p.t??1))});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;world.add(o);return o}
function bulbs(pts,s=.09,k){const o=new THREE.InstancedMesh(new THREE.SphereGeometry(s,8,6),new THREE.MeshBasicMaterial({color:'#fff'}),pts.length),d=new THREE.Object3D();pts.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,C(p.c).multiplyScalar(k??(T.night?3.2:T.lamps?2:1.25)))});o.frustumCulled=false;world.add(o);return o}

let homes=[],seals=[],fishes=[],treats=[];
const PM={};           // shared penguin geometry per hat colour
function buildWorld(th){
 T=th;seed=11;if(world){world.traverse(o=>{o.geometry?.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m?.dispose());o.isInstancedMesh&&o.dispose()});scene.remove(world)}
 world=new THREE.Group();scene.add(world);anim=[];obstacles=[];blobs.length=0;lights.length=0;homes=[];seals=[];fishes=[];treats=[];
 const set=(u,c)=>U[u].value.set(c);set('rim',C(T.rim).multiplyScalar(T.rimI));set('snow',T.snow);set('shade',T.shade);T.ice.forEach((c,i)=>set('i'+i,c));set('bed',T.bed);set('deep',T.deep);U.web.value=T.web;U.aur.value=T.aurora?1:0;U.lamp.value=T.lamps||0;
 sun.color.set(T.sun);sun.intensity=T.sunI;U.sunD.value.set(...T.dir).normalize();hemi.color.set(T.sky);hemi.groundColor.set(T.gnd);hemi.intensity=T.hemi;trail.m.uniforms.paper.value=T.paper?1:0;trail.clear();
 /* ground */
 const N=300,g=new THREE.PlaneGeometry(SIZE,SIZE,N,N);g.rotateX(-Math.PI/2);const p=g.attributes.position,nn=g.attributes.normal,n=V();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,terr(x,z));n.set(terr(x-.25,z)-terr(x+.25,z),.5,terr(x,z-.25)-terr(x,z+.25)).normalize();nn.setXYZ(i,n.x,n.y,n.z)}
 const ground=new THREE.Mesh(g,terrainMat());ground.receiveShadow=true;world.add(ground);
 const ig=new THREE.PlaneGeometry(SIZE,SIZE);ig.rotateX(-Math.PI/2);const ice=new THREE.Mesh(ig,iceMat());ice.receiveShadow=true;ice.renderOrder=2;world.add(ice);

 const taken=[{x:0,z:-1,r:4.6},{x:1,z:10,r:6.5},...HOMES.map(h=>({...h,r:5.6})),...RAMPS.flatMap(r=>[-2,-1,0,1,2,3].map(k=>({x:r.x+Math.sin(r.a)*k*4,z:r.z+Math.cos(r.a)*k*4,r:2.6})))];
 const place=(n,test,r,rad=WR+3,rmin=0)=>{const o=[];for(let i=0;i<n*40&&o.length<n;i++){const a=R(0,TAU),q=Math.sqrt(R((rmin/rad)**2,1))*rad,x=Math.sin(a)*q,z=Math.cos(a)*q,f=fAt(x,z);if(!test(f,q))continue;if(taken.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+r))continue;taken.push({x,z,r});o.push({x,z,f,y:terr(x,z),a:R(0,TAU)})}return o};
 const solid=(l,k,b=1.7)=>l.forEach(o=>{obstacles.push({x:o.x,z:o.z,r:k*(o.s||1)});blobs.push({x:o.x,z:o.z,r:k*(o.s||1)*b})});

 /* big pine on the centre island */
 {const o=new THREE.Mesh(pineGeo(T.pine[0],1),toy({cap:0}));o.position.set(0,terr(0,-1)-.05,-1);o.castShadow=o.receiveShadow=true;world.add(o);obstacles.push({x:0,z:-1,r:2.9});blobs.push({x:0,z:-1,r:3.4});if(T.lamps)lights.push({x:0,z:-1,r:9,col:'#ffb45a',i:.75});
  const b=[],cs=['#ff5a4a','#ffd04a','#4ab4ff','#c77dff','#ffffff'];for(let i=0;i<64;i++){const t=i/64,a=t*TAU*6.5,r=1.96*(1-t*.94);b.push({x:Math.sin(a)*r,y:o.position.y+.75+t*5,z:-1+Math.cos(a)*r,c:cs[i%5]})}bulbs(b,.125);
  const st=new THREE.Mesh(merge([0,1,2,3,4].map(i=>part(new THREE.ConeGeometry(.2,.62,4),'#ffd24a',[Math.sin(i/5*TAU)*.24,Math.cos(i/5*TAU)*.24,0],[0,0,-i/5*TAU],[1,1,.55]))),glow('#ffffff',T.night?2.4:1.15));st.material.vertexColors=true;st.position.set(0,o.position.y+6.15,-1);st.rotation.x=-.35;world.add(st);
  const gc=[['#e2513f','#ffe9b8'],['#2f8fe8','#ffffff'],['#ffc02e','#d94a3d'],['#a45be0','#ffe9b8'],['#2ea58a','#fff']];gc.forEach((c,i)=>{const a=.2+i*1.1+(i>2?.5:0),x=Math.sin(a)*2.35,z=-1+Math.cos(a)*2.2;const q=new THREE.Mesh(giftGeo(...c),toy());q.position.set(x,terr(x,z)-.02,z);q.rotation.y=a+.4;q.scale.setScalar(.72+i%3*.16);q.castShadow=q.receiveShadow=true;world.add(q);blobs.push({x,z,r:.95})})}

 /* igloos */
 HOMES.forEach((h,i)=>{const y=terr(h.x,h.z)-.06,a=Math.atan2(-h.x*.35,Math.max(6,10-h.z*.2)),o=new THREE.Mesh(iglooGeo(HATS[i]),toy());o.position.set(h.x,y,h.z);o.rotation.y=a;o.castShadow=o.receiveShadow=true;world.add(o);
  const f=[Math.sin(a),Math.cos(a)],dr=new THREE.Mesh(new THREE.CircleGeometry(.72,20),glow(T.night||T.lamps?'#ffc46a':'#5b4a55',T.night?1.9:T.lamps?1.3:.8));dr.position.set(h.x+f[0]*2.2,y+.32,h.z+f[1]*2.2);dr.rotation.y=a;world.add(dr);
  obstacles.push({x:h.x,z:h.z,r:2.45},{x:h.x+f[0]*2.4,z:h.z+f[1]*2.4,r:.95});blobs.push({x:h.x,z:h.z,r:4},{x:h.x+f[0]*2.4,z:h.z+f[1]*2.4,r:1.7});
  if(T.lamps)lights.push({x:h.x+f[0]*3.4,z:h.z+f[1]*3.4,r:5,col:'#ffb050',i:.95},{x:h.x,z:h.z,r:9,col:HATS[i],i:.5});
  /* delivery ring */
  const R0=4.5,l=[];for(let k=0;k<26;k++){const an=k/26*TAU;l.push(part(box(.62,.05,.24,.02),'#fff',[Math.sin(an)*R0,0,Math.cos(an)*R0],[0,an,0]))}
  const rg=new THREE.Mesh(merge(l),new THREE.MeshBasicMaterial({color:C(HATS[i]).multiplyScalar(T.night?1.9:1.15),transparent:true,opacity:.95}));{const P=rg.geometry.attributes.position,q=[];rg.position.set(h.x,0,h.z);rg.userData.base=P.array.slice()}
  world.add(rg);const lay=r=>{const P=rg.geometry.attributes.position,B=rg.userData.base,s=Math.sin(r),c=Math.cos(r);for(let k=0;k<P.count;k++){const x=B[k*3]*c+B[k*3+2]*s,z=-B[k*3]*s+B[k*3+2]*c;P.setXYZ(k,x,B[k*3+1]+surf(h.x+x,h.z+z)+.09,z)}P.needsUpdate=true};lay(0);
  const hm={...h,i,y,a,mesh:o,ring:rg,lay,door:V(h.x+f[0]*3.1,y+.1,h.z+f[1]*3.1),in:V(h.x+f[0]*1.8,y+.1,h.z+f[1]*1.8),sq:0};homes.push(hm);
  anim.push((t,dt)=>{hm.sq*=Math.exp(-dt*5);const s=Math.sin(t*26)*hm.sq*.09;o.scale.set(1-s*.6,1+s,1-s*.6);if(Math.hypot(sled.p.x-h.x,sled.p.z-h.z)<24)lay(t*.35)});
  /* lamp post */
  const px=h.x+Math.cos(a)*3.5-f[0]*.2,pz=h.z-Math.sin(a)*3.5-f[1]*.2,py=terr(px,pz),q=new THREE.Mesh(lampGeo(),toy());q.position.set(px,py,pz);q.rotation.y=a-.5;q.castShadow=true;world.add(q);blobs.push({x:px,z:pz,r:.7});
  const lx=px+Math.sin(a-.5)*.5,lz=pz+Math.cos(a-.5)*.5;bulbs([{x:lx,y:py+1.93,z:lz,c:'#ffc766'}],.15,T.night?4:T.lamps?2.6:1.3);if(T.lamps)lights.push({x:lx,z:lz,r:5.5,col:'#ffa94a',i:.9})});

 /* ramps */
 {const rl=RAMPS.map(r=>({x:r.x,z:r.z,y:surf(r.x,r.z),a:r.a}));inst(rampGeo(),toy(),rl);RAMPS.forEach(r=>blobs.push({x:r.x,z:r.z,r:2.4}))}

 /* pines around the edge and on islands */
 const edge=place(150,(f,q)=>q>WR-2.5,1.05,WR+15,WR-2.5),mid=place(20,f=>f>.2,1.7,WR-3),all=[...edge,...mid];all.forEach((o,i)=>{o.s=R(.85,1.5)*(i<edge.length?1.12:1);o.y-=.08;o.t=R(.85,1.12)});solid(mid,.55,2.5);edge.forEach(o=>blobs.push({x:o.x,z:o.z,r:1.5*o.s}));
 for(let k=0;k<3;k++){const l=all.filter((o,i)=>i%3===k),news=[],rest=l,pg=pineGeo(T.pine[k]);inst(pg,toy({wind:.006}),rest);if(news.length)inst(pg.clone(),toy({news:1,wind:.006}),news)}
 /* main obstacles: big icebergs, spaced so there is always a way around */
 const ib=place(15,(f,q)=>f<-.05&&q>8,3.6,WR-4,9);ib.forEach((o,i)=>{o.s=[2.3,1.75,2.7][i%3];o.y=0;o.a=R(0,TAU)});solid(ib,1.0,2.1);for(let k=0;k<3;k++)inst(bergGeo(k+1),toy({cap:1,berg:1,rough:T.paper?.8:.4}),ib.filter((o,i)=>i%3===k));if(T.night)ib.forEach(o=>lights.push({x:o.x,z:o.z,r:o.s*2.2,col:'#39d6ff',i:.4}));
 /* snowmen and lanterns */
 const sm=place(2,f=>f>.14,1.6,WR-6,8);sm.forEach(o=>{o.a=R(-.5,.5);o.s=R(.9,1.15)});inst(snowmanGeo(),toy(),sm);solid(sm,.6,2);
 const lp=place(4,f=>f>.03&&f<.3,1.5,WR-3,9);lp.forEach(o=>o.a=R(-.8,.8));inst(lampGeo(),toy(),lp);if(lp.length)bulbs(lp.map(o=>({x:o.x+Math.sin(o.a)*.5,y:o.y+1.93,z:o.z+Math.cos(o.a)*.5,c:'#ffc766'})),.15,T.night?4:T.lamps?2.6:1.3);if(T.lamps)lp.forEach(o=>lights.push({x:o.x+Math.sin(o.a)*.5,z:o.z+Math.cos(o.a)*.5,r:6,col:'#ffa03f',i:.85}));
 /* under the ice */
 const un=(n,r)=>{const o=[];for(let i=0;i<n*20&&o.length<n;i++){const x=R(-WR,WR),z=R(-WR,WR),f=fAt(x,z);if(f<-.09)o.push({x,z,f,y:terr(x,z),a:R(0,TAU),s:R(...r),t:R(.8,1.1)})}return o};
 inst(merge([part(sph(1,14),C(T.bed).lerp(C(T.ice[1]),.35),[0,.1,0],[0,0,0],[.5,.3,.42],T.ice[2])]),toy(),un(34,[.6,1.7]),false);inst(starGeo(),toy(),un(14,[.7,1.1]),false);inst(weedGeo(),toy({wind:.05}),un(22,[.6,1.05]),false);inst(coralGeo(),toy(),un(14,[.7,1.1]),false);
 const FC=T.paper?[['#ff7f50','#fff'],['#ffc83d','#fff'],['#f4a6c8','#fff']]:T.night?[['#7ff0ff','#fff'],['#ffb35a','#fff'],['#e59bff','#fff']]:[['#ff7043','#fff1e0'],['#ffb52e','#fff'],['#f3f6ff','#ffb5a0']];
 FC.forEach(c=>{const l=un(8,[.85,1.3]),o=inst(fishGeo(...c),toy(),l,false);if(!o)return;const d=new THREE.Object3D();l.forEach(f=>{f.v=R(.5,1.1);f.ph=R(0,9)});
  anim.push((t,dt)=>{l.forEach((f,i)=>{const nx=f.x+Math.sin(f.a)*1.4,nz=f.z+Math.cos(f.a)*1.4;if(fAt(nx,nz)>-.12)f.a+=2.6*dt;else f.a+=Math.sin(t*.5+f.ph)*.5*dt;const sc=Math.hypot(sled.p.x-f.x,sled.p.z-f.z)<3.2?3:1;f.x+=Math.sin(f.a)*f.v*sc*dt;f.z+=Math.cos(f.a)*f.v*sc*dt;d.position.set(f.x,Math.max(-.55,terr(f.x,f.z)+.35),f.z);d.rotation.set(0,f.a+Math.sin(t*8*f.v+f.ph)*.24,0);d.scale.setScalar(f.s);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.instanceMatrix.needsUpdate=true})});
 /* surfacing seals */
 place(2,f=>f<-.22,2.2,WR-8,8).forEach((o,i)=>{const h=new THREE.Mesh(holeGeo(),toy());h.position.set(o.x,0,o.z);h.castShadow=h.receiveShadow=true;const w=new THREE.Mesh(new THREE.CircleGeometry(1.02,28),new THREE.MeshStandardMaterial({color:C(T.deep).lerp(C(T.ice[2]),.35),roughness:.15}));w.rotation.x=-Math.PI/2;w.position.set(o.x,.045,o.z);w.renderOrder=3;const s=new THREE.Mesh(sealGeo(),toy());s.castShadow=true;s.renderOrder=3;world.add(h,w,s);obstacles.push({x:o.x,z:o.z,r:1});blobs.push({x:o.x,z:o.z,r:1.9});const q={...o,ph:i*2.3,near:0};seals.push(q);
  anim.push(t=>{const u=Math.sin(t*.8+q.ph);s.position.set(o.x,-.18+sstep(-.55,.2,u)*.45-(u<-.55?.5:0)+Math.sin(t*2.6)*.03,o.z);s.rotation.set(-.32,angd(0,Math.atan2(sled.p.x-o.x,sled.p.z-o.z))*.45,Math.sin(t*1.7+q.ph)*.08)})});
 /* bonus fish: speed boost */
 const tg=fishGeo('#ff8a3c','#fff3dc'),tm=toy();place(12,(f,q)=>q<WR-5&&f<.35,1,WR-5,7).forEach(o=>{const m=new THREE.Mesh(tg,tm);m.scale.setScalar(1.55);m.castShadow=true;world.add(m);const q={x:o.x,z:o.z,on:1,m,back:0};treats.push(q);
  anim.push((t,dt)=>{if(!q.on){q.back-=dt;if(q.back<0){q.on=1;m.visible=true}return}m.position.set(q.x,surf(q.x,q.z)+.75+Math.sin(t*2.4+q.x)*.12,q.z);m.rotation.set(-.2,t*1.6,.0)})});
 buildVfx(place);
 for(let i=0;i<4;i++){PM[i]?.dispose();PM[i]=penguinGeo(HATS[i])}
 bake()}

/* ---------- particles: snow spray, confetti, snowfall ---------- */
const parts=(()=>{const N=700,P=[],g=new THREE.BufferGeometry(),p=new Float32Array(N*3),c=new Float32Array(N*4),s=new Float32Array(N*2);for(let i=0;i<N;i++)P.push({l:0});const A=(n,a,k)=>{const b=new THREE.BufferAttribute(a,k);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b},ap=A('position',p,3),ac=A('col',c,4),as=A('sz',s,2);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800},paper:{value:0}},vertexShader:'attribute vec4 col;attribute vec2 sz;varying vec4 v;varying float r;uniform float h;void main(){v=col;r=sz.y;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=sz.x*h/-q.z;}',
  fragmentShader:'varying vec4 v;varying float r;uniform float paper;void main(){vec2 q=gl_PointCoord-.5;float a;if(r>.001||paper>.5){float s=sin(r*6.),c=cos(r*6.);q=mat2(c,-s,s,c)*q;q.x*=1.+abs(sin(r*9.));a=step(max(abs(q.x),abs(q.y)),.34);}else{float d=length(q);a=smoothstep(.5,.0,d)*1.15;}if(a*v.a<.01)discard;gl_FragColor=vec4(v.rgb*(1.-.22*smoothstep(-.1,.5,q.y)),a*v.a);}'});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=5;scene.add(o);let k=0;
 return{m,add(x,y,z,vx,vy,vz,sz,life,col,o={}){const q=P[k=(k+1)%N];Object.assign(q,{x,y,z,vx,vy,vz,s:sz,l:life,L:life,c:col,g:o.g??9,r:o.r||0,vr:o.r?R(-1,1):0,d:o.d??1.5,a:o.a??1})},
  up(dt){for(let i=0;i<N;i++){const q=P[i];if(q.l<=0){s[i*2]=0;c[i*4+3]=0;continue}q.l-=dt;const f=Math.exp(-q.d*dt);q.vx*=f;q.vz*=f;q.vy=q.vy*f-q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const gy=surf(q.x,q.z)+.03;if(q.y<gy){q.y=gy;q.vy=0;q.vx*=.8;q.vz*=.8}q.r+=q.vr*dt;p.set([q.x,q.y,q.z],i*3);const u=clamp(q.l/q.L);c.set([q.c.r,q.c.g,q.c.b,q.a*Math.min(1,u*2.2)],i*4);s[i*2]=q.s*(1.25-.25*u);s[i*2+1]=q.r}ap.needsUpdate=ac.needsUpdate=as.needsUpdate=true}}})();
const flakes=(()=>{const N=260,p=new Float32Array(N*3);for(let i=0;i<N*3;i++)p[i]=Math.random();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,o:{value:V()},h:{value:800},c:{value:C('#fff')},a:{value:1},paper:{value:0}},
 vertexShader:'uniform float t,h;uniform vec3 o;varying float f,ph;void main(){vec3 b=vec3(36.,17.,34.),q=position*b;ph=position.x*40.;q.y-=t*(1.1+position.z*1.1);q.x+=t*.7+sin(t*.8+ph)*.6;q.z+=cos(t*.6+ph)*.5;q=mod(q-o,b)-b*.5+o;q.y+=5.5;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=(.075+.085*position.y)*h/-v.z;f=smoothstep(-1.5,1.,q.y-o.y)*smoothstep(14.,9.,q.y-o.y);}',
 fragmentShader:'uniform vec3 c;uniform float a,paper,t;varying float f,ph;void main(){vec2 q=gl_PointCoord-.5;float k=smoothstep(.5,.12,length(q));if(paper>.5){float s=sin(t+ph),e=cos(t+ph);q=mat2(e,-s,s,e)*q;k=step(max(abs(q.x)*(1.2+s*.6),abs(q.y)),.33);}gl_FragColor=vec4(c,k*f*a);}'});const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=6;scene.add(o);return m})();
const rings=[...Array(6)].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,48),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=4;m.visible=false;scene.add(m);return{m,l:0}});let rk=0;
function ring(x,z,c,r=2.4){const q=rings[rk=(rk+1)%6];q.l=1;q.r=r;q.m.material.color.set(c);q.m.position.set(x,surf(x,z)+.14,z);q.m.visible=true}

/* ---------- 7. POST: tilt-shift, bloom, colour grade ---------- */
const post=(()=>{const mk=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});let A=mk(4,4,{depthBuffer:true,samples:4}),B=mk(4,4),D=[mk(4,4),mk(4,4)],E=[mk(4,4),mk(4,4)],F=[mk(4,4),mk(4,4)];
 const vs='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sc=new THREE.Scene(),cm=new THREE.Camera();q.frustumCulled=false;sc.add(q);
 const S=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,depthTest:false,depthWrite:false});
 const down=S({t:{value:null},p:{value:new THREE.Vector2()},th:{value:0}},'varying vec2 v;uniform sampler2D t;uniform vec2 p;uniform float th;void main(){vec3 c=(texture2D(t,v+p*vec2(-.5)).rgb+texture2D(t,v+p*vec2(.5,-.5)).rgb+texture2D(t,v+p*vec2(-.5,.5)).rgb+texture2D(t,v+p*vec2(.5)).rgb)*.25;c=min(c,vec3(8.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,l);}gl_FragColor=vec4(c,1.);}');
 const blur=S({t:{value:null},d:{value:new THREE.Vector2()}},'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.1964;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.2969;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.18).rgb+texture2D(t,v-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}');
 const out=S({a:{value:null},b:{value:null},d:{value:null},e:{value:null},f:{value:null},bl:{value:.3},boost:{value:0},pan:{value:new THREE.Vector2()},rayc:{value:new THREE.Color()},vg:{value:.3},st:{value:1},fade:{value:0},dk:{value:0},tm:U.t,asp:{value:1}},`varying vec2 v;uniform sampler2D a,b,d,e,f;uniform float bl,vg,st,fade,dk,tm,asp,boost;uniform vec2 pan;uniform vec3 rayc;
  vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float n=1.-.0576/(p+.24-.76);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
  void main(){vec2 q=v-vec2(.5,.47);float r=max(smoothstep(.19,.52,abs(q.y)),smoothstep(.34,.62,abs(q.x))*.7);r=max(r,fade*.95);
   vec3 c=texture2D(a,v).rgb,h=texture2D(b,v).rgb,w=texture2D(d,v).rgb;c=mix(c,h,smoothstep(0.,.35,r));c=mix(c,w,smoothstep(.25,.95,r));
   c+=(texture2D(e,v).rgb*.6+texture2D(f,v).rgb*.8)*bl;
   vec2 rq=vec2(v.x*asp,v.y);float ru=dot(rq,vec2(.80,.60))*3.2+pan.x*.045-pan.y*.03;float ry=(.5+.5*sin(ru*2.1+tm*.10))*(.5+.5*sin(ru*4.7-tm*.13+1.))+.35*(.5+.5*sin(ru*11.+tm*.2))*(.5+.5*sin(ru*2.9));
   ry*=smoothstep(-.15,1.25,dot(vec2(1.-v.x,v.y),vec2(.45,.85)));c+=rayc*ry;
   if(boost>.01){vec2 k=v-.5;float an=atan(k.y,k.x*asp),ln=fract(sin(floor(an*26.)*91.7)*437.5);float s=step(.62,ln)*smoothstep(.3,.62,length(k))*smoothstep(.5,.0,abs(fract(an*26.)-.5))*(.5+.5*sin(tm*24.+ln*40.));c+=vec3(1.,.95,.8)*s*boost*.32;}
   c*=mix(vec3(1.),vec3(1.06,.72,.60),dk);c+=vec3(.05,.015,.06)*dk;
   float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,st);c*=1.-vg*smoothstep(.25,.85,length(q*vec2(1.,.9)))*1.15;
   c=neutral(max(c,0.));c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.16);
   c+=(fract(sin(dot(v*vec2(913.,717.)+tm,vec2(12.9898,78.233)))*43758.5)-.5)/170.;gl_FragColor=vec4(c,1.);}`);
 const go=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(sc,cm)};
 const ds=(s,t,th=0)=>{down.uniforms.t.value=s.texture;down.uniforms.p.value.set(1/s.width,1/s.height);down.uniforms.th.value=th;go(down,t)};
 const bb=(P,k=1)=>{for(const[i,x,y]of[[0,k,0],[1,0,k]]){blur.uniforms.t.value=P[i].texture;blur.uniforms.d.value.set(x/P[0].width,y/P[0].height);go(blur,P[1-i])}};
 return{out,size(w,h){A.setSize(w,h);B.setSize(w>>1,h>>1);D.forEach(t=>t.setSize(w>>2,h>>2));E.forEach(t=>t.setSize(w>>3,h>>3));F.forEach(t=>t.setSize(w>>4,h>>4));out.uniforms.asp.value=w/h},
  render(){ren.setRenderTarget(A);ren.setClearColor(T.night?'#141040':T.shade,1);ren.clear();ren.render(scene,cam);ds(A,B);ds(B,D[0]);const k=innerHeight/900;bb(D,1);bb(D,1.2*k+.3);ds(B,D[1].width?E[0]:E[0],T.night?.72:1.0);bb(E);bb(E,1.4);ds(E[0],F[0]);bb(F);bb(F,1.6);
   const u=out.uniforms;u.a.value=A.texture;u.b.value=B.texture;u.d.value=D[0].texture;u.e.value=E[0].texture;u.f.value=F[0].texture;go(out,null)}}})();
