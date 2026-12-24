
/* ---------- 8. AUDIO synthesised with Web Audio ---------- */
const snd=(()=>{let x,mst,gl,gf,ice,icef,muted=false,nb,rev,mt=0,mi=0;
 const init=()=>{if(x){x.resume();return}try{x=new(window.AudioContext||window.webkitAudioContext)()}catch{return}mst=x.createGain();mst.gain.value=muted?0:.75;const cp=x.createDynamicsCompressor();mst.connect(cp);cp.connect(x.destination);
  nb=x.createBuffer(1,x.sampleRate*2,x.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=x.createBuffer(2,x.sampleRate*1.8,x.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3)}rev=x.createConvolver();rev.buffer=ir;const rg=x.createGain();rg.gain.value=.3;rev.connect(rg);rg.connect(mst);
  const loop=(t,f,q)=>{const s=x.createBufferSource();s.buffer=nb;s.loop=true;const b=x.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;const g=x.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(mst);s.start();return[g,b]};
  [gl,gf]=loop('lowpass',500,.5);[ice,icef]=loop('bandpass',2600,1.2);const[w]=loop('lowpass',260,1);w.gain.value=.07;mt=x.currentTime+.3};
 const tone=(f,t,d,v,ty='sine',f2,wet=0)=>{if(!x)return;t+=x.currentTime;const o=x.createOscillator(),g=x.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(mst);if(wet)g.connect(rev);o.start(t);o.stop(t+d+.02)};
 const nz=(t,d,v,f,ty='bandpass',f2)=>{if(!x)return;t+=x.currentTime;const s=x.createBufferSource();s.buffer=nb;const b=x.createBiquadFilter();b.type=ty;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);const g=x.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(b);b.connect(g);g.connect(mst);s.start(t,Math.random());s.stop(t+d)};
 const PEN=[0,2,4,7,9,12,14,16,19,21,24],nt=(i,b=440)=>b*2**(PEN[clamp(i,0,10)]/12);
 const mar=(f,t,v)=>{tone(f,t,.5,v,'sine',0,1);tone(f*3.93,t,.12,v*.3,'sine',0,1)};
 const MEL=[4,-1,5,6,-1,5,4,2,3,-1,2,0,1,-1,-1,-1,4,-1,5,7,-1,6,5,4,3,-1,4,2,0,-1,-1,-1],BAS=[0,4,-3,2];
 return{init,get muted(){return muted},mute(){muted=!muted;if(mst)mst.gain.value=muted?0:.75;return muted},
  pick(n){mar(nt(n),0,.26);mar(nt(n+2),.07,.18);this.peep()},peep(){const f=620+Math.random()*260;tone(f,.03,.09,.07,'triangle',f*1.5);tone(f*1.2,.13,.11,.06,'triangle',f*.9)},
  home(k){mar(nt(k+2),0,.26);mar(nt(k+4),.06,.2);nz(0,.09,.1,900)},bonus(){[0,2,4,5,7].forEach((n,i)=>mar(nt(n,523),i*.075,.22))},
  whistle(){tone(1500,0,.16,.12,'sine',2300,1);tone(2300,.17,.3,.14,'sine',1650,1);nz(0,.4,.02,3000)},fall(){tone(700,0,.42,.14,'triangle',190);nz(.25,.25,.25,500,'lowpass')},
  bump(){tone(150,0,.18,.4,'sine',55);nz(0,.16,.3,700,'lowpass')},bark(){for(const t of[0,.17]){tone(420,t,.1,.1,'sawtooth',210);nz(t,.08,.09,900)}},chime(){const n=5+Math.random()*5|0;tone(nt(n,880),0,.9,.045,'sine',0,1);tone(nt(n,880)*2.76,0,.35,.015,'sine',0,1)},yum(){mar(nt(5),0,.2);nz(0,.35,.12,500,'bandpass',2600)},
  land(){nz(0,.3,.34,800,'lowpass',200);tone(110,0,.16,.3,'sine',50)},click(){mar(660,0,.14)},end(){[7,5,4,2,0].forEach((n,i)=>mar(nt(n),i*.17,.22))},
  up(sp,onIce,air,play){if(!x)return;const t=x.currentTime,k=play&&!air?clamp(sp/9):0;gl.gain.setTargetAtTime(k*(onIce?.05:.2),t,.08);gf.frequency.setTargetAtTime(280+sp*70,t,.1);ice.gain.setTargetAtTime(onIce?k*k*.075:0,t,.08);icef.frequency.setTargetAtTime(1900+sp*170,t,.1);
   while(mt<t+.25){if(play){const n=MEL[mi%32],b=(mi>>3)%4,d=mt-t;if(n>=0)mar(nt(n,392),d,.055);if(mi%8===0)tone(196*2**([0,-3,-5,-7][b]/12),d,1.5,.07,'sine',0,1);if(mi%4===2)mar(196*2**([4,0,2,5][b]/12)*1.5,d,.028)}mi++;mt+=.27}}}})();
