
/* ---------- 9. GAMEPLAY ---------- */
let ropeI;const ro=new THREE.Object3D();
const sled={p:V(1,0,10),v:V(),d:V(),dv:V(),da:.4,av:0,tight:0,ax:0,az:0,a:.4,sp:0,y:0,vy:0,air:false,at:0,boost:0,turn:0,lean:V(),lv:V(),over:0,dist:0,hit:0,g:null},stack=[],pens=[],dogs=[];
let state='load',mode='day',time=180,score=0,best={},stats={},whCd=0,shake=0,theme=THEMES[0],tNow=0,pulse=0;
try{best=JSON.parse(localStorage.getItem('ccx-best')||'{}')}catch{}
const saveBest=()=>{try{localStorage.setItem('ccx-best',JSON.stringify(best));localStorage.setItem('ccx-theme',theme.id)}catch{}};
let actors=null;
function buildActors(){if(actors){actors.traverse(o=>{if(o.geometry&&!Object.values(PM).includes(o.geometry))o.geometry.dispose()});scene.remove(actors)}
 actors=new THREE.Group();scene.add(actors);const M=toy({rough:T.paper?.92:.5}),mesh=g=>{const m=new THREE.Mesh(g,M);m.castShadow=m.receiveShadow=true;return m};
 const s=sled.g=new THREE.Group();s.add(mesh(sledGeo()));sled.dr=mesh(driverGeo());sled.dr.position.set(0,.46,-.98);s.add(sled.dr);const lt=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),glow('#ffc45a',T.night?5:T.lamps?3:1.3));lt.scale.y=1.4;lt.position.set(0,1.04,1.63);s.add(lt);actors.add(s);
 dogs.length=0;[['#66728c','#f6f8fc'],['#b9773f','#fff4e4']].forEach((c,i)=>{const g=dogGeo(...c),o=new THREE.Group(),b=new THREE.Group();o.add(b);const body=mesh(g.body),head=mesh(g.head),tail=mesh(g.tail);body.position.y=.56;head.position.set(0,.84,.52);tail.position.set(0,.66,-.48);b.add(body,head,tail);const legs=[[-.14,.3],[.14,.3],[-.14,-.32],[.14,-.32]].map(p=>{const l=mesh(g.leg);l.position.set(p[0],.42,p[1]);b.add(l);return l});o.scale.setScalar(1.12);actors.add(o);
  dogs.push({o,b,head,tail,legs,s:i?1:-1,p:V(),a:0,ph:i*1.7})});
 ropeI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.032,.032,1,8).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#d9483a',roughness:.7}),20);ropeI.castShadow=true;ropeI.frustumCulled=false;actors.add(ropeI);
 const fg=flipGeo(),ft=footGeo();for(const p of pens){const g=p.g=new THREE.Group(),b=p.b=new THREE.Group();g.add(b);b.add(p.body=mesh(PM[p.c]));p.fl=[-1,1].map(s=>{const f=mesh(fg);f.position.set(s*.43,.74,.02);b.add(f);return f});p.ft=[-1,1].map(s=>{const f=mesh(ft);f.position.set(s*.17,0,.05);g.add(f);return f});actors.add(g)}}
const BASE=.56,STEP=1.06;
function spawnPen(p,far=12){for(let i=0;i<120;i++){const a=Math.random()*TAU,q=Math.sqrt(Math.random())*(WR-7),x=Math.sin(a)*q,z=Math.cos(a)*q;if(i<100&&(Math.hypot(x-sled.p.x,z-sled.p.z)<far||pens.some(o=>o!==p&&o.st!=='stack'&&Math.hypot(o.p.x-x,o.p.z-z)<4.5)))continue;if(HOMES.some(h=>Math.hypot(h.x-x,h.z-z)<7)||obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+1.7))continue;p.p.set(x,surf(x,z),z);break}
 p.st='idle';p.t=Math.random()*5;p.a=Math.random()*1.2-.6;p.sc=0;p.roll=0;p.cool=0;p.home=null}
function reset(){sled.p.set(1,0,10);sled.v.set(0,0,0);sled.a=sled.da=.5;sled.av=0;sled.turn=0;sled.d.set(1+Math.sin(.5)*3.5,0,10+Math.cos(.5)*3.5);sled.dv.set(0,0,0);sled.ax=sled.az=0;sled.y=0;sled.vy=0;sled.air=false;sled.boost=0;sled.lean.set(0,0,0);sled.lv.set(0,0,0);stack.length=0;pens.forEach((p,i)=>spawnPen(p,5));
 /* a few penguins wait near the start */
 [[4.5,6.6],[-2.7,6.9],[6.2,11.6],[-3.4,12.2]].forEach((q,i)=>{const p=pens[i];if(!obstacles.some(o=>Math.hypot(o.x-q[0],o.z-q[1])<o.r+.6))p.p.set(q[0],surf(...q),q[1]);p.sc=1});
 score=0;time=180;whCd=0;stats={n:0,tall:0,chain:0};U.dusk.value=0;trail.clear();for(const k in RB)RB[k].p.length=0;dogs.forEach(d=>{d.a=sled.a;d.p.copy(sled.d)});hudUp()}

/* --- controls --- */
const keys=new Set();const KM={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
addEventListener('keydown',e=>{if(KM[e.code]){keys.add(KM[e.code]);if(state==='play')e.preventDefault()}if(e.repeat)return;if(e.code==='Space'&&state==='play'){e.preventDefault();whistle()}if(e.code==='KeyM')doMute();if((e.code==='Escape'||e.code==='KeyP')&&(state==='play'||state==='pause'))pause(state==='play')});
addEventListener('keyup',e=>KM[e.code]&&keys.delete(KM[e.code]));addEventListener('blur',()=>{keys.clear();drag=null;$('joy').className='hide'});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause(true)});
let drag=null;canvas.addEventListener('pointerdown',e=>{if(state!=='play'||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};canvas.setPointerCapture?.(e.pointerId);const j=$('joy');j.className='';j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.firstChild.style.transform=''});
canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;const l=Math.hypot(drag.dx,drag.dy),k=Math.min(1,46/(l||1));$('joy').firstChild.style.transform=`translate(${drag.dx*k}px,${drag.dy*k}px)`});
const endDrag=e=>{if(drag&&e.pointerId===drag.id){drag=null;$('joy').className='hide'}};canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
function input(){let x=0,z=0;if(drag){const l=Math.hypot(drag.dx,drag.dy);if(l>8){const m=Math.min(1,l/46);x=drag.dx/l*m;z=drag.dy/l*m}}else{x=(keys.has('r')?1:0)-(keys.has('l')?1:0);z=(keys.has('d')?1:0)-(keys.has('u')?1:0);const l=Math.hypot(x,z);if(l){x/=l;z/=l}}return[x,z]}

