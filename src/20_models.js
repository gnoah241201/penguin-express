
const LOWP=false;

/* ---------- 5. MODEL ---------- */
function penguinGeo(hat){const N='#26344f',N2='#31456a',W='#ffffff',O='#ff962b',K='#141c2c',l=[];
 l.push(part(sph(1,28),N,[0,.54,0],[0,0,0],[.47,.53,.43],'#1c2740'),part(sph(1,24),W,[0,.49,.13],[-.1,0,0],[.385,.44,.345],'#d9e6f5'));
 const h=[];h.push(part(sph(.375,26),N2,[0,0,0]),part(sph(.205,18),W,[-.125,-.015,.2],[0,0,0],[1,1.12,.95]),part(sph(.205,18),W,[.125,-.015,.2],[0,0,0],[1,1.12,.95]),part(sph(.2,16),W,[0,-.13,.19]),
  part(cone(.095,.22,12),O,[0,-.07,.44],[1.62,0,0],[1.25,1,.75]));
 for(const s of[-1,1])h.push(part(sph(.078,14),K,[s*.155,.035,.355],[0,0,0],[.95,1.15,.7]),part(sph(.03,8),W,[s*.155+.022,.075,.405]),part(sph(.055,10),'#ff9f9a',[s*.235,-.085,.315],[0,0,0],[1,.7,.5]));
 for(const s of[-1,1])h.push(part(sph(.13,14),hat,[s*.37,.0,.03],[0,0,0],[.75,1.1,1]));
 /* beanie */
 h.push(part(new THREE.SphereGeometry(.395,LOWP?8:24,LOWP?3:12,0,TAU,0,Math.PI*.46),hat,[0,.06,-.035],[-.3,0,0],[1,1.12,1],C(hat).offsetHSL(0,0,-.07)));
 const rib=LOWP?10:18;for(let i=0;i<rib;i++){const a=i/rib*TAU;h.push(part(sph(.062,8),i%2?C(hat).lerp(C('#fff'),.34):hat,[Math.sin(a)*.375,.1-Math.cos(a)*.11,Math.cos(a)*.36-.055],[-.3,a,0],[1.15,1.25,.9]))}
 h.push(part(sph(.125,14),'#fff6ea',[0,.5,-.17],[0,0,0],1,'#e8dccb'));
 l.push(xf(merge(h),[0,1.0,.03],[-.34,0,0]));
 l.push(part(tor(.315,.105,22),hat,[0,.775,.03],[Math.PI/2-.08,0,0],[1.08,1,1]),part(box(.16,.3,.07,.03),hat,[.2,.62,.35],[-.25,.3,.16]),part(box(.165,.05,.075,.02),'#ffffff',[.215,.52,.385],[-.25,.3,.16]));
 l.push(part(cone(.13,.22,8),N,[0,.17,-.38],[-2.1,0,0],[1,1,.6]));
 return merge(l)}
const flipGeo=()=>merge([part(sph(.085,12),'#ffffff',[0,-.4,.02],[0,0,0],[.9,1.1,1.25]),part(sph(1,16),'#26344f',[0,-.2,0],[0,0,0],[.075,.27,.15],'#3a5078')]);
const footGeo=()=>merge([part(sph(1,14),'#ff962b',[0,.05,.07],[0,0,0],[.13,.055,.19]),...[-1,0,1].map(i=>part(sph(.045,8),'#ffb050',[i*.075,.05,.235]))]);

function dogGeo(a,b){const K='#1b2233',o={};
 o.body=merge([part(sph(1,24),a,[0,0,0],[0,0,0],[.27,.27,.52],b),part(sph(1,20),b,[0,-.03,.3],[0,0,0],[.255,.28,.28]),part(sph(1,18),a,[0,.05,-.28],[0,0,0],[.25,.24,.27],b),
  part(tor(.265,.045,20),'#e2433b',[0,.0,.16],[0,0,0],[1.02,1.05,1]),part(tor(.262,.032,20),'#ffc83d',[0,0,.02],[0,0,0],[1.02,1.04,1]),part(sph(.05,10),'#ffd45e',[0,.29,.16])]);
 const h=[part(sph(.255,22),a,[0,0,0],[0,0,0],[1,.94,.95]),part(sph(1,18),b,[0,-.06,.1],[0,0,0],[.22,.17,.2]),part(sph(1,16),b,[0,-.07,.25],[0,0,0],[.115,.095,.15]),part(sph(.05,10),K,[0,-.03,.395],[0,0,0],[1.15,.85,.8]),
  part(sph(1,8),'#ff7d86',[0,-.155,.3],[.3,0,0],[.05,.03,.09])];
 for(const s of[-1,1])h.push(part(cone(.1,.24,10),a,[s*.15,.25,-.03],[-.12,0,-s*.2],[1,1,.6]),part(cone(.06,.15,8),'#f5b7b0',[s*.15,.235,.01],[-.12,0,-s*.2],[1,1,.5]),part(sph(.075,10),b,[s*.105,.105,.185],[0,0,0],[1,.7,.6]),part(sph(.042,10),K,[s*.115,.035,.232]),part(sph(.015,6),'#fff',[s*.115+.012,.052,.27]));
 o.head=merge(h);o.leg=merge([part(cyl(.07,.06,.32,12),a,[0,-.15,0],[0,0,0],1,b),part(sph(.075,10),b,[0,-.31,.03],[0,0,0],[1,.65,1.3])]);
 o.tail=merge([part(tube([[0,0,0],[0,.18,-.14],[0,.36,-.06],[0,.36,.1]],.082,14),a),part(sph(.095,12),b,[0,.345,.12])]);return o}

function sledGeo(){const w=T.wood,w2=C(T.wood).lerp(C('#fff3d8'),.32),red=T.sled,G='#ffc94d',l=[];
 for(const s of[-1,1]){l.push(part(tube([[s*.5,.07,-1.35],[s*.5,.07,0],[s*.5,.08,1.05],[s*.5,.26,1.5],[s*.49,.58,1.6],[s*.46,.72,1.4]],.052,30),red),part(tube([[s*.52,.44,-1.2],[s*.54,.46,0],[s*.5,.5,.95],[s*.47,.7,1.38]],.045,20),red),
  part(sph(.085,12),G,[s*.46,.73,1.37]));for(const z of[-1,-.2,.65])l.push(part(cyl(.036,.036,.36,8),G,[s*.505,.25,z]))
  l.push(part(tube([[s*.5,.42,-1.18],[s*.5,.95,-1.38],[s*.46,1.2,-1.42]],.042,12),w))}
 l.push(part(tube([[-.46,1.2,-1.42],[0,1.27,-1.45],[.46,1.2,-1.42]],.05,12),red));
 for(let i=0;i<5;i++)l.push(part(box(.185,.075,2.15,.025),i%2?w:w2,[(i-2)*.2,.43,-.12],[0,0,0],1));
 for(const z of[-.95,.75])l.push(part(box(1.12,.06,.15,.025),C(w).multiplyScalar(.75),[0,.375,z]));
 l.push(part(box(.9,.1,1.0,.05),'#f7efe0',[0,.505,.2]),part(box(.92,.105,.12,.04),red,[0,.507,.45]),part(box(.92,.105,.12,.04),red,[0,.507,-.05]));
 l.push(part(tube([[-.47,.5,1.42],[0,.62,1.72],[.47,.5,1.42]],.05,12),red));
 l.push(part(cyl(.035,.035,.34,8),'#3b3f4f',[0,.8,1.63]),part(cyl(.11,.13,.05,10),'#3b3f4f',[0,.92,1.63]),part(cone(.14,.12,8),'#3b3f4f',[0,1.22,1.63]));
 return merge(l)}