/* --- events --- */
const WHITE=C('#fff'),HC=HATS.map(C),SNOWC=()=>C(T.paper?'#ffffff':T.snow);
let toastT,hintT;function toast(s){const e=$('toast');e.textContent=s;e.className='on';clearTimeout(toastT);toastT=setTimeout(()=>e.className='',1500)}
function hint(s){const e=$('hintk');if(s)e.textContent=s;e.classList.remove('hide');e.style.opacity=s?1:0;clearTimeout(hintT);if(s)hintT=setTimeout(()=>e.style.opacity=0,6000)}
const tv=V();function toScreen(v){tv.copy(v).project(cam);return[(tv.x*.5+.5)*innerWidth,(-tv.y*.5+.5)*innerHeight]}
function popText(v,s,c){const e=document.createElement('div');e.className='pop';e.textContent=s;e.style.color=c||'#fff';$('fx').append(e);const w=v.clone();let t=0;const f=()=>{t+=1/60;w.y+=.018;const[x,y]=toScreen(w);e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${t<.12?t/.12*1.2:1})`;e.style.opacity=t>.75?clamp((1.1-t)/.35):1;if(t<1.1)requestAnimationFrame(f);else e.remove()};f()}
function burst(v,c,n=16){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=1.5+Math.random()*3.2;parts.add(v.x,v.y+.4,v.z,Math.sin(a)*s,3+Math.random()*3.4,Math.cos(a)*s,.17+Math.random()*.1,1.3,i%3?C(c):WHITE,{r:Math.random()+.1,g:6.5,d:1.7})}}
function hudUp(){$('sc').textContent=score;$('st').textContent=stack.length;$('be').textContent=Math.max(best[mode+'S']||0,score);$('pips').innerHTML=stack.map(p=>`<i style="background:${HATS[p.c]}"></i>`).join('')}
function hop(p,to){p.st=to;p.h0=p.p.clone();p.t=0}
function pickUp(p){hop(p,'hop');p.slot=stack.length;stack.push(p);sled.lv.x+=(p.p.x-sled.p.x)*-.35;sled.lv.z+=(p.p.z-sled.p.z)*-.35;snd.pick(stack.length-1);ring(p.p.x,p.p.z,HATS[p.c],1.7);ripple(p.p.x,p.p.z,.7);sparkle(p.p,HATS[p.c],16,2.7);litter.blow(p.p.x,p.p.z,1.8,5);if([5,8,12].includes(stack.length)){for(let i=0;i<46;i++){const a=i*.62,y=i/46*stack.length*STEP;setTimeout(()=>glows.add(sled.p.x+Math.sin(a)*1.3,sled.y+.7+y,sled.p.z+Math.cos(a)*1.3,Math.sin(a)*.9,.6,Math.cos(a)*.9,.75,1.1,HDR(HATS[i%4],1.8)),i*14)}}stats.tall=Math.max(stats.tall,stack.length);if(stack.length===5)toast('5 high!');if(stack.length===8)toast('8 high, hold steady!');if(stack.length===12)toast('Giant tower!');if(stats.n===0&&stack.length===1)hint('Deliver each penguin to the igloo wearing the same colour hat');hudUp()}
function dropFrom(i,k=1){if(i>=stack.length)return;const l=stack.splice(i);l.forEach((p,j)=>{p.g.getWorldPosition(p.p);p.st='fall';p.t=0;const a=Math.random()*TAU,o=.9+j*.28;p.v=V(sled.v.x*.55+sled.lean.x*4*k+Math.sin(a)*o*1.7,2.2+Math.random()*1.6,sled.v.z*.55+sled.lean.z*4*k+Math.cos(a)*o*1.7);p.cool=1.6});sled.lean.multiplyScalar(.3);sled.lv.set(0,0,0);sled.over=0;snd.fall();shake=Math.max(shake,.35);toast(l.length>1?`Oops, ${l.length} fell off!`:'Oops, one fell off!');hudUp()}
function whistle(){if(whCd>0||state!=='play')return;whCd=7;snd.whistle();setTimeout(()=>snd.bark(),420);for(let i=0;i<3;i++)setTimeout(()=>{ring(sled.p.x,sled.p.z,i?'#fff':'#ffd04a',11-i*1.5);ripple(sled.p.x,sled.p.z,1.5-i*.3)},i*170);litter.blow(sled.p.x,sled.p.z,4,7);for(let i=0;i<30;i++){const a=i/30*TAU;glows.add(sled.p.x,sled.y+.9,sled.p.z,Math.sin(a)*9,.6,Math.cos(a)*9,.55,.9,HDR(i%2?'#ffd04a':'#ffffff',1.5),{d:1.6})}pulse=1;let n=0;for(const p of pens)if(p.st==='idle'&&Math.hypot(p.p.x-sled.p.x,p.p.z-sled.p.z)<11){p.st='come';p.t=-Math.random()*.35;p.v=V();n++;popText(p.p.clone().add(V(0,1.8,0)),'!','#ffd04a')}if(!n)toast('Nobody nearby')}
function deliver(h,dt){h.cd=(h.cd||0)-dt;if(h.cd>0)return;let i=-1;for(let k=stack.length-1;k>=0;k--)if(stack[k].c===h.i&&stack[k].st==='stack'){i=k;break}
 if(i<0){if(h.n){if(h.n>=3){snd.bonus();const b=h.n*h.n*5;score+=b;toast(`Chain of ${h.n}, +${b} points!`);burst(h.door,HATS[h.i],40);beams[h.i].f=2;const N=Math.min(4,h.n-1);for(let k=0;k<N;k++)setTimeout(()=>firework(h.x+R(-3,3),4.5+R(0,1.5),h.z+R(-1,3),k%2?'#ffd04a':HATS[h.i]),k*210);hudUp()}stats.chain=Math.max(stats.chain,h.n);h.n=0}return}
 const p=stack[i];p.g.getWorldPosition(p.p);stack.splice(i,1);stack.forEach((q,k)=>{if(k>=i){q.dropY=(q.dropY||0)+STEP}});h.n=(h.n||0)+1;h.cd=.24;const pt=10*h.n;score+=pt;stats.n++;p.home=h;hop(p,'home');beams[h.i].f=1;sparkle(p.p,HATS[h.i],12,2.6);snd.home(h.n);popText(h.door.clone().add(V(R(-1,1),1.6,R(0,1.2))),'+'+pt,HATS[h.i]);hint('');hudUp()}

/* --- update --- */
/* Push a point out of obstacles, return impact strength */
function push(P,v,r,e){let hit=0;for(const o of obstacles){const dx=P.x-o.x,dz=P.z-o.z,d=Math.hypot(dx,dz),m=o.r+r;if(d<m&&d>1e-4){const nx=dx/d,nz=dz/d;P.x+=nx*(m-d);P.z+=nz*(m-d);const vn=v.x*nx+v.z*nz;if(vn<0){hit=Math.max(hit,-vn);v.x-=nx*vn*e;v.z-=nz*vn*e}}}return hit}
const ROPE=3.75,ROPEMIN=3.15;
/* Two separate bodies: the dogs (d) follow the steering, the sled (p) is pulled by the rope.
   The rope only pulls along its length, so in a turn the sled keeps its momentum and swings wide. */
/* dogs dodge: when steering into a nearby obstacle, bend towards its tangent */
function dodge(x,z){const m=Math.hypot(x,z);if(m<.05)return[x,z];let b=null,bw=0;for(const o of obstacles){const ex=o.x-sled.d.x,ez=o.z-sled.d.z,D=Math.hypot(ex,ez),gap=D-o.r-.62;if(gap>2.2)continue;const f=(ex*x+ez*z)/m;if(f<=0)continue;const c=(ex*z-ez*x)/m;if(Math.abs(c)>o.r+.75)continue;const w=clamp(1.15-gap/2.2);if(w>bw){bw=w;const hx=Math.sin(sled.da),hz=Math.cos(sled.da),h=ex*hz-ez*hx,q=(Math.abs(c)>.35?c:h)>=0?1:-1;b=[-ez/D*q-ex/D*.12,ex/D*q-ez/D*.12]}}
 if(!b)return[x,z];const X=lerp(x/m,b[0],bw),Z=lerp(z/m,b[1],bw),l=Math.hypot(X,Z)||1;return[X/l*m,Z/l*m]}
function upSled(dt){const s=sled,[ix,iz]=state==='play'?dodge(...input()):[0,0],mag=Math.hypot(ix,iz),onIce=fAt(s.p.x,s.p.z)<0;s.ice=onIce;const dIce=fAt(s.d.x,s.d.z)<0;let want=0;
 const df=s.dv.x*Math.sin(s.da)+s.dv.z*Math.cos(s.da);
 if(mag>.05){const q=angd(s.da,Math.atan2(ix,iz)),tr=clamp(q*4,-2.9,2.9)*(.55+.45*clamp(df/4));s.turn=lerp(s.turn,tr,1-Math.exp(-dt*8));want=mag*(1-.35*sstep(1.1,2.9,Math.abs(q)))}else s.turn*=Math.exp(-dt*7);
 s.da+=s.turn*dt;s.boost=Math.max(0,s.boost-dt);const gx=Math.sin(s.da),gz=Math.cos(s.da),top=(dIce?8.6:7.5)*(s.boost>0?1.45:1)*want;const ox=s.v.x,oz=s.v.z;
 /* dogs: good grip */
 {let f=s.dv.x*gx+s.dv.z*gz,lx=s.dv.x-gx*f,lz=s.dv.z-gz*f;f+=(top-f)*(1-Math.exp(-dt*(top>f?(s.boost?4.5:2.6):2)));const g=Math.exp(-dt*9);s.dv.x=gx*f+lx*g;s.dv.z=gz*f+lz*g;s.d.x+=s.dv.x*dt;s.d.z+=s.dv.z*dt}
 /* sled: slippery, keeps sideways momentum */
 {const hx=Math.sin(s.a),hz=Math.cos(s.a);let f=s.v.x*hx+s.v.z*hz,lx=s.v.x-hx*f,lz=s.v.z-hz*f;if(!s.air){f*=Math.exp(-dt*(onIce?.35:.8)*(want?1:2.6));const g=Math.exp(-dt*(onIce?.95:2.5));lx*=g;lz*=g}s.slip=Math.hypot(lx,lz);s.v.x=hx*f+lx;s.v.z=hz*f+lz;s.p.x+=s.v.x*dt;s.p.z+=s.v.z*dt}
 /* rope: pulls when taut, shafts push back when too short */
 let rx=s.d.x-s.p.x,rz=s.d.z-s.p.z,rd=Math.hypot(rx,rz)||1;rx/=rd;rz/=rd;const rel=(s.dv.x-s.v.x)*rx+(s.dv.z-s.v.z)*rz,k=1-Math.exp(-dt*22);
 if(rd>ROPE){const e=rd-ROPE;s.p.x+=rx*e*k*.86;s.p.z+=rz*e*k*.86;s.d.x-=rx*e*k*.14;s.d.z-=rz*e*k*.14;const j=(Math.max(0,rel)+e*9)*k;s.v.x+=rx*j*.92;s.v.z+=rz*j*.92;s.dv.x-=rx*j*.07;s.dv.z-=rz*j*.07}
 else if(rd<ROPEMIN){const e=ROPEMIN-rd;s.p.x-=rx*e*k;s.p.z-=rz*e*k;const j=(Math.max(0,-rel)+e*5)*k;s.v.x-=rx*j;s.v.z-=rz*j}
 {const m=Math.max(3,Math.hypot(s.dv.x,s.dv.z)*1.2+1),q=Math.hypot(s.v.x,s.v.z);if(q>m){const e=lerp(q,m,1-Math.exp(-dt*7))/q;s.v.x*=e;s.v.z*=e}}
 s.tight=lerp(s.tight,clamp((rd-ROPEMIN)/(ROPE-ROPEMIN)),1-Math.exp(-dt*10));
 /* stop the sled from jackknifing past the dogs */
 {const j=angd(s.da,Math.atan2(rx,rz)),o=Math.abs(j)-1.3;if(o>0){const q=Math.sign(j)*o*26*dt;s.v.x+=rz*q*1.6;s.v.z-=rx*q*1.6}}
 /* sled nose follows the rope on a torsion spring with slight overshoot */
 {const q=angd(s.a,Math.atan2(rx,rz));s.av+=(q*70-s.av*10.5)*dt;s.a+=s.av*dt}
 const fx=Math.sin(s.a),fz=Math.cos(s.a);
 let hit=push(s.p,s.v,.78,1.3);push(s.d,s.dv,.62,1.05);
 {const r=Math.hypot(s.d.x,s.d.z),m=WR+1.5;if(r>m){s.d.x*=m/r;s.d.z*=m/r;const vn=(s.dv.x*s.d.x+s.dv.z*s.d.z)/m;if(vn>0){s.dv.x-=s.d.x/m*vn;s.dv.z-=s.d.z/m*vn}}}
 {const r=Math.hypot(s.p.x,s.p.z);if(r>WR){const k=(r-WR);s.p.x-=s.p.x/r*k;s.p.z-=s.p.z/r*k;const vn=(s.v.x*s.p.x+s.v.z*s.p.z)/r;if(vn>0){s.v.x-=s.p.x/r*vn*1.2;s.v.z-=s.p.z/r*vn*1.2}}}
 if(hit>2.4&&s.hit<=0){s.hit=.5;snd.bump();ripple(s.p.x+fx,s.p.z+fz,1.6);sparkle(V(s.p.x+fx*2,s.y+.4,s.p.z+fz*2),'#fff3c4',12,3.2);shake=Math.min(.6,hit*.07);for(let i=0;i<14;i++)parts.add(s.p.x+fx*.8,s.y+.5,s.p.z+fz*.8,R(-3,3),R(1,4),R(-3,3),.26,.7,SNOWC());if(hit>7&&stack.length>1)dropFrom(Math.max(1,stack.length-Math.ceil((hit-5)/2.8)))}s.hit-=dt;
 s.sp=Math.hypot(s.v.x,s.v.z);
 /* height, ramps and air time */
 const gy=surf(s.p.x,s.p.z)+rampAt(s.p.x,s.p.z);if(s.air){s.vy-=13*dt;s.y+=s.vy*dt;s.at+=dt;if(s.y<=gy){s.y=gy;s.air=false;snd.land();shake=.25;ripple(s.p.x,s.p.z,2);ring(s.p.x,s.p.z,'#ffffff',3);litter.blow(s.p.x,s.p.z,3.2,8);for(let i=0;i<22;i++){const a=i/22*TAU;parts.add(s.p.x,s.y+.1,s.p.z,Math.sin(a)*3.5,1.6,Math.cos(a)*3.5,.3,.7,SNOWC())}if(s.at>.35&&state==='play'){const b=5+stack.length*5;score+=b;popText(s.p.clone().setY(s.y+2.6),`Big air +${b}`,'#ffd04a');s.lv.x+=R(-1,1)*1.2;s.lv.z+=R(-1,1)*1.2;hudUp()}}}
 else{const vy=(gy-s.y)/dt;if(gy<s.y-.3&&s.sp>3){s.air=true;s.at=0;s.vy=2.2+s.sp*.42}else{s.y=lerp(s.y,gy,1-Math.exp(-dt*24));s.vy=vy}}
 s.p.y=s.y;
 /* tower: spring leaning with acceleration, slower and wider when taller */
 const n=stack.length,fa=1-Math.exp(-dt*9),ax=s.ax=lerp(s.ax,clamp((s.v.x-ox)/dt,-24,24),fa),az=s.az=lerp(s.az,clamp((s.v.z-oz)/dt,-24,24),fa),K=62/(1+n*.36),D=2.3+2/(1+n*.3);s.lv.x+=(-K*s.lean.x-D*s.lv.x-ax*.62)*dt;s.lv.z+=(-K*s.lean.z-D*s.lv.z-az*.62)*dt;s.lean.x+=s.lv.x*dt;s.lean.z+=s.lv.z*dt;
 const L=Math.hypot(s.lean.x,s.lean.z);if(L>1.35)s.lean.multiplyScalar(1.35/L);s.panic=n>2?sstep(.5,1.08,L):0;if(n>3&&L>1.12){s.over+=dt;if(s.over>.36)dropFrom(Math.max(1,Math.floor(n*.5)))}else s.over=Math.max(0,s.over-dt);
 /* visuals */
 const g=s.g,hx=surf(s.p.x+fx*1.1,s.p.z+fz*1.1)+rampAt(s.p.x+fx*1.1,s.p.z+fz*1.1),hb=surf(s.p.x-fx*1.1,s.p.z-fz*1.1)+rampAt(s.p.x-fx*1.1,s.p.z-fz*1.1);const pt=s.air?clamp(-s.vy*.06,-.35,.3):clamp(-Math.atan2(hx-hb,2.2),-.45,.45);s.pt=lerp(s.pt||0,pt,1-Math.exp(-dt*12));g.position.copy(s.p);g.rotation.set(s.pt,s.a,clamp((s.v.x*fz-s.v.z*fx)*.028,-.17,.17),'YXZ');
 s.dl=lerp(s.dl||0,clamp((s.v.x*fz-s.v.z*fx)*.07,-.34,.34),1-Math.exp(-dt*8));s.dr.rotation.set(.05+s.sp*.012,0,s.dl);s.dr.position.y=.46+Math.abs(Math.sin(tNow*7))*.02*clamp(s.sp);
 s.dist+=s.sp*dt;
 /* tracks and snow spray */
 if(!s.air&&s.sp>.15){const k=onIce?.62+clamp(s.slip/4)*.38:.9;for(const q of[-1,1]){const x=s.p.x+fz*q*.5-fx*.9,z=s.p.z-fx*q*.5-fz*.9;const o=s['w'+q];const mv=o?Math.hypot(o[0]-x,o[1]-z):9;if(mv>.3){if(mv<2)trail.seg(o[0],o[1],x,z,onIce?.17:.22,k,s.dist);s['w'+q]=[x,z]}
   if(Math.random()<dt*(6+s.sp*3+s.slip*14)*(s.sp>2?1:0)){const e=Math.sign(s.turn)||q;parts.add(x+R(-.1,.1),s.y+.08,z,s.v.x*.25+fz*e*s.slip*.6+R(-.8,.8),1+R(0,1.4)+s.slip*.35,s.v.z*.25-fx*e*s.slip*.6+R(-.8,.8),R(.13,.3),R(.4,.8),SNOWC(),{a:.9})}}}else{s.w1=s['w-1']=null}
 if(s.boost>0&&Math.random()<dt*50)parts.add(s.p.x-fx*1.4+R(-.4,.4),s.y+R(.1,.7),s.p.z-fz*1.4,R(-1,1),R(1,2.6),R(-1,1),.2,.6,C('#ffd24a'),{r:.4})
 /* dogs */
 const dsp=Math.hypot(s.dv.x,s.dv.z),run=lerp(s.run||0,clamp(dsp/4.5),1-Math.exp(-dt*7));s.run=run;let ri=0;
 for(const d of dogs){const lag=d.s*s.turn;d.a+=angd(d.a,s.da+s.turn*.1)*(1-Math.exp(-dt*(11+d.s)));const c=Math.cos(d.a),q=Math.sin(d.a),fw=clamp(-lag*.09,-.24,.24),x=s.d.x+c*d.s*.46+q*fw,z=s.d.z-q*d.s*.46+c*fw,gy=surf(x,z)+rampAt(x,z);d.p.set(x,gy>d.p.y?lerp(d.p.y,gy,1-Math.exp(-dt*16)):Math.max(gy,d.p.y-dt*5.5),z);
  d.ph+=dt*(4+dsp*1.45)*sstep(.02,.2,run);const S=Math.sin(d.ph),K=Math.cos(d.ph);d.o.position.copy(d.p);d.o.rotation.set(0,d.a,0);d.b.position.y=run*(.5+.5*Math.sin(d.ph*2-.6))*.11+Math.sin(tNow*2.6+d.s)*.01;d.b.rotation.set(run*K*.10,0,clamp(-s.turn*.075,-.2,.2)*run);
  /* trot: diagonal legs in phase, smooth sine */
  d.legs.forEach((l,i)=>{const h=d.ph+(i<2?0:.55)+((i===0||i===3)?0:Math.PI);l.rotation.x=run*Math.sin(h)*.72;l.position.y=.42+run*Math.max(0,Math.cos(h))*.07});
  const hy=clamp(s.turn*.16,-.42,.42)+(1-run)*Math.sin(tNow*.7+d.s*2)*.4;d.hy=lerp(d.hy||0,hy,1-Math.exp(-dt*7));d.head.rotation.set(-.08-run*K*.07,d.hy,(1-run)*Math.sin(tNow*1.1+d.s)*.07);d.tail.rotation.set(run*.35,0,Math.sin(tNow*(6+run*3)+d.s)*.3);
  /* curved rope: sags when slack, straightens when pulled, lags in a swing */
  const a=V(s.p.x+fx*1.66+fz*d.s*.1,s.y+.54,s.p.z+fz*1.66-fx*d.s*.1),e=V(x-q*.2,d.p.y+.8+d.b.position.y,z-c*.2),sl=1-s.tight,m=a.clone().lerp(e,.5);d.bx=lerp(d.bx||0,(s.v.x-s.dv.x)*.05,1-Math.exp(-dt*6));d.bz=lerp(d.bz||0,(s.v.z-s.dv.z)*.05,1-Math.exp(-dt*6));m.x+=clamp(d.bx,-.4,.4);m.z+=clamp(d.bz,-.4,.4);m.y-=.05+sl*.5;m.y=Math.max(m.y,.1);
  const N=10,B=u=>{const w=1-u;return V(a.x*w*w+2*m.x*w*u+e.x*u*u,a.y*w*w+2*m.y*w*u+e.y*u*u,a.z*w*w+2*m.z*w*u+e.z*u*u)};let p0=B(0);for(let i=1;i<=N;i++){const p1=B(i/N);ro.position.lerpVectors(p0,p1,.5);ro.scale.set(1,1,p0.distanceTo(p1)*1.12);ro.lookAt(p1);ro.updateMatrix();ropeI.setMatrixAt(ri++,ro.matrix);p0=p1}}
 ropeI.instanceMatrix.needsUpdate=true;
 U.sledP.value.copy(s.p)}
const slot=(i,o)=>{const k=Math.pow(i+.6,1.25)*.2;return o.set(sled.p.x+sled.lean.x*k,sled.y+BASE+i*STEP*(1-Math.min(.25,sled.lean.length()*.03*i)),sled.p.z+sled.lean.z*k)};
const tq=V();
function upPen(p,dt){p.t+=dt;p.sc=Math.min(1,(p.sc||0)+dt*3);let flap=0,wad=0,yaw=p.a,rx=0,rz=0;const D=Math.hypot(p.p.x-sled.p.x,p.p.z-sled.p.z);
 if(p.st==='idle'){p.cool-=dt;p.p.y=surf(p.p.x,p.p.z);const look=D<9?Math.atan2(sled.p.x-p.p.x,sled.p.z-p.p.z):Math.sin(p.t*.3+p.c*2)*.7;p.a+=angd(p.a,clamp(angd(0,look),-1.25,1.25))*(1-Math.exp(-dt*4));flap=D<7?.8+.5*Math.sin(p.t*11):.12+.1*Math.sin(p.t*2);const j=D<7?Math.abs(Math.sin(p.t*6))*.16:0;p.p.y+=j;rz=Math.sin(p.t*2.3)*.05;if((D<2.3||Math.hypot(p.p.x-sled.d.x,p.p.z-sled.d.z)<1.5)&&p.cool<=0&&state==='play'&&stack.length<16&&!sled.air)pickUp(p)}
 else if(p.st==='come'){if(p.t>0){const a=Math.atan2(sled.p.x-p.p.x,sled.p.z-p.p.z);p.a+=angd(p.a,a)*(1-Math.exp(-dt*7));const sp=clamp(p.t*5,0,6.2);for(const o of obstacles){const dx=p.p.x-o.x,dz=p.p.z-o.z,d=Math.hypot(dx,dz);if(d<o.r+.5){p.p.x+=dx/d*(o.r+.5-d);p.p.z+=dz/d*(o.r+.5-d)}}const ox=p.p.x,oz=p.p.z;p.p.x+=Math.sin(p.a)*sp*dt;p.p.z+=Math.cos(p.a)*sp*dt;trail.seg(ox,oz,p.p.x,p.p.z,.26,.6,p.t*sp);rx=1.25*sstep(0,.35,p.t);flap=1.2;if(Math.random()<dt*14)parts.add(p.p.x,p.p.y+.1,p.p.z,R(-1,1),R(.6,1.6),R(-1,1),.18,.5,SNOWC())}p.p.y=surf(p.p.x,p.p.z)+(rx?.22:0);yaw=p.a;if(D<2.15&&state==='play'&&stack.length<16)pickUp(p);else if(p.t>4)p.st='idle'}
 else if(p.st==='hop'){const i=stack.indexOf(p),u=clamp(p.t/.42);slot(i,tq);p.p.lerpVectors(p.h0,tq,u);p.p.y+=Math.sin(u*Math.PI)*(1.3+.12*i);yaw=p.a=lerp(p.a,0,u);flap=1.5;rz=0;p.roll=u*TAU;rx=-p.roll;if(u>=1){p.st='stack';p.sq=1;p.roll=0;rx=0;for(let k=0;k<8;k++){const a=k/8*TAU;parts.add(p.p.x,p.p.y+.1,p.p.z,Math.sin(a)*2,1,Math.cos(a)*2,.15,.4,WHITE)}}}
 else if(p.st==='stack'){const i=stack.indexOf(p);slot(i,tq);p.dropY=Math.max(0,(p.dropY||0)-dt*7);tq.y+=p.dropY;p.p.copy(tq);const tw=Math.sin(tNow*2.1+i*.9)*.05;yaw=lerp(.0,angd(0,sled.a)*.22,.8)+tw*2;rz=-sled.lean.x*.42+tw*.5;rx=sled.lean.z*.42;p.sq=(p.sq||0)*Math.exp(-dt*7);flap=.25+sled.panic*(1.2+.7*Math.sin(tNow*30+i))+(sled.air?1.6:0)}
 else if(p.st==='fall'){if(p.t<.02)p.gr=0;if(!p.gr){p.v.y-=13*dt;p.p.addScaledVector(p.v,dt);p.roll+=dt*9;rx=p.roll;flap=1.7;const gy=surf(p.p.x,p.p.z)+.2;if(p.p.y<gy&&p.v.y<0){p.p.y=gy;p.gr=1;p.gt=0;ripple(p.p.x,p.p.z,1.1);litter.blow(p.p.x,p.p.z,1.2,3);for(let i=0;i<9;i++)parts.add(p.p.x,gy,p.p.z,R(-2,2),R(1,3),R(-2,2),.24,.6,SNOWC())}}
  else{p.gt+=dt;const ox=p.p.x,oz=p.p.z;p.p.x+=p.v.x*dt;p.p.z+=p.v.z*dt;for(const o of obstacles){const dx=p.p.x-o.x,dz=p.p.z-o.z,d=Math.hypot(dx,dz);if(d<o.r+.45){p.p.x=o.x+dx/d*(o.r+.45);p.p.z=o.z+dz/d*(o.r+.45);p.v.x*=-.4;p.v.z*=-.4}}const r=Math.hypot(p.p.x,p.p.z);if(r>WR){p.p.x*=WR/r;p.p.z*=WR/r}const fr=Math.exp(-dt*(fAt(p.p.x,p.p.z)<0?.9:2.6));p.v.x*=fr;p.v.z*=fr;const sp=Math.hypot(p.v.x,p.v.z);trail.seg(ox,oz,p.p.x,p.p.z,.26,.55,p.gt*3);if(sp>.4)p.a+=angd(p.a,Math.atan2(p.v.x,p.v.z))*(1-Math.exp(-dt*8));rx=1.3*sstep(1.7,1.3,p.gt);p.p.y=surf(p.p.x,p.p.z)+.2*sstep(1.7,1.3,p.gt);flap=1.3;if(p.gt>1.75){p.st='idle';p.cool=.2;p.roll=0;p.t=0;snd.peep()}}yaw=p.a}
 else if(p.st==='home'){const h=p.home;if(p.t<.5){const u=p.t/.5;p.p.lerpVectors(p.h0,h.door,u);p.p.y+=Math.sin(u*Math.PI)*1.5;p.roll=u*TAU;rx=p.roll;flap=1.6;yaw=0}else{const u=clamp((p.t-.62)/.5);p.p.lerpVectors(h.door,h.in,u);yaw=h.a+Math.PI*sstep(0,.3,u);wad=1;flap=.7;p.p.y+=Math.abs(Math.sin(u*9))*.1;if(u>=1){h.sq=1;hearts(h.in.clone().add(V(0,2.2,0)),HATS[h.i],4);for(let k=0;k<3;k++)burst(h.in.clone().add(V(0,1.6,0)),HATS[h.i],4);p.st='away';p.t=0;p.g.visible=false}}}
 else if(p.st==='away'){if(p.t>3.5+p.c){spawnPen(p,15);p.g.visible=true}return}
 const g=p.g;g.position.copy(p.p);g.rotation.set(0,yaw,0);const s=p.sc*1.0,sq=(p.sq||0)*Math.sin(tNow*30)*.16;g.scale.set(s*(1-sq*.5),s*(1+sq),s*(1-sq*.5));p.b.rotation.set(rx,0,rz+wad*Math.sin(p.t*18)*.16);if(p.st==='hop'||p.st==='fall'&&!p.gr||p.st==='home'&&p.t<.5){p.b.position.y=.55-Math.cos(rx)*.55;p.b.position.z=-Math.sin(rx)*.55}else p.b.position.set(0,0,0);
 p.ft.forEach((f,i)=>{const l=rx>.5||p.st==='hop'||p.st==='home'&&p.t<.5;f.visible=!l;f.position.y=wad?Math.max(0,Math.sin(p.t*18+i*Math.PI))*.1:0});
 p.fl.forEach((f,i)=>{const q=i?1:-1;f.rotation.set(0,0,q*(.32+flap*1.05))})}
const camP=V(1,0,8),camT=V();let zoom=1,fade=1;
function upCam(dt,snap){const s=sled,asp=innerWidth/innerHeight,play=state==='play'||state==='pause',tall=clamp((stack.length-4)*.045,0,.42),base=(asp<.8?27.5:asp<1.2?25:23.5)*(1+tall);camT.set(lerp(s.p.x,s.d.x,.42)+s.dv.x*.2,s.y*.6+stack.length*.17,lerp(s.p.z,s.d.z,.42)+s.dv.z*.2);const k=snap?1:1-Math.exp(-dt*3.6);camP.lerp(camT,k);zoom=snap?base:lerp(zoom,base*(play?1:1.12),1-Math.exp(-dt*2));shake*=Math.exp(-dt*7);
 const pitch=.98+(T.sunI>3.5?-.03:0),sx=Math.sin(tNow*61)*shake*.5,sy=Math.cos(tNow*53)*shake*.5,sway=play?0:Math.sin(tNow*.12)*.12;cam.position.set(camP.x+sx+Math.sin(sway)*zoom*Math.cos(pitch),camP.y+Math.sin(pitch)*zoom,camP.z+sy+Math.cos(sway)*Math.cos(pitch)*zoom);cam.lookAt(camP.x+sx,camP.y,camP.z+sy-.3);cam.updateMatrixWorld();
 /* shadow camera follows the view, snapped to avoid shimmer */
 const tx=38/2048*8,cx=Math.round(camP.x/tx)*tx,cz=Math.round((camP.z-1.5)/tx)*tx;const d=U.sunD.value;sun.target.position.set(cx,0,cz);sun.position.set(cx+d.x*42,d.y*42,cz+d.z*42);flakes.uniforms.o.value.copy(camP)}
const arrows=HATS.map(c=>{const e=document.createElement('div');e.className='arr hide';e.innerHTML=`<svg viewBox="0 0 52 52"><path class="pt" d="M26 -2 41 18H11z" fill="#fff"/><circle cx="26" cy="29" r="19" fill="#fff"/><circle cx="26" cy="29" r="15" fill="${c}"/><path d="M17 34a9 9 0 0 1 18 0z" fill="#fff"/><path d="M23.500 34a2.500 2.500 0 0 1 5 0z" fill="${c}"/></svg>`;$('fx').before(e);return e});
function upArrows(){arrows.forEach((e,i)=>{const h=HOMES[i],on=state==='play'&&stack.some(p=>p.c===i);if(!on){e.classList.add('hide');return}const[x,y]=toScreen(V(h.x,2,h.z)),W=innerWidth,H=innerHeight;if(x>30&&x<W-30&&y>60&&y<H-60){e.classList.add('hide');return}
  const[sx,sy]=toScreen(sled.p),a=Math.atan2(h.x-sled.p.x,-(h.z-sled.p.z)),dx=Math.sin(a),dy=-Math.cos(a),k=Math.min(dx>0?(W-44-sx)/dx:dx<0?(40-sx)/dx:1e9,dy>0?(H-118-sy)/dy:dy<0?(100-sy)/dy:1e9);let X=sx+dx*k,Y=sy+dy*k;if(X<190&&Y>H-185)Y=H-185;if(X>W-130&&Y>H-140)Y=H-140;e.classList.remove('hide');e.style.transform=`translate(${X}px,${Y}px) `;e.querySelector('.pt').setAttribute('transform',`rotate(${a*57.3} 26 29)`)})}
let lastS=-1;
function update(dt){tNow+=dt;U.t.value=tNow;const play=state==='play';
 if(play&&mode==='day'){time-=dt;U.dusk.value=sstep(45,0,time);if(time<=0){time=0;finish()}}
 if(state!=='pause'){upSled(dt);for(const p of pens)upPen(p,dt);if(play)for(const h of homes){const d=Math.hypot(h.x-sled.p.x,h.z-sled.p.z);if(d<5.4||h.n)deliver(d<5.4?h:Object.assign(h,{}),dt)}
  if(play)for(const q of treats)if(q.on&&Math.hypot(q.x-sled.p.x,q.z-sled.p.z)<1.7){q.on=0;q.back=14;q.m.visible=false;sled.boost=2;score+=5;sparkle(q.m.position,'#ffc23d',26,4);ring(q.x,q.z,'#ffc23d',4);ripple(q.x,q.z,1.6);snd.yum();burst(q.m.position,'#ffb347',12);popText(q.m.position.clone(),'Speed boost!','#ffd04a');hudUp()}
  for(const s of seals){const n=Math.hypot(s.x-sled.p.x,s.z-sled.p.z)<4;if(n&&!s.near&&play)for(let i=0;i<14;i++)parts.add(s.x,.2,s.z,R(-2,2),R(2,4.5),R(-2,2),.2,.8,C(T.ice[0]));s.near=n}}
 for(const f of anim)f(tNow,dt);upVfx(dt,play);upMap(dt);parts.up(dt);for(const r of rings)if(r.l>0){r.l-=dt*1.7;const u=1-r.l;r.m.scale.setScalar(.3+r.r*(1-(1-u)**3));r.m.material.opacity=Math.max(0,r.l)*.9;if(r.l<=0)r.m.visible=false}
 if(play&&whCd>0){whCd=Math.max(0,whCd-dt);document.querySelector('#whistle s').style.transform=`scaleY(${1-whCd/7})`}
 trail.flush(dt);upCam(dt);upArrows();fade=lerp(fade,play?0:state==='pause'?.7:.32,1-Math.exp(-dt*5));const o=post.out.uniforms;o.fade.value=fade;o.dk.value=U.dusk.value*(T.night?0:.62);
 const S=Math.ceil(time);if(S!==lastS){lastS=S;$('tm').textContent=mode==='zen'?'Free':`${S/60|0}:${String(S%60).padStart(2,'0')}`;$('hand').setAttribute('transform',`rotate(${(1-time/180)*360} 18 18)`);$('clock').classList.toggle('low',play&&mode==='day'&&S<=15)}
 snd.up(sled.sp,sled.ice,sled.air,play)}

/* --- interface --- */
const show=(id,on)=>$(id).classList.toggle('hide',!on);
function start(m){snd.init();snd.click();mode=m;reset();state='play';lastS=-1;show('title',0);show('end',0);show('pause',0);show('hud',1);show('whistle',1);show('map',1);clearTimeout(toastT);$('toast').className='';hint('Get close to pick up a penguin');hudUp();setTimeout(()=>snd.bark(),250);document.activeElement?.blur()}
function pause(on){state=on?'pause':'play';show('pause',on);if(on)$('resume').focus()}
function finish(){state='end';snd.end();$('toast').className='';show('pause',0);show('hud',0);show('whistle',0);show('map',0);show('hintk',0);const rec=score>(best[mode+'S']||0)&&score>0;best[mode+'S']=Math.max(best[mode+'S']||0,score);best.tall=Math.max(best.tall||0,stats.tall);saveBest();$('endt').textContent=mode==='day'?'Day\'s over!':'Time for a rest!';$('ende').textContent=stats.n?`${stats.n} penguin${stats.n===1?' is':'s are'} sipping cocoa at home`:'Bring a few penguins home next time';$('e1').textContent=stats.n;$('e2').textContent=stats.tall;$('e3').textContent=stats.chain;$('e4').textContent=score;show('rec',rec);show('end',1);$('again').focus()}
function toTitle(){state='title';show('end',0);show('title',1);reset();U.dusk.value=0}
function doMute(){const m=snd.mute();document.querySelector('#mute .w').setAttribute('d',m?'M16.500 9.500l5 5M21.500 9.500l-5 5':'M16.500 9q2 3 0 6M19 6.500q4 5.500 0 11')}
function setTheme(th){theme=th;buildWorld(th);buildActors();const u=post.out.uniforms;u.bl.value=T.bloom;u.vg.value=T.vig;u.st.value=T.sat;u.rayc.value.set(T.sun).multiplyScalar({paper:.05,morning:.13,dusk:.12,aurora:.07}[T.id]);flakes.uniforms.c.value.set(T.flake).multiplyScalar(T.night?1.4:1);flakes.uniforms.a.value=T.flakes;reset();upCam(0,1);
 document.querySelectorAll('#worlds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===th.id));saveBest()}
$('worlds').innerHTML=THEMES.map(t=>`<button data-id="${t.id}" id="w-${t.id}">${THUMBS[t.id]?`<img alt="" src="${THUMBS[t.id]}">`:`<div class="ph" style="background:linear-gradient(135deg,${t.ice[0]},${t.ice[2]})"></div>`}<b>${t.name}</b><span>${t.sub}</span></button>`).join('');
$('worlds').onclick=e=>{const b=e.target.closest('button');if(!b)return;snd.init();snd.click();const th=THEMES.find(t=>t.id===b.dataset.id);if(th!==theme){show('load',1);$('load').style.opacity=1;$('loadt').textContent='Building '+th.name+'…';setTimeout(()=>{setTheme(th);ready()},60)}};
$('day').onclick=()=>start('day');$('zen').onclick=()=>start('zen');$('again').onclick=()=>start(mode);$('home').onclick=toTitle;$('resume').onclick=()=>pause(false);$('finish').onclick=finish;$('pauseb').onclick=()=>pause(true);$('mute').onclick=doMute;$('whistle').onclick=e=>{whistle();e.currentTarget.blur()};
function ready(){update(.016);post.render();$('load').style.opacity=0;setTimeout(()=>show('load',0),500)}

/* --- loop, lowers resolution on slow machines --- */
let dpr=Math.min(window.devicePixelRatio||1,1.5);
function resize(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(dpr);ren.setSize(w,h,false);const W=Math.max(16,Math.floor(w*dpr)),H=Math.max(16,Math.floor(h*dpr));post.size(W,H);cam.aspect=w/h;cam.updateProjectionMatrix();const ph=H/(2*Math.tan(cam.fov*Math.PI/360));parts.m.uniforms.h.value=flakes.uniforms.h.value=ph}
addEventListener('resize',resize);
let sm=.0167,last=0,acc=0,cnt=0;
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(raw<=0)return;sm=lerp(sm,Math.min(raw,.05),raw>.05?1:.25);const dt=sm;const n=dt>.026?2:1;for(let i=0;i<n;i++)update(dt/n);post.render();
 if(raw<.2){acc+=raw;if(++cnt>=70){const a=acc/cnt;if(a>.0195&&dpr>.75){dpr=Math.max(.75,dpr*.85);resize()}acc=cnt=0}}}
clearTimeout(window.__lt);
for(let i=0;i<20;i++)pens.push({c:i%4,p:V(),v:V(),st:'idle',t:0,a:0,sc:0});
let first=THEMES[0];try{first=THEMES.find(t=>t.id===localStorage.getItem('ccx-theme'))||first}catch{}
resize();setTheme(first);state='title';show('title',1);ready();
if(window.__test)window.G={update,post,setTheme,THEMES,start,sled,stack,pens,homes,keys,cam,pickUp,hop,slot,finish,toTitle,obstacles,ren,scene,set time(v){time=v},get score(){return score},get state(){return state},get stats(){return stats},camP,upCam,whistle,dropFrom,firework,sparkle,hearts,HATS,ripple,beams};else requestAnimationFrame(loop);