function driverGeo(){const F='#fff7ea',P=T.driver,K='#1c2233',l=[];
 l.push(part(cyl(.27,.38,.62,20),P,[0,.42,0],[0,0,0],1,C(P).multiplyScalar(.72)),part(sph(.275,18),P,[0,.72,0]),part(tor(.37,.075,22),F,[0,.14,0],[Math.PI/2,0,0]),part(box(.07,.52,.05,.02),F,[0,.46,.31],[-.16,0,0]),part(sph(.13,12),'#4a3528',[-.15,.06,.08],[0,0,0],[1,.8,1.4]),part(sph(.13,12),'#4a3528',[.15,.06,.08],[0,0,0],[1,.8,1.4]));
 for(const s of[-1,1])l.push(part(tube([[s*.24,.74,.02],[s*.4,.6,.2],[s*.33,.62,.46]],.095,12),P),part(sph(.11,12),'#d94a3d',[s*.33,.62,.5]));
 /* polar bear */
 l.push(part(sph(.31,24),'#fffdf8',[0,1.03,.03],[0,0,0],[1,.95,.95]),part(sph(1,16),'#fff',[0,.97,.29],[0,0,0],[.15,.115,.13]),part(sph(.05,10),K,[0,1.02,.415],[0,0,0],[1.2,.8,.7]));
 for(const s of[-1,1])l.push(part(sph(.036,8),K,[s*.125,1.09,.305]),part(sph(.05,8),'#ffb7ae',[s*.2,.99,.25],[0,0,0],[1,.6,.5]),part(sph(.1,12),'#fffdf8',[s*.27,1.24,-.02],[0,0,0],[1,1,.6]));
 /* wide fur hat: reads clearly from above */
 l.push(part(tor(.31,.115,26),F,[0,1.2,-.02],[Math.PI/2-.16,0,0],[1.08,1.08,1],'#e9dcc6'),part(sph(1,22),'#d94a3d',[0,1.24,-.03],[-.16,0,0],[.31,.26,.31],'#b93429'),part(sph(.09,12),F,[0,1.5,-.08]),part(box(.13,.13,.05,.03),'#ffc94d',[0,1.27,.31],[-.3,0,0]));
 l.push(part(tor(.24,.08,20),'#3aa6a0',[0,.79,.02],[Math.PI/2,0,0]));return merge(l)}

function iglooGeo(col){const l=[],r=2.15,rows=LOWP?5:6,snow=C(T.snow);
 l.push(part(new THREE.SphereGeometry(r*.93,seg(30),seg(14),0,TAU,0,Math.PI/2),C(T.shade).multiplyScalar(.7)));
 for(let k=0;k<rows;k++){const e0=k/rows*Math.PI*.42,e=e0+.5/rows*Math.PI*.42,n=Math.max(6,Math.round(13*Math.cos(e)));for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*TAU;let d=Math.abs(angd(a,0));if(k<2&&d<.4)continue;
   const w=TAU*r*Math.cos(e)/n*.94,h=r*Math.PI*.42/rows*.93,t=h2(i,k,3),c=snow.clone().lerp(C(T.shade),t*.5);if(LOWP&&t>.8)c.copy(C(T.rock));
   l.push(part(box(w,h,.36,.11),c,[Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r,Math.cos(a)*Math.cos(e)*r],[-e,a,0,'YXZ']))}}
 /* arched door */
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){const a=(i/6-.5)*Math.PI*.98;l.push(part(box(.42,.33,.5,.1),snow.clone().lerp(C(j?col:T.shade),j?(i%2?.75:0):.25),[Math.sin(a)*.8,Math.cos(a)*.86+.08,r+.02+j*.48],[0,0,-a]))}
 /* giant beanie matching the penguin hats */
 const y=1.52;l.push(part(new THREE.SphereGeometry(1.36,seg(34),seg(16),0,TAU,0,Math.PI*.5),col,[0,y,0],[0,0,0],[1,1.0,1],C(col).multiplyScalar(.8)));
 const m=LOWP?14:26;for(let i=0;i<m;i++){const a=i/m*TAU;l.push(part(sph(.2,12),C(col).lerp(C('#fff'),i%2?.78:.6),[Math.sin(a)*1.4,y+.03,Math.cos(a)*1.4],[0,a,0],[.92,1.35,.8]))}
 for(let i=0;i<12;i++){const a=i/12*TAU;l.push(part(box(.16,.16,.09,.04),'#ffffff',[Math.sin(a)*1.19,y+.73,Math.cos(a)*1.19],[-.6,a,Math.PI/4]))}
 l.push(part(sph(.42,20),'#fff8ee',[0,y+1.55,0],[0,0,0],1,'#e2d8cc'));
 return merge(l)}

function pineGeo(c,big){const l=[],n=big?6:4,H=big?5.6:3,s=C(T.snow);l.push(part(cyl(.14*H/3,.19*H/3,.7,10),T.wood,[0,.3,0]));
 for(let k=0;k<n;k++){const t=k/n,r=(1.05-t*.74)*H/3*(LOWP?1.12:1),h=H/n*(LOWP?1.0:1.25),y=.5+t*(H-.35),N=LOWP?20:36,g=new THREE.ConeGeometry(r,h,N,LOWP?1:5),p=g.attributes.position,K=[],q=new THREE.Color(),cc=C(c).lerp(C(big?'#1c8a5a':c),.5);
  for(let i=0;i<p.count;i++){const x=p.getX(i),yy=p.getY(i),z=p.getZ(i),u=.5-yy/h,a=Math.atan2(x,z),rr=Math.hypot(x,z);let m=1;if(LOWP)m=Math.round(a/TAU*N)%2?1:.8;else{m=1+.045*Math.sin(a*7+k*2.1)*u;p.setY(i,yy-.16*h*u*u*(1+.18*Math.sin(a*7+k*2.1)))}
   if(rr>1e-4&&u>.02){p.setX(i,x*m);p.setZ(i,z*m)}}
  let gg=g.toNonIndexed();if(!LOWP){g.computeVertexNormals();gg=g.toNonIndexed()}const P=gg.attributes.position;
  for(let i=0;i<P.count;i++){const rr=Math.hypot(P.getX(i),P.getZ(i))/r,a=Math.atan2(P.getX(i),P.getZ(i));const w=LOWP?0:sstep(.62,.80,rr+.03*Math.sin(a*7+k*2.1+1));q.copy(cc).multiplyScalar(LOWP?(.62+.62*rr)*(1-(k%2)*.1):.82+.4*rr).lerp(s,w*.96);K.push(q.r,q.g,q.b)}
  gg.setAttribute('color',new THREE.Float32BufferAttribute(K,3));gg.translate(0,y+h*.4,0);gg.rotateY(k*1.3);l.push(gg);
  if(LOWP)l.push(part(new THREE.ConeGeometry(r*.42,h*.42,10),s,[0,y+h*.72,0]))}
 return merge(l)}
function rockGeo(sd,c){const g=new THREE.IcosahedronGeometry(1,LOWP?1:9),p=g.attributes.position,v=V(),m=new Map();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.toArray().map(x=>x.toFixed(3)).join();if(LOWP){if(!m.has(k)){const q=.8+h2(m.size,sd,6)*.38;m.set(k,q)}v.multiplyScalar(m.get(k))}else{const d=.74+fbm(v.x*1.3+sd*9+20,v.z*1.3+v.y*1.1+20,3)*.55;v.multiplyScalar(d);v.y=Math.min(v.y,.55+.16*v.y)}
  v.y=Math.max(v.y*.72,-.3);p.setXYZ(i,v.x,v.y,v.z)}
 if(!LOWP){/* weld normals */const acc=new Map(),n=[];g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>x.toFixed(3)).join();n.push(k);const a=acc.get(k)||acc.set(k,V()).get(k);a.x+=N.getX(i);a.y+=N.getY(i);a.z+=N.getZ(i)}
  for(let i=0;i<p.count;i++){const a=acc.get(n[i]).clone().normalize();N.setXYZ(i,a.x,a.y,a.z)}return merge([part(g,c,[0,0,0],[0,0,0],1,C(c).multiplyScalar(.55))])}
 return merge([part(g,c),...stitch(g,C(c).multiplyScalar(.32),.042,.15)])}
function crystalGeo(){const l=[],a=C(T.ice[0]).lerp(C('#fff'),.45),b=T.ice[1];for(let i=0;i<6;i++){const h=i?R(.6,1.2):1.9,an=i/5*TAU,r=i?.42:0,t=i?.38:.05;const g=new THREE.CylinderGeometry(.0,.24,h*.35,6);const q=new THREE.CylinderGeometry(.24,.17,h,6);
  const m=new THREE.Euler(Math.cos(an)*t,0,-Math.sin(an)*t),grp=[part(q,a,[0,h/2,0],[0,0,0],1,b),part(g,'#ffffff',[0,h*1.175,0],[0,0,0],1,a)];for(const x of grp){x.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(m));x.translate(Math.sin(an)*r,-.05,Math.cos(an)*r);const nn=x;nn.computeVertexNormals();l.push(nn)}}return merge(l)}
function snowmanGeo(){const s=T.snow,l=[part(sph(.62,24),s,[0,.5,0],[0,0,0],1,T.shade),part(sph(.45,22),s,[0,1.25,0],[0,0,0],1,T.shade),part(sph(.33,20),s,[0,1.84,0]),part(cone(.06,.34,10),'#ff8a2b',[0,1.82,.45],[1.57,0,0]),part(tor(.33,.09,20),'#2f8fe8',[0,1.58,0],[1.57,0,0]),part(box(.17,.42,.08,.03),'#2f8fe8',[.2,1.36,.38],[-.2,.3,.1]),part(cyl(.27,.3,.34,18),'#2c3348',[0,2.24,-.05],[-.15,0,0]),part(cyl(.45,.45,.05,20),'#2c3348',[0,2.09,-.02],[-.15,0,0]),part(cyl(.302,.302,.09,18),'#e2513f',[0,2.15,-.03],[-.15,0,0])];
 for(const x of[-1,1])l.push(part(sph(.043,8),'#1c2233',[x*.12,1.92,.3]),part(tube([[x*.4,1.3,0],[x*.8,1.55,.05],[x*1.05,1.85,.1]],.035,8),'#7a4e2e'),part(tube([[x*.8,1.55,.05],[x*1.02,1.56,.1]],.025,4),'#7a4e2e'));for(const y of[1.15,1.35])l.push(part(sph(.05,8),'#1c2233',[0,y,.45]));return merge(l)}
const lampGeo=()=>merge([part(cyl(.07,.1,2.2,10),'#59443a',[0,1.05,0]),part(tube([[0,2.1,0],[0,2.36,.15],[0,2.36,.5]],.05,10),'#59443a'),part(cone(.27,.2,8),'#d94a3d',[0,2.2,.5]),part(cyl(.17,.17,.05,8),'#59443a',[0,1.72,.5]),part(sph(.2,10),T.snow,[0,2.42,.2],[0,0,0],[.8,.4,1.6])]);
function fishGeo(c,b){return merge([part(sph(1,16),c,[0,0,0],[0,0,0],[.13,.17,.36],b),part(cone(.17,.3,8),c,[0,0,-.42],[1.57,0,0],[.35,1,1]),part(cone(.1,.2,6),c,[0,.18,-.03],[-.5,0,0],[.3,1,1]),part(sph(.035,8),'#1c2233',[.095,.05,.2]),part(sph(.035,8),'#1c2233',[-.095,.05,.2])])}
const starGeo=()=>{const l=[];for(let i=0;i<5;i++){const a=i/5*TAU;l.push(part(cone(.13,.5,8),'#ff7d5e',[Math.sin(a)*.22,.04,Math.cos(a)*.22],[1.57,0,-a,'YXZ'],[1,1,.45]))}l.forEach((g,i)=>{});return merge(l)};
const weedGeo=()=>{const l=[];for(let i=0;i<6;i++){const a=i*1.2,h=R(.7,1.5);l.push(part(tube([[Math.sin(a)*.12,0,Math.cos(a)*.12],[Math.sin(a)*.25,h*.5,Math.cos(a)*.25],[Math.sin(a)*.18,h,Math.cos(a)*.18]],.055,8),T.night?'#5fe0c0':'#3fa07c',[0,0,0],[0,0,0],1,'#1d5f63'))}return merge(l)};
const coralGeo=()=>{const l=[];for(let i=0;i<7;i++){const a=i*2.4,r=.09*i,h=R(.35,.8);l.push(part(cyl(.12,.09,h,12),T.night?'#e07ae8':'#ff9d8a',[Math.sin(a)*r,h/2,Math.cos(a)*r],[Math.cos(a)*.25,0,-Math.sin(a)*.25],1,'#b9558a'),part(cyl(.075,.075,.03,10),'#7a3560',[Math.sin(a)*(r+h*.24),h*.98,Math.cos(a)*(r+h*.24)],[Math.cos(a)*.25,0,-Math.sin(a)*.25]))}return merge(l)};
function giftGeo(c,b){return merge([part(box(.8,.62,.8,.06),c,[0,.31,0]),part(box(.86,.16,.86,.05),C(c).lerp(C('#fff'),.15),[0,.62,0]),part(box(.15,.73,.88,.03),b,[0,.355,0]),part(box(.88,.73,.15,.03),b,[0,.355,0]),part(tor(.14,.05,14),b,[.14,.8,0],[0,0,.5]),part(tor(.14,.05,14),b,[-.14,.8,0],[0,0,-.5])])}
function rampGeo(){const l=[],s=C(T.snow),r=RAMPS[0],sh=new THREE.Shape();sh.moveTo(-r.L/2,-.5);sh.lineTo(r.L/2,-.5);sh.lineTo(r.L/2,r.H);sh.lineTo(-r.L/2,0);const g=new THREE.ExtrudeGeometry(sh,{depth:r.W-.1,bevelEnabled:!LOWP,bevelSize:.07,bevelThickness:.07,bevelSegments:3});g.deleteAttribute('uv');g.translate(0,0,-r.W/2+.05);g.rotateY(-Math.PI/2);l.push(part(g,LOWP?T.rock:C(T.ice[0]).lerp(s,.6),[0,0,0],[0,0,0],1,LOWP?undefined:T.ice[1]));
 const sl=Math.atan2(r.H,r.L);for(let i=0;i<3;i++)for(const x of[-1,1])l.push(part(box(.26,.05,.95,.02),'#ff6a3d',[x*.32,.03+(.24+i*.27)*r.H+(LOWP?.02:.08),-r.L/2+(.24+i*.27)*r.L],[-sl,-x*.85,0,'XYZ']));
 for(const x of[-1,1]){l.push(part(cyl(.045,.045,1.5,8),'#fff',[x*(r.W/2+.12),r.H+.2,r.L/2-.1]),part(cone(.24,.55,3),'#ff6a3d',[x*(r.W/2+.12)+.24,r.H+.75,r.L/2-.1],[0,0,-1.57],[1,1,.2]))}return merge(l)}
function sealGeo(){const c=LOWP?'#8b93ad':'#76839f',l=[part(sph(1,24),c,[0,.1,0],[0,0,0],[.42,.6,.4],'#5a6684'),part(sph(.34,22),c,[0,.62,.06]),part(sph(.13,14),'#dfe6f2',[-.09,.54,.33]),part(sph(.13,14),'#dfe6f2',[.09,.54,.33]),part(sph(.06,10),'#1c2233',[0,.62,.42],[0,0,0],[1.2,.8,.7])];for(const s of[-1,1])l.push(part(sph(.07,12),'#141a28',[s*.16,.73,.3]),part(sph(.024,6),'#fff',[s*.16+.02,.76,.36]));return merge(l)}
const holeGeo=()=>{const l=[];for(let i=0;i<14;i++){const a=i/14*TAU;l.push(part(sph(R(.2,.32),12),T.snow,[Math.sin(a)*1.05,.02,Math.cos(a)*1.05],[0,a,0],[1.2,.7,.9],T.shade))}return merge(l)};

/* iceberg: rounded block, snowy top, blue sides, white skirt */
function bergGeo(sd){const l=[],lump=(sx,sy,sz,x,z,q)=>{const g=new THREE.SphereGeometry(1,64,40),p=g.attributes.position,v=V(),m=new Map(),ks=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const e=6.5,n=Math.pow(Math.abs(v.x)**e+Math.abs(v.y)**e+Math.abs(v.z)**e,1/e);v.divideScalar(n);const w=.9+.22*(fbm(v.x*.8+q*7+20,v.z*.8+v.y*.4+20,2)-.5)*2,t=1-.2*Math.max(0,v.y);p.setXYZ(i,v.x*w*t*sx,v.y*sy+(v.x*.20-v.z*.12)*sy*(v.y>0?1:0)*v.y,v.z*w*t*sz)}
  g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(a=>a.toFixed(3)).join();ks.push(k);const a=m.get(k)||m.set(k,V()).get(k);a.x+=N.getX(i);a.y+=N.getY(i);a.z+=N.getZ(i)}for(let i=0;i<p.count;i++){const a=m.get(ks[i]).clone().normalize();N.setXYZ(i,a.x,a.y,a.z)}
  l.push(part(g,C(T.ice[0]).lerp(C('#fff'),.6),[x,sy*.6,z],[0,q*2.1,0],1,C(T.night?'#2fa8e8':T.ice[2]).lerp(C(T.night?'#2fa8e8':T.ice[3]),.45)))};
 lump(.8,.92,.7,-.05,-.08,sd);lump(.46,.55,.42,.62,.4,sd+.4);lump(.3,.34,.3,-.62,.5,sd+.9);
 for(let i=0;i<16;i++){const a=i/16*TAU;l.push(part(sph(.26,14),'#ffffff',[Math.sin(a)*.98+.12,.0,Math.cos(a)*.86+.07],[0,a,0],[1.35,.42,1],T.shade))}return merge(l)}
