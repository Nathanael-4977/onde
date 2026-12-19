/* Onde : moteur audio. Tout est synthétisé dans le navigateur, rien n'est téléchargé.
   A désigne le contexte audio en cours : le contexte en direct (AC), ou un contexte « hors ligne »
   quand on prépare un fichier son pour le mode nuit (renderLoop). */
let AC=null,A=null,OFF=null,master=null,trkG=null,duckG=null,pauseG=null,muteG=null,ana=null,bal=null,cur=null,streamOn=false,MUTED=false,suspT=0;
const NB={},RV={};
const outEl=document.getElementById('out');

function ctx(){
 if(AC)return AC;
 AC=A=new (window.AudioContext||window.webkitAudioContext)();
 master=AC.createGain();master.channelCount=2;master.channelCountMode='explicit';master.channelInterpretation='speakers';setVol();
 /* Chaîne : son principal → mixeur → baisse pendant la voix → fondu lecture/pause ; ambiances → fondu lecture/pause.
    Tout passe ensuite par le volume (master), puis par le muet progressif. Les carillons vont directement au volume. */
 trkG=AC.createGain();trkG.gain.value=st.mixT;duckG=AC.createGain();pauseG=AC.createGain();pauseG.gain.value=0;muteG=AC.createGain();muteG.gain.value=MUTED?0:1;
 trkG.connect(duckG);duckG.connect(pauseG);pauseG.connect(master);
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.attack.value=.02;comp.release.value=.4;
 const sp=AC.createChannelSplitter(2),mg=AC.createChannelMerger(2);bal=[AC.createGain(),AC.createGain()];
 sp.connect(bal[0],0);sp.connect(bal[1],1);bal[0].connect(mg,0,0);bal[1].connect(mg,0,1);setBal();
 ana=AC.createAnalyser();ana.fftSize=1024;ana.smoothingTimeConstant=.6;
 master.connect(muteG);muteG.connect(comp);comp.connect(sp);mg.connect(ana);
 ana.connect(AC.destination);
 // Le son passe par un vrai lecteur audio : il continue mieux en arrière-plan et répond aux touches multimédia.
 try{
  if(AC.createMediaStreamDestination&&outEl){
   const dest=AC.createMediaStreamDestination();ana.connect(dest);outEl.srcObject=dest.stream;
   outEl.play().then(()=>{if(!streamOn){streamOn=true;ana.disconnect(AC.destination)}}).catch(()=>{ana.disconnect(dest)});
  }
 }catch(e){}
 return AC;
}
function setVol(){if(master)master.gain.setTargetAtTime(st.vol**2*2.2,AC.currentTime,.05)}
function setBal(){if(!bal)return;const b=+st.bal,t=AC.currentTime;bal[0].gain.setTargetAtTime(b>0?1-b:1,t,.05);bal[1].gain.setTargetAtTime(b<0?1+b:1,t,.05)}
function setTrk(){if(trkG)trkG.gain.setTargetAtTime(st.mixT,AC.currentTime,.1)}
/* Fondus de 0,35 s : jamais de coupure sèche (lecture, pause, muet). */
function rampTo(p,v,d=.35){const t=AC.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+d)}
function audioOn(){ctx();clearTimeout(suspT);AC.resume();if(outEl.srcObject)outEl.play().catch(()=>{});rampTo(pauseG.gain,1)}
function audioOff(ok){if(!AC)return;rampTo(pauseG.gain,0);clearTimeout(suspT);suspT=setTimeout(()=>{if(ok())AC.suspend()},420)}
function setMute(m){MUTED=!!m;if(muteG)rampTo(muteG.gain,MUTED?0:1)}
/* pendant que la voix parle, le son principal baisse un peu */
function duck(on){if(duckG)duckG.gain.setTargetAtTime(on?.55:1,AC.currentTime,on?.25:.7)}

/* Bruits : 4 boucles de longueurs différentes (14 à 26 s), chacune sans raccord audible.
   Chaque oreille entend les quatre mélangées : l'ensemble ne se répète qu'au bout de plusieurs heures,
   alors qu'une seule boucle de 20 s s'entendait revenir. */
const NLEN=[14.3,17.9,22.1,26.3];
function noiseBufs(c){
 const sr=Math.min(A.sampleRate,32000),key=c+sr; // 32 kHz suffisent pour du bruit, et pèsent moins en mémoire
 if(NB[key])return NB[key];
 return NB[key]=NLEN.map(sec=>{
  const n=sr*sec|0,f=sr*1.5|0,buf=A.createBuffer(1,n,sr),raw=new Float32Array(n+f);
  let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0;
  for(let i=0;i<n+f;i++){
   const w=Math.random()*2-1;let v;
   if(c==='white')v=w*.4;
   else if(c==='violet'){v=(w-last)*.28;last=w}
   else if(c==='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;v=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}
   else{last=(last+.02*w)/1.02;v=last*3.5}
   raw[i]=v;
  }
  const d=buf.getChannelData(0);
  for(let i=0;i<n;i++){if(i<f){const a=i/f;d[i]=raw[i]*Math.sqrt(a)+raw[n+i]*Math.sqrt(1-a)}else d[i]=raw[i]}
  return buf;
 });
}
function reverb(){
 const sr=A.sampleRate;
 if(!RV[sr]){const n=sr*3.5|0,b=A.createBuffer(2,n,sr);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}RV[sr]=b}
 const c=A.createConvolver();c.buffer=RV[sr];return c;
}
const G=v=>{const g=A.createGain();g.gain.value=v;return g};
const F=(type,f,Q=.7)=>{const x=A.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=Q;return x};
const P=v=>{const p=A.createStereoPanner();p.pan.value=v;return p};
const chain=(...a)=>{for(let i=0;i<a.length-1;i++)a[i].connect(a[i+1]);return a[a.length-1]};
const O=(L,type,f)=>{const o=A.createOscillator();o.type=type;o.frequency.value=f;o.start();L.s.push(o);return o};
const N=(L,c)=>{
 if(c==='green'){ // bruit vert : bruit rose dont les médiums (vers 500 Hz) ressortent, comme une cascade ou un ventilateur
  const pk=F('peaking',500,.7);pk.gain.value=9;return chain(N(L,'pink'),F('highpass',90,.6),pk,F('lowpass',2800,.6));
 }
 const m=A.createChannelMerger(2);
 noiseBufs(c).forEach((b,i)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.start(A.currentTime,Math.random()*b.duration);L.s.push(s);
  chain(s,G(.5)).connect(m,0,0);chain(s,G(i&1?-.5:.5)).connect(m,0,1)}); // gauche = a+b+c+d, droite = a-b+c-d : indépendants
 return m;
};
const rnd=(a,b)=>a+Math.random()*(b-a);
const mtof=m=>440*2**((m-69)/12);
/* Programme des événements (gouttes, oiseaux, accords…) 3 secondes à l'avance.
   Hors ligne aussi : le calcul s'arrête toutes les 2 secondes pour créer la suite,
   sinon des milliers de sons en attente ralentissent tout. */
function sched(L,fn,t0){
 let t=t0??A.currentTime+.15;
 if(OFF){const O2=OFF,go=h=>{h=Math.min(h,O2.end);while(t<h)t=fn(t)};go(A.currentTime+3);O2.q.push(go);return}
 const go=()=>{if(L.dead)return;const h=AC.currentTime+3;while(t<h)t=fn(t)};go();L.tm.push(setInterval(go,400));
}
function env(t,dur,a,peak){const e=A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(peak,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+dur);return e}
function shot(c,t,dur){const bs=noiseBufs(c),b=bs[Math.random()*bs.length|0],s=A.createBufferSource();s.buffer=b;s.start(t,Math.random()*Math.max(.1,b.duration-dur-.1),dur+.02);return s}
function stopLs(Ls){Ls.forEach(L=>{L.dead=true;L.tm.forEach(clearInterval);L.s.forEach(s=>{try{s.stop()}catch(e){}});MV.delete(L);if(L.wf)WARM.delete(L.wf)})}

/* Chaleur : un passe-bas réglable sur les bruits de fond (pas sur la musique ni les cloches).
   Mouvement doux : les ambiances glissent très lentement d'une enceinte à l'autre (cycles de 20 à 40 s). */
const WARMT=new Set(['noise','rain','waves','stream','wind','fire','cafe','thunder']),MOVET=new Set(['wind','waves','birds','crickets','thunder','gulls']);
const WARM=new Set(),MV=new Set();
function warmHz(){const k=Math.max(0,Math.min(1,+st.warm||0));return Math.min(A.sampleRate*.45,18000*Math.pow(650/18000,k))}
function setWarm(){if(!AC)return;const f=warmHz(),t=AC.currentTime;WARM.forEach(x=>x.frequency.setTargetAtTime(f,t,.08))}
const moveOn=()=>!!st.move&&Math.abs(+st.bal||0)<.02; // jamais si l'équilibre gauche/droite a été réglé
function setMove(){if(!AC)return;const on=moveOn(),t=AC.currentTime;MV.forEach(L=>L.mv.gain.setTargetAtTime(on?L.mva:0,t,.8))}

const SC={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],lydian:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10]};
const PROG=[[0,5,3,4],[0,3,5,4],[0,4,5,3],[5,3,0,4],[0,2,3,5],[0,3,1,4],[0,5,2,3]];
const TB={warm:{w:'sawtooth',lp:850,pv:.03},soft:{w:'triangle',lp:1500,pv:.05},glass:{w:'triangle',lp:2600,pv:.035}};

/* Profondeur de la pulsation (modulation d'amplitude). k : part de la profondeur réglée (session qui évolue). */
function amDepth(L){return Math.min(.9,(L.amd||.5)*INT[st.int])}
function amRamp(L,k0,k1,secs){
 if(!L.am)return;
 const t=AC.currentTime,D=amDepth(L);L.amk=k1;
 [[L.am.gain,d=>1-d/2],[L.lg.gain,d=>d/2]].forEach(([p,f])=>{p.cancelScheduledValues(t);p.setValueAtTime(f(D*k0),t);p.linearRampToValueAtTime(f(D*k1),t+Math.max(.05,secs))});
}
function applyAM(L){if(L.am)amRamp(L,L.amk??1,L.amk??1,.2)}
/* Pulsation commune aux couches musicales : out → (modulation) → o. Pas de pulsation dans les fichiers du mode nuit. */
function amWrap(out,o,p,L){
 if(p.am&&!OFF){const am=G(1),lfo=O(L,'sine',p.am),lg=G(0);lfo.connect(lg);lg.connect(am.gain);L.am=am;L.lg=lg;L.amd=p.amd||.5;applyAM(L);chain(out,am,o)}
 else out.connect(o);
}
/* Fractionné : réglage effort / repos, en secondes (voir HIIT dans js/donnees.js). */
const hiitCfg=()=>HIIT[st.hiit]||HIIT['30-15'];

/* Une note de piano électrique (rh) ou de piano feutré, partagée par les couches keys et lofi. */
function kNote(bus,rh,m,t,v){
 const f=mtof(m),dur=Math.max(1.6,(rh?5:4)*Math.pow(220/f,.35)),pn=P(rnd(-.35,.35));pn.connect(bus);
 if(rh){ // modulation de fréquence : une attaque un peu brillante qui s'arrondit
  const c=A.createOscillator(),md=A.createOscillator(),mg=A.createGain();c.frequency.value=f;md.frequency.value=f;
  mg.gain.setValueAtTime(f*1.6,t);mg.gain.exponentialRampToValueAtTime(f*.12,t+.9);md.connect(mg);mg.connect(c.frequency);
  chain(c,env(t,dur,.006,v),pn);c.start(t);c.stop(t+dur+.1);md.start(t);md.stop(t+dur+.1);
  const ti=A.createOscillator();ti.frequency.value=f*7.02;chain(ti,env(t,.3,.002,v*.05),pn);ti.start(t);ti.stop(t+.35);
 }else{
  const x=A.createOscillator();x.type='triangle';x.frequency.value=f;chain(x,env(t,dur,.012,v),pn);x.start(t);x.stop(t+dur+.1);
  const y=A.createOscillator();y.frequency.value=f*2.003;chain(y,env(t,dur*.5,.01,v*.18),pn);y.start(t);y.stop(t+dur*.5+.1);
  chain(shot('pink',t,.05),F('bandpass',Math.min(4000,f*3),1.2),env(t,.04,.002,v*.25),pn); // le marteau feutré
 }
}

const B={
 noise(o,p,L){let n=N(L,p.c);if(p.lp)n=chain(n,F('lowpass',p.lp,.5));chain(n,G(p.g),o)},
 bin(o,p,L){
  const l=O(L,'sine',p.car-p.beat/2),r=O(L,'sine',p.car+p.beat/2);
  if(st.out==='hp'){const m=A.createChannelMerger(2);l.connect(m,0,0);r.connect(m,0,1);chain(m,G(p.g),o)}
  else{const g=G(p.g*.7);l.connect(g);r.connect(g);g.connect(o)} // monaural : les deux sons dans chaque enceinte
 },
 rain(o,p,L){
  const out=G(p.g);if(p.far)chain(out,F('lowpass',2200,.5),o);else out.connect(o); // far : pluie lointaine, derrière la vitre
  chain(N(L,'pink'),F('highpass',450),F('lowpass',6500),G(.9),out);
  chain(N(L,'white'),F('bandpass',3200,.5),G(.18),out);
  sched(L,t=>{const s=shot('white',t,.1),e=env(t,rnd(.025,.07),.002,rnd(.06,.45)**1.5);chain(s,F('bandpass',rnd(1400,6000),2.5),e,P(rnd(-.8,.8)),out);return t+rnd(.005,.09)});
 },
 waves(o,p,L){
  const per=p.per||10,out=G(0),base=p.g;out.connect(o);
  const f=F('lowpass',p.far?380:600,.3);chain(N(L,'brown'),f,out);
  const f2=F('bandpass',p.far?900:1700,.5);chain(N(L,'pink'),f2,G(p.far?.12:.3),out);
  const sh=A.createWaveShaper(),cv=new Float32Array(512);for(let i=0;i<512;i++){const x=i/511;cv[i]=2*x**2.2-1}sh.curve=cv;
  const mix=G(.5);chain(O(L,'sine',1/per),G(1),mix);chain(O(L,'sine',1/(per*1.73)),G(.6),mix);
  chain(mix,G(.62),sh);
  out.gain.value=base*.55;chain(sh,G(base*.45),out.gain);
  f.frequency.value=p.far?380:650;chain(sh,G(p.far?150:420),f.frequency);
  f2.frequency.value=p.far?900:1800;chain(sh,G(p.far?300:900),f2.frequency);
 },
 stream(o,p,L){
  const out=G(p.g);out.connect(o);
  chain(N(L,'white'),F('bandpass',900,.6),G(.5),out);
  chain(N(L,'pink'),F('highpass',2400),G(.35),out);
  sched(L,t=>{const x=A.createOscillator(),f0=rnd(260,900);x.frequency.setValueAtTime(f0,t);x.frequency.exponentialRampToValueAtTime(f0*rnd(1.4,2.4),t+rnd(.04,.1));chain(x,env(t,rnd(.05,.11),.003,rnd(.02,.09)),P(rnd(-.7,.7)),out);x.start(t);x.stop(t+.15);return t+rnd(.02,.22)});
 },
 wind(o,p,L){
  const out=G(p.g);out.connect(o);
  const bands=p.howl?[[F('bandpass',500,3.2),G(.9)],[F('bandpass',900,4),G(.6)],[F('lowpass',300,.5),G(.35)]]:[[F('bandpass',500,1.1),G(.5)]];
  bands.forEach(([f,a],i)=>{chain(N(L,i===2?'brown':'pink'),f,a,out);
   sched(L,t=>{
    if(p.howl){f.frequency.setTargetAtTime(i===2?rnd(200,400):rnd(260,1200),t,rnd(.8,1.8));a.gain.setTargetAtTime(rnd(.1,i===2?.6:1.4),t,rnd(1,2.4))}
    else{f.frequency.setTargetAtTime(rnd(240,950),t,1.6);a.gain.setTargetAtTime(rnd(.25,1),t,2.2)}
    return t+rnd(2,5)});
  });
 },
 birds(o,p,L){
  const out=G(p.g),rv=reverb();out.connect(o);chain(rv,G(.5),out);
  sched(L,t=>{
   const n=2+Math.random()*5|0,base=rnd(2300,4200),sp=rnd(.09,.17),pn=P(rnd(-.8,.8));pn.connect(out);pn.connect(rv);
   for(let i=0;i<n;i++){const tt=t+i*sp,x=A.createOscillator();x.frequency.setValueAtTime(base,tt);x.frequency.exponentialRampToValueAtTime(base*rnd(1.25,1.7),tt+.04);x.frequency.exponentialRampToValueAtTime(base*.85,tt+.08);chain(x,env(tt,.09,.006,.3),pn);x.start(tt);x.stop(tt+.12)}
   return t+n*sp+rnd(2,8);
  });
 },
 fire(o,p,L){
  const out=G(p.g);out.connect(o);
  chain(N(L,'brown'),F('lowpass',320),G(.55),out);
  const hs=G(.05);chain(N(L,'pink'),F('highpass',3000),hs,out);
  sched(L,t=>{const s=shot('white',t,.06),e=env(t,rnd(.008,.04),.001,Math.random()**3*.9+.04);chain(s,F('bandpass',rnd(700,3500),1),e,P(rnd(-.5,.5)),out);return t+(Math.random()<.25?rnd(.005,.04):rnd(.05,.5))});
  sched(L,t=>{hs.gain.setTargetAtTime(rnd(.02,.08),t,.8);return t+rnd(1,3)});
 },
 cafe(o,p,L){
  const out=G(p.g),f=F('bandpass',520,.45),a=G(.7);out.connect(o);chain(N(L,'pink'),f,a,out);
  chain(N(L,'brown'),F('lowpass',250),G(.25),out);
  const rv=reverb();chain(rv,G(.6),out);
  sched(L,t=>{a.gain.setTargetAtTime(rnd(.5,.95),t,1.2);f.frequency.setTargetAtTime(rnd(420,680),t,1.5);return t+rnd(1,2.5)});
  sched(L,t=>{const f0=rnd(2300,4200),pn=P(rnd(-.7,.7));pn.connect(rv);pn.connect(out);[[1,.05],[2.71,.02]].forEach(([k,a2])=>{const x=A.createOscillator();x.frequency.value=f0*k;chain(x,env(t,.5,.002,a2),pn);x.start(t);x.stop(t+.55)});return t+rnd(2.5,9)});
 },
 /* Tonnerre : un éclair (signalé au paysage), puis un grondement qui roule */
 thunder(o,p,L){
  const out=G(p.g),rv=reverb();out.connect(o);chain(rv,G(.8),out);
  sched(L,t=>{
   const near=!p.far&&Math.random()<.3,k=near?1:rnd(.35,.8),dl=near?rnd(.3,1.1):rnd(1.5,5);
   if(!OFF){const ms=(t-AC.currentTime)*1000;setTimeout(()=>{if(!L.dead)dispatchEvent(new CustomEvent('onde-eclair',{detail:k}))},Math.max(0,ms))}
   const t1=t+dl;
   if(near){const s=shot('white',t1,1.2),f=F('lowpass',4000,.7);f.frequency.setValueAtTime(4500,t1);f.frequency.exponentialRampToValueAtTime(250,t1+1);chain(s,f,env(t1,1.1,.004,.35),P(rnd(-.5,.5)),out)}
   const n=2+Math.random()*3|0;
   for(let i=0;i<n;i++){
    const ti=t1+i*rnd(.4,1.6)+(near?.15:0),d=rnd(3,8),s=shot('brown',ti,d+.3),f=F('lowpass',rnd(90,220),.8),e=A.createGain();
    e.gain.setValueAtTime(0,ti);e.gain.linearRampToValueAtTime(k*rnd(.6,1)*2.2,ti+rnd(.2,.9));e.gain.exponentialRampToValueAtTime(.0001,ti+d);
    chain(s,f,e,P(rnd(-.6,.6)),out);e.connect(rv);
   }
   return t+rnd(14,40);
  },A.currentTime+rnd(3,9));
 },
 /* Grillons : quelques individus qui stridulent, et un chœur lointain */
 crickets(o,p,L){
  const out=G(p.g),far=p.far?.45:1;out.connect(o);
  const ch=G(.05*far);chain(N(L,'pink'),F('bandpass',4700,7),ch,out);
  chain(O(L,'sine',rnd(22,28)),G(.04*far),ch.gain);
  for(let c=0;c<(p.far?2:4);c++){
   const fr=rnd(4100,5300),g=G(0),pn=P(rnd(-.9,.9)),vol=rnd(.04,.11)*far,pulses=3+Math.random()*2|0,gap=rnd(.035,.05),per=rnd(.45,1.1);
   chain(O(L,'sine',fr),g);chain(O(L,'sine',fr*2.01),G(.2),g);chain(g,pn,out);
   sched(L,t=>{for(let i=0;i<pulses;i++){const tt=t+i*gap;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(vol,tt+.006);g.gain.linearRampToValueAtTime(0,tt+.022)}return t+per*rnd(.92,1.08)+(Math.random()<.07?rnd(1,4):0)},A.currentTime+rnd(.1,1));
  }
 },
 /* Goélands au loin */
 gulls(o,p,L){
  const out=G(p.g),rv=reverb();out.connect(o);chain(rv,G(.9),out);
  sched(L,t=>{
   const n=1+Math.random()*3|0,base=rnd(900,1300),pn=P(rnd(-.8,.8));pn.connect(out);pn.connect(rv);
   for(let i=0;i<n;i++){
    const tt=t+i*rnd(.35,.55),d=rnd(.25,.45),x=A.createOscillator(),bp=F('bandpass',base*1.5,2.5);x.type='sawtooth';
    x.frequency.setValueAtTime(base*.8,tt);x.frequency.linearRampToValueAtTime(base*1.25,tt+d*.25);x.frequency.exponentialRampToValueAtTime(base*.7,tt+d);
    chain(x,bp,env(tt,d,.03,.05),pn);x.start(tt);x.stop(tt+d+.05);
   }
   return t+rnd(8,26);
  },A.currentTime+rnd(2,6));
 },
 /* Carillon à vent : notes de cloche au hasard sur une gamme douce */
 chimes(o,p,L){
  const out=G(p.g),rv=reverb();out.connect(o);chain(rv,G(.7),out);
  const notes=[72,74,76,79,81,84,86].map(mtof);
  sched(L,t=>{
   const f=notes[Math.random()*notes.length|0],pn=P(rnd(-.6,.6)),a=rnd(.03,.09);pn.connect(out);pn.connect(rv);
   [[1,a],[2.76,a*.3],[5.4,a*.12]].forEach(([k,am])=>{const x=A.createOscillator();x.frequency.value=f*k;chain(x,env(t,rnd(3,6)/k**.3,.004,am),pn);x.start(t);x.stop(t+6.2)});
   return t+(Math.random()<.3?rnd(.08,.3):rnd(.8,3.5));
  });
 },
 breath(o,p,L){
  const ins=p.in,ex=p.ex,cyc=ins+ex,out=G(0),f=F('lowpass',350,.8);chain(f,out,o);
  [1,1.5,2,3].forEach(k=>{O(L,'triangle',p.root*k).connect(f);O(L,'sine',p.root*k*1.004).connect(f)});
  const air=G(0);chain(N(L,'pink'),F('bandpass',1400,.6),air,o);
  const t0=A.currentTime+.6;L.breath={t0,ins,ex};
  sched(L,t=>{
   out.gain.setValueAtTime(p.g*.12,t);out.gain.linearRampToValueAtTime(p.g,t+ins);out.gain.linearRampToValueAtTime(p.g*.12,t+cyc);
   f.frequency.setValueAtTime(320,t);f.frequency.linearRampToValueAtTime(1200,t+ins);f.frequency.linearRampToValueAtTime(320,t+cyc);
   air.gain.setValueAtTime(.005,t);air.gain.linearRampToValueAtTime(.05,t+ins*.6);air.gain.linearRampToValueAtTime(.005,t+ins);air.gain.linearRampToValueAtTime(.035,t+ins+ex*.3);air.gain.linearRampToValueAtTime(.005,t+cyc);
   return t+cyc;
  },t0);
 },
 /* Bourdon de méditation : quelques sinus accordés, étouffés, dont le volume respire très lentement */
 drone(o,p,L){
  const out=G(p.g*.8),f=F('lowpass',p.lp||650,.5);chain(f,out,o);
  [[1,1],[1.5,.45],[2,.3],[3,.1]].forEach(([k,a])=>{chain(O(L,'sine',p.root*k),G(a),f);chain(O(L,'triangle',p.root*k*1.003),G(a*.25),f)});
  chain(O(L,'sine',1/(p.per||12)),G(p.g*.2),out.gain);
 },
 /* Sport : boîte à rythmes douce. La grosse caisse ne s'arrête jamais, c'est le repère de cadence ;
    les autres éléments entrent et sortent par blocs de 4 mesures pour garder l'élan.
    kick, hat, clap, bass, arp : motifs de 16 doubles croches (x = un coup, . = rien). */
 /* ramp:[de,à,secondes] : le tempo monte peu à peu (échauffement progressif).
    hiit : fractionné ; pendant l'effort tout joue, pendant la récupération il ne reste qu'une nappe étouffée et un battement lent.
    Trois tops annoncent l'effort, deux cloches claires le lancent, une cloche grave annonce la récupération.
    padAlways : la nappe joue dès le début (retour au calme) ; tickEvery : un tintement doux toutes les n secondes ; kv : force de la grosse caisse. */
 beat(o,p,L){
  const out=G(p.g??1),rv=reverb(),pump=G(1),hf=F('lowpass',18000,.5),hg=G(1);chain(out,hf,hg,o);chain(rv,G(.22),out);pump.connect(out);
  const T0=A.currentTime,bpmAt=t=>p.ramp?p.ramp[0]+(p.ramp[1]-p.ramp[0])*Math.min(1,Math.max(0,t-T0)/p.ramp[2]):p.bpm;
  let s16=60/bpmAt(T0)/4;
  const sc=SC[p.scale||'minor'],prog=p.prog||[0,5,3,4],lp=p.arpLp||1500,kv=p.kv||1;
  let HI=null,hEff=null,hCnt=0;
  if(p.hiit){const[w,r]=hiitCfg();HI=L.hiit={t0:T0+8,w,r}} // 8 secondes pour se préparer
  const hiitAt=t=>{const x=t-HI.t0;if(x<0)return{eff:false,left:-x};const c=HI.w+HI.r,k=x%c;return k<HI.w?{eff:true,left:HI.w-k}:{eff:false,left:c-k}};
  const nt=d=>p.root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
  const arpF=F('lowpass',lp,3);chain(arpF,pump);chain(arpF,G(.35),rv);
  chain(O(L,'sine',1/(s16*16*16)),G(lp*.55),arpF.frequency); // le filtre de l'arpège s'ouvre et se ferme en 16 mesures
  const K=p.kick||'x...x...x...x...',H=p.hat||'..x...x...x...x.',C=p.clap||'....x.......x...',BS=p.bass||'..x...x...x...x.',AR=p.arp||'x.x.x.x.x.x.x.x.';
  const on=(m,i)=>m[i%m.length]==='x',tickS=p.tick10?10:p.tickEvery||0;let nextTick=tickS?T0+tickS:Infinity;
  const kick=(t,v)=>{v*=kv;if(!OFF){const K=L.kicks||(L.kicks=[]);K.push(t);if(K.length>8)K.shift()}const x=A.createOscillator();x.frequency.setValueAtTime(p.kf||125,t);x.frequency.exponentialRampToValueAtTime(44,t+.12);chain(x,F('lowpass',900,.7),env(t,.36,.002,v),out);x.start(t);x.stop(t+.4);
   pump.gain.setValueAtTime(.4,t);pump.gain.setTargetAtTime(1,t+.02,s16*.9)}; // le reste se pousse un peu à chaque temps
  const hat=(t,v,d)=>chain(shot('white',t,d+.02),F('highpass',7500,.7),env(t,d,.001,v),P(rnd(-.3,.3)),out);
  const clap=(t,v)=>{[[0,.012,.6],[.012,.18,1]].forEach(([dt,d,k])=>chain(shot('white',t+dt,d+.02),F('bandpass',1500,1.1),env(t+dt,d,.001,v*k),out));chain(shot('white',t,.32),F('bandpass',1800,.8),env(t,.3,.002,v*.3),rv)};
  const bass=(t,m,v)=>{const x=A.createOscillator(),f=F('lowpass',200,5);x.type='sawtooth';x.frequency.value=mtof(m);f.frequency.setValueAtTime(180,t);f.frequency.linearRampToValueAtTime(p.bassLp||900,t+.012);f.frequency.exponentialRampToValueAtTime(160,t+s16*1.8);chain(x,f,env(t,s16*1.9,.004,v),pump);x.start(t);x.stop(t+s16*2+.05)};
  const pluck=(t,m,v)=>{const x=A.createOscillator();x.type='triangle';x.frequency.value=mtof(m);chain(x,env(t,.22,.003,v),P(rnd(-.35,.35)),arpF);x.start(t);x.stop(t+.25);const y=A.createOscillator();y.type='square';y.frequency.value=mtof(m)*1.002;chain(y,env(t,.12,.003,v*.22),arpF);y.start(t);y.stop(t+.15)};
  const pad=(t,ms,d)=>{const f=F('lowpass',1100,.5),e=A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.016,t+.6);e.gain.setValueAtTime(.016,t+d-.4);e.gain.linearRampToValueAtTime(0,t+d+.4);chain(f,e,pump);e.connect(rv);
   ms.forEach(m=>{for(const dt of[-8,8]){const x=A.createOscillator();x.type='sawtooth';x.frequency.value=mtof(m);x.detune.value=dt;x.connect(f);x.start(t);x.stop(t+d+.5)}})};
  const ding=(t,f=1320,a=.05)=>[[1,a],[2.01,a*.24]].forEach(([k,am])=>{const x=A.createOscillator();x.frequency.value=f*k;chain(x,env(t,1.4,.004,am),o);x.start(t);x.stop(t+1.5)}); // hors du filtre : toujours net
  const blip=t=>{const x=A.createOscillator();x.frequency.value=1050;chain(x,env(t,.12,.003,.05),o);x.start(t);x.stop(t+.15)};
  let n=0;
  sched(L,t=>{
   s16=60/bpmAt(t)/4;
   const s=n%16,bar=Math.floor(n/16),deg=prog[Math.floor(bar/2)%prog.length];
   // blocs : 0 rythme seul · 1 + basse · 2-3 + claps et arpège · 4-5 tout · 6 on respire (sans arpège) · 7 tout, roulement à la fin
   let blk=Math.floor(bar/4)%8;
   if(HI){
    const h=hiitAt(t);
    if(h.eff!==hEff){ // changement d'étape : le son s'ouvre ou se referme en moins d'une seconde
     hEff=h.eff;const ft=Math.max(t,A.currentTime);
     hf.frequency.setTargetAtTime(h.eff?18000:650,ft,h.eff?.05:.25);hg.gain.setTargetAtTime(h.eff?1:.7,ft,.2);
     if(h.eff){ding(t,1568,.06);ding(t+.18,1568,.05)}else if(t>HI.t0)ding(t,784,.06);
    }
    if(!h.eff){const c=Math.ceil(h.left);if(c<=3&&c>=1&&c!==hCnt){hCnt=c;blip(t)}}else hCnt=0;
    if(!h.eff){ // récupération : un battement lent et la nappe
     if(s===0)kick(t,.5);
     if(s===0&&bar%2===0)pad(t,[nt(deg)+12,nt(deg+2)+12,nt(deg+4)+12],s16*32);
     n++;return t+s16;
    }
    blk=5;
   }
   if(on(K,s))kick(t,s%8===0?.9:.75);
   if(on(H,s))hat(t,(s%4===2?.1:.06)*rnd(.8,1.1),p.open&&s%8===6?.16:.035);
   else if(p.h16&&(blk===4||blk===5||blk===7))hat(t,.03*rnd(.7,1.1),.022);
   if(blk>=2&&on(C,s))clap(t,.3);
   if(p.clap!=='-'&&bar%32===31&&s>=12)clap(t,.08+.05*(s-12));
   if(blk>=1&&on(BS,s))bass(t,nt(deg)-12,.17);
   if(blk>=2&&blk!==6&&on(AR,s)){const ch=[0,2,4,7,4,2];pluck(t,nt(deg+ch[(n>>1)%ch.length])+24,.045)}
   if((blk>=4||p.padAlways)&&s===0&&bar%2===0)pad(t,[nt(deg)+12,nt(deg+2)+12,nt(deg+4)+12],s16*32);
   if(t>=nextTick){ding(t,p.tickF||1320,p.tickA||.05);nextTick+=tickS}
   n++;
   return t+s16*(p.sw?(s%2?1-p.sw:1+p.sw):1);
  });
 },
 music(o,p,L){
  const out=G(p.g??1);amWrap(out,o,p,L);
  const bus=G(1),rv=reverb();chain(bus,G(.75),out);chain(bus,rv,G(.6),out);
  const beat=60/p.bpm,cl=beat*8,sc=SC[p.scale],T=TB[p.timbre];
  L.pulse={t0:A.currentTime+.15,per:beat*2,amp:p.am?.5:.3}; // aura du cadran : une respiration tous les deux temps
  const pb=G(1),dl=A.createDelay(2),fb=G(.32);dl.delayTime.value=beat*.75;pb.connect(bus);chain(pb,dl,fb,dl);chain(dl,G(.45),rv);
  const nt=d=>p.root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
  let prog=PROG[Math.random()*PROG.length|0],ci=0;
  const pad=(m,t,dur,v,w,lp)=>{const f=F('lowpass',lp,.6),e=A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(3,dur*.4));e.gain.setValueAtTime(v,t+dur);e.gain.linearRampToValueAtTime(0,t+dur+2.6);chain(f,e,bus);for(const dt of[-7,7]){const x=A.createOscillator();x.type=w;x.frequency.value=mtof(m);x.detune.value=dt;x.connect(f);x.start(t);x.stop(t+dur+2.7)}};
  const pluck=(m,t)=>{const x=A.createOscillator();x.type=p.timbre==='glass'?'sine':'triangle';x.frequency.value=mtof(m);chain(x,env(t,p.timbre==='glass'?2.4:1.6,.004,.08),P(rnd(-.4,.4)),pb);x.start(t);x.stop(t+2.5);if(p.timbre==='glass'){const y=A.createOscillator();y.frequency.value=mtof(m)*3.01;chain(y,env(t,.8,.002,.015),pb);y.start(t);y.stop(t+.9)}};
  sched(L,t=>{
   if(ci&&ci%8===0&&Math.random()<.5)prog=PROG[Math.random()*PROG.length|0];
   const d=prog[ci++%prog.length];
   const ch=[d,d+2,d+4,d+6].map(nt);if(Math.random()<.5)ch.push(nt(d+8));
   ch.forEach(m=>pad(m,t,cl,T.pv,T.w,T.lp));
   pad(nt(d)-12,t,cl,.07,'sine',400);
   for(let i=0;i<16;i++)if(Math.random()<p.pluck*.3){const k=[0,2,4,7,9,11][Math.random()*6|0];pluck(nt(d+k)+12,t+i*beat/2+rnd(0,.02))}
   return t+cl;
  });
 },
 /* Nappes ambient : de longs accords qui se fondent l'un dans l'autre, un filtre qui respire lentement,
    un bourdon grave et, parfois, un reflet aigu. Pas de notes détachées : rien n'accroche l'oreille. */
 ambient(o,p,L){
  const out=G(p.g??1);amWrap(out,o,p,L);
  const bus=G(1),rv=reverb(),lpv=p.lp||900,lp=F('lowpass',lpv,.6);chain(bus,lp,G(.7),out);chain(lp,rv,G(.8),out);
  chain(O(L,'sine',1/(p.fper||23)),G(lpv*.45),lp.frequency); // le filtre s'ouvre et se referme en une vingtaine de secondes
  const sc=SC[p.scale||'major'],cl=p.cl||14,pv=p.pv||.02,nt=d=>p.root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
  L.pulse={t0:A.currentTime+.15,per:cl/2,amp:p.am?.5:.3};
  let prog=PROG[Math.random()*PROG.length|0],ci=0;
  const voice=(m,t,d,v,w,pan)=>{
   const e=A.createGain(),rel=cl*.5;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+d*.4);e.gain.setValueAtTime(v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d+rel);chain(e,P(pan),bus);
   for(const dt of[-9,9]){const x=A.createOscillator();x.type=w;x.frequency.value=mtof(m);x.detune.value=dt+rnd(-3,3);x.connect(e);x.start(t);x.stop(t+d+rel+.1)}
  };
  sched(L,t=>{
   if(ci&&ci%8===0&&Math.random()<.5)prog=PROG[Math.random()*PROG.length|0];
   const d=prog[ci++%prog.length];
   [d,d+2,d+4,d+6].forEach((k,i)=>voice(nt(k),t,cl,pv,'sawtooth',[-.4,.25,-.15,.4][i]));
   voice(nt(d)-12,t,cl,pv*2.2,'sine',0);
   if(Math.random()<.6)voice(nt(d+4)+12,t+cl*.3,cl*.6,pv*.5,'triangle',rnd(-.5,.5));
   return t+cl;
  });
 },
 /* Lo-fi : accords de piano électrique (ou feutré) aux couleurs jazz, basse ronde, batterie très douce, étouffée
    et légèrement swinguée, crépitement de vinyle et une petite ondulation de bande. Les accords sont donnés
    par morceau (p.ch : [basse, [notes]] en demi-tons depuis p.root) pour que chaque piste ait sa propre couleur.
    Toutes les 16 mesures, la batterie se tait 2 mesures : on respire. */
 lofi(o,p,L){
  const out=G(p.g??1);amWrap(out,o,p,L);
  const tape=F('lowpass',p.lp||3000,.6),hp=F('highpass',50,.7),dl=A.createDelay(.05);dl.delayTime.value=.012;
  chain(O(L,'sine',p.wow||.5),G(.0009),dl.delayTime); // la bande ondule très légèrement
  chain(tape,hp,dl,out);
  const bus=G(1),rv=reverb();chain(bus,tape);chain(bus,rv,G(.32),tape);
  const dr=G(p.dg??1);chain(dr,F('lowpass',p.dlp||5200,.5),tape);chain(dr,G(.12),rv);
  const beat=60/p.bpm,s16=beat/4,sw=p.sw??.14,rh=p.k!=='felt',CH=p.ch,bpc=p.bpc||1;
  L.pulse={t0:A.currentTime+.15,per:beat*2,amp:.35};
  const K=p.kick||'x.....x...x.....',SN=p.sn||'....x.......x...',HH=p.hat||'x.x.x.x.x.x.x.x.',BS=p.bass||'x.........x.....';
  const on=(m,i)=>m[i%m.length]==='x';
  const kick=(t,v)=>{const x=A.createOscillator();x.frequency.setValueAtTime(92,t);x.frequency.exponentialRampToValueAtTime(42,t+.15);chain(x,F('lowpass',260,.7),env(t,.45,.005,v),dr);x.start(t);x.stop(t+.5)};
  const snare=(t,v)=>{
   if(p.rim){chain(shot('white',t,.04),F('bandpass',2200,2),env(t,.035,.001,v*.9),dr);const x=A.createOscillator();x.frequency.value=480;chain(x,env(t,.05,.001,v*.5),dr);x.start(t);x.stop(t+.07);return}
   const d=p.brush?.3:.17;chain(shot('pink',t,d+.05),F('bandpass',p.brush?2600:1600,p.brush?.5:.8),env(t,d,p.brush?.025:.003,v),P(rnd(-.1,.1)),dr);
   if(!p.brush){const x=A.createOscillator();x.type='triangle';x.frequency.setValueAtTime(185,t);x.frequency.exponentialRampToValueAtTime(140,t+.09);chain(x,env(t,.11,.002,v*.45),dr);x.start(t);x.stop(t+.13)}
  };
  const hat=(t,v,d=.03)=>chain(shot('white',t,d+.03),F('highpass',6000,.7),env(t,d,.001,v),P(rnd(-.25,.25)),dr);
  const bass=(t,m,d,v)=>{const x=A.createOscillator();x.frequency.value=mtof(m);chain(x,env(t,d,.025,v),bus);x.start(t);x.stop(t+d+.05);
   const y=A.createOscillator();y.type='triangle';y.frequency.value=mtof(m);chain(y,F('lowpass',380,.7),env(t,d*.6,.02,v*.35),bus);y.start(t);y.stop(t+d+.05)};
  const crk=(t,v)=>chain(shot('white',t,.008),F('highpass',2000+Math.random()*4000,.9),env(t,.005,.0005,v),P(rnd(-.7,.7)),out);
  if(p.vin)chain(N(L,'pink'),F('bandpass',3500,.4),G(p.vin*.045),out); // souffle du disque
  let n=0;
  sched(L,t=>{
   const s=n%16,bar=Math.floor(n/16),[b,vc]=CH[Math.floor(bar/bpc)%CH.length],r=p.root;
   const drums=bar>=2&&bar%16<14; // 2 mesures pour entrer, puis 2 mesures de souffle toutes les 16
   if(s===0&&bar%bpc===0){
    bass(t,r+b-12,beat*(bpc>1?3.6:1.8),.13);
    vc.forEach((k,i)=>kNote(bus,rh,r+k,t+.03+i*rnd(.025,.06),.05)); // l'accord, égrené comme à la main
   }
   if(s===8&&(bpc>1||Math.random()<.4))vc.slice(1).forEach((k,i)=>kNote(bus,rh,r+k,t+i*.04+rnd(0,.02),.03));
   if(s&&on(BS,s))bass(t,r+b-12+(Math.random()<.3?7:0),beat*.9,.09);
   if(s%2===0&&s&&Math.random()<(p.sp??.07)){const k=vc[1+(Math.random()*(vc.length-1)|0)];kNote(bus,rh,r+k+12,t+rnd(0,.02),.026)}
   if(drums){
    if(on(K,s))kick(t,(s===0?.5:.42)*rnd(.9,1.05));
    if(on(SN,s))snare(t,(p.brush?.07:.1)*rnd(.9,1.05));
    else if((s===7||s===15)&&Math.random()<.18)snare(t,.025);
    if(on(HH,s))hat(t,(s%4===0?.045:.03)*rnd(.7,1.1));
    if(p.shk&&s%2)hat(t,.012,.05);
   }
   if(p.vin)for(let i=0;i<2;i++)if(Math.random()<p.vin*.5)crk(t+Math.random()*s16,(.012+Math.random()*.03)*(Math.random()<.08?3:1));
   n++;
   return t+s16*(s%2?1-sw:1+sw); // swing : la croche « en l'air » arrive un peu en retard
  });
 },
 /* Groove : pop douce, boom-bap, trap « cloud » ou afro-pop, sans paroles.
    Le morceau suit une forme de 32 mesures qui se répète en changeant : intro (4) · couplet (8) · refrain (8) · pont (4) · refrain (8) ;
    au tour suivant, l'intro devient un couplet. Les éléments entrent et sortent selon la partie ; une petite mélodie est
    inventée au premier refrain puis légèrement modifiée à chaque retour ; avant chaque changement de partie, la batterie
    s'arrête net ou joue un roulement ; quelques coupes et notes de passage tombent au hasard. */
 groove(o,p,L){
  const out=G(p.g??1);amWrap(out,o,p,L);
  const mix=F('lowpass',p.lp||9000,.5);chain(mix,out);
  const bus=G(1),rv=reverb();chain(bus,mix);chain(bus,rv,G(.26),mix);
  const dr=G(1);chain(dr,mix);chain(dr,G(.07),rv);
  const sty=p.style,tr=sty==='trap',bb=sty==='boombap',af=sty==='afro',pop=sty==='pop';
  const s16=60/p.bpm/4,sw=p.sw||0,CH=p.ch,bpc=p.bpc||1,r=p.root;
  const lb=G(1),dl=A.createDelay(1),fb=G(.28);dl.delayTime.value=s16*3;chain(lb,bus);chain(lb,dl,fb,dl);chain(dl,F('lowpass',2600,.5),G(.3),bus); // écho de la mélodie
  L.pulse={t0:A.currentTime+.15,per:s16*(tr?16:8),amp:.35};
  const on=(m,i)=>m[i%m.length]==='x',gap=(m,s)=>{for(let k=1;k<=16;k++)if(on(m,s+k))return k;return 16};
  const D={pop:['x.......x.x.....','....x.......x...','x.x.x.x.x.x.x.x.','x..x..x.x.....x.'],
   boombap:['x......x..x.....','....x.......x...','x.x.x.x.x.x.x.x.','x......x..x.....'],
   trap:['x......x..x.....','........x.......','x.x.x.x.x.x.x.x.','x......x..x.....'],
   afro:['x...x...x...x...','....x.......x...','x.x.x.x.x.x.x.x.','x..x...x..x.x...']}[sty];
  const K=p.kick||D[0],SN=p.sn||D[1],HH=D[2],BS=p.bass||D[3];
  /* batterie */
  const kick=(t,v)=>{const x=A.createOscillator();x.frequency.setValueAtTime(tr?75:125,t);x.frequency.exponentialRampToValueAtTime(46,t+(tr?.05:.09));chain(x,F('lowpass',tr?500:900,.7),env(t,tr?.22:.34,.002,v),dr);x.start(t);x.stop(t+.4);
   chain(shot('white',t,.012),F('bandpass',2800,1),env(t,.008,.0005,v*.22),dr)}; // le petit « clic » qui donne du punch
  const snare=(t,v)=>{chain(shot('white',t,.24),F('bandpass',bb?1900:2300,.8),env(t,bb?.15:.19,.001,v),P(rnd(-.08,.08)),dr);
   const x=A.createOscillator();x.type='triangle';x.frequency.setValueAtTime(205,t);x.frequency.exponentialRampToValueAtTime(160,t+.07);chain(x,env(t,.1,.001,v*.55),dr);x.start(t);x.stop(t+.12);
   chain(shot('white',t,.3),F('bandpass',2000,.7),env(t,.26,.002,v*.22),rv)};
  const clap=(t,v)=>[0,.011,.023].forEach((dt,i)=>chain(shot('white',t+dt,.14),F('bandpass',1450,1.1),env(t+dt,i<2?.014:.13,.001,v),dr));
  const hat=(t,v,d=.028)=>chain(shot('white',t,d+.03),F('highpass',7200,.7),env(t,d,.001,v),P(rnd(-.3,.3)),dr);
  const rim=(t,v)=>{chain(shot('white',t,.03),F('bandpass',2400,2.2),env(t,.03,.001,v),dr);const x=A.createOscillator();x.frequency.value=520;chain(x,env(t,.045,.001,v*.5),dr);x.start(t);x.stop(t+.06)};
  const conga=(t,f,v)=>{const x=A.createOscillator();x.frequency.setValueAtTime(f*1.25,t);x.frequency.exponentialRampToValueAtTime(f,t+.03);chain(x,env(t,.24,.002,v),P(rnd(-.45,.45)),dr);x.start(t);x.stop(t+.27)};
  const shaker=(t,v)=>chain(shot('white',t,.07),F('bandpass',6200,1.4),env(t,.055,.01,v),P(rnd(-.2,.2)),dr);
  /* basse : 808 qui glisse en trap, basse ronde ailleurs */
  const bass=(t,m,d,v)=>{
   if(tr){const x=A.createOscillator();x.frequency.setValueAtTime(mtof(m)*1.07,t);x.frequency.exponentialRampToValueAtTime(mtof(m),t+.07);chain(x,env(t,d,.004,v),bus);x.start(t);x.stop(t+d+.05);
    const y=A.createOscillator();y.type='triangle';y.frequency.value=mtof(m)*2;chain(y,F('lowpass',420,.7),env(t,d*.5,.004,v*.14),bus);y.start(t);y.stop(t+d+.05);return}
   const x=A.createOscillator(),f=F('lowpass',700,2);x.type='triangle';x.frequency.value=mtof(m);f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(260,t+d*.7);chain(x,f,env(t,d,.008,v),bus);x.start(t);x.stop(t+d+.05);
   const y=A.createOscillator();y.frequency.value=mtof(m);chain(y,env(t,d,.01,v*.7),bus);y.start(t);y.stop(t+d+.05)};
  /* instruments d'accords et de mélodie */
  const gtr=(m,t,v,d=.85)=>{const x=A.createOscillator(),f=F('lowpass',3200,1.1);x.type='sawtooth';x.frequency.value=mtof(m);f.frequency.setValueAtTime(3400,t);f.frequency.exponentialRampToValueAtTime(450,t+d*.6);chain(x,f,env(t,d,.003,v),P(rnd(-.3,.3)),bus);x.start(t);x.stop(t+d+.05)};
  const strum=(ns,t,v,up)=>(up?ns.slice(1).reverse():ns).forEach((m,i)=>gtr(m,t+i*.013,v*(up?.6:1)));
  const mrb=(m,t,v,o2=bus)=>{const f=mtof(m);[[1,1,.55],[3.99,.22,.14],[9.8,.05,.05]].forEach(([k,a,d])=>{const x=A.createOscillator();x.frequency.value=f*k;chain(x,env(t,d,.002,v*a),P(rnd(-.4,.4)),o2);x.start(t);x.stop(t+d+.1)})};
  const bell=(m,t,v)=>{const f=mtof(m);[[1,1,1.5],[2.76,.16,.45],[5.4,.05,.22]].forEach(([k,a,d])=>{const x=A.createOscillator();x.frequency.value=f*k;chain(x,env(t,d,.004,v*a),lb);x.start(t);x.stop(t+d+.1)})};
  const plk=(m,t,v)=>{const x=A.createOscillator();x.type='triangle';x.frequency.value=mtof(m);chain(x,F('lowpass',2600,.7),env(t,.5,.004,v),P(rnd(-.25,.25)),lb);x.start(t);x.stop(t+.55)};
  const pad=(ns,t,d,v)=>{const f=F('lowpass',p.plp||1300,.5),e=A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.9);e.gain.setValueAtTime(v,t+Math.max(1,d-.3));e.gain.linearRampToValueAtTime(0,t+d+.9);chain(f,e,bus);e.connect(rv);
   ns.forEach(m=>{for(const dt of[-9,9]){const x=A.createOscillator();x.type='sawtooth';x.frequency.value=mtof(m);x.detune.value=dt;x.connect(f);x.start(t);x.stop(t+d+1)}})};
  const lead=(m,t,v)=>p.lead==='plk'?plk(m,t,v):p.lead==='mrb'?mrb(m,t,v*1.3,lb):p.lead==='rh'?kNote(lb,true,m,t,v*.8):bell(m,t,v);
  /* forme et mélodie */
  const secAt=b=>{const c=Math.floor(b/32),x=b%32;return x<4?(c?'V':'I'):x<12?'V':x<20?'C':x<24?'B':'C'};
  const PS=p.minor?[0,3,5,7,10]:[0,2,4,7,9],pn=d=>r+12+PS[((d%5)+5)%5]+12*Math.floor(d/5);
  const mk=dens=>{const m=[];let d=5+(Math.random()*3|0);for(let i=0;i<16;i++){if(Math.random()<dens&&!(i%2&&Math.random()<.45)){d=Math.max(2,Math.min(10,d+[-2,-1,-1,0,1,1,2][Math.random()*7|0]));m.push(d)}else m.push(null)}return m};
  const mut=m=>m.map(x=>Math.random()>.22?x:x==null?(Math.random()<.35?5+(Math.random()*3|0):null):Math.random()<.4?null:Math.max(2,Math.min(10,x+(Math.random()<.5?1:-1))));
  const hook=mk(p.ld||.42);let mot=null,sec='',fill=null,skipH=0,n=0;
  sched(L,t=>{
   const s=n%16,bar=Math.floor(n/16),[b,vc]=CH[Math.floor(bar/bpc)%CH.length],ns=vc.map(k=>r+k),first=bar%bpc===0;
   if(s===0){
    const ns2=secAt(bar);
    if(ns2!==sec){sec=ns2;mot=sec==='C'?mut(hook):sec==='B'?mk((p.ld||.42)*.55):null}
    const edge=secAt(bar+1)!==sec;
    fill=edge&&bar%32!==3?(Math.random()<.45?'stop':'fill'):(sec!=='I'&&Math.random()<.06?'cut':null);
   }
   const E={I:{k:0,s:0,h:1,b:bar%32>=2?1:0},V:{k:1,s:1,h:1,b:1},C:{k:1,s:1,h:2,b:1},B:{k:0,s:0,h:1,b:1}}[sec]; // intro : la basse entre à la 3e mesure ; pont : sans grosse caisse ni caisse claire
   const brk=fill&&s>=12&&fill!=='fill',fl=fill==='fill'&&s>=12;
   /* accords */
   if(p.inst==='gtr'){if(on(p.strum||'x..x..x...x.x...',s))strum(ns,t,sec==='I'?.05:sec==='B'?.055:.06,s%4!==0)}
   else if(p.inst==='pad'){if(first&&s===0)pad(ns,t,bpc*16*s16,sec==='C'?.022:.018)}
   else if(p.inst==='mrb'){if(on(p.cp||'x..x..x.x..x.x..',s))mrb(ns[(s>>1)%ns.length]+(Math.random()<.2?12:0),t,.085)}
   else if(first&&s===0)ns.forEach((m,i)=>kNote(bus,p.inst!=='felt',m,t+.02+i*rnd(.02,.05),.075));
   else if(s===10&&Math.random()<.45)ns.slice(1).forEach((m,i)=>kNote(bus,p.inst!=='felt',m,t+i*.03,.045));
   if(p.pad&&sec==='C'&&first&&s===0)pad(ns,t,bpc*16*s16,.012);
   /* mélodie : seulement au refrain et, plus rare, au pont */
   if(mot&&s%2===0){const d=mot[(bar%2)*8+s/2];if(d!=null)lead(pn(d),t+rnd(0,.012),(sec==='C'?.05:.035)*rnd(.85,1.05))}
   /* basse */
   if(E.b&&!brk&&(on(BS,s)||(tr&&on(K,s)))&&(E.b===1||s===0)){
    let m=r+b-12;const nb=CH[Math.floor((bar+1)/bpc)%CH.length][0];
    if(s>=13&&(bar+1)%bpc===0&&Math.random()<.4)m=r+nb-12+(Math.random()<.5?1:-1); // note de passage vers l'accord suivant
    else if(s&&!tr&&Math.random()<.22)m+=Math.random()<.5?12:7;
    const g=tr?gap(K,s):gap(BS,s);bass(t,m,s16*Math.min(g,tr?12:6)*.92,tr?.17:.12);
   }
   /* batterie */
   if(fl){ // roulement avant la partie suivante
    if(bb)snare(t,.035+.02*(s-12));else if(tr){for(let k=0;k<(s>13?3:2);k++)hat(t+k*s16/(s>13?3:2),.03+.01*(s-12))}
    else if(af)conga(t,[300,260,220,190][s-12],.09);else conga(t,[190,160,135,115][s-12],.12);
   }else if(!brk){
    if(E.k&&on(K,s))kick(t,(s===0?.55:.45)*rnd(.92,1.04));
    if(E.s&&on(SN,s)){if(tr||af)clap(t,af?.06:.11);else snare(t,.12);if(pop)clap(t,.04)}
    else if(E.s&&bb&&(s===7||s===15)&&Math.random()<.22)snare(t,.03); // notes fantômes du boom-bap
    if(E.h&&!skipH){
     if(tr&&E.h===2&&s%4===2&&Math.random()<.22){const k=Math.random()<.5?3:4;for(let i=0;i<k;i++)hat(t+i*s16*2/k,.022+.008*i);skipH=1} // roulement de charleston (triolet ou triples croches)
     else if(on(HH,s))hat(t,(s%4===0?.05:.035)*rnd(.75,1.1));
     else if(E.h===2&&(pop||tr))hat(t,.018*rnd(.7,1.1));
     if((pop||bb)&&E.h===2&&s===14&&Math.random()<.6)hat(t,.03,.18); // charleston ouvert
    }else if(skipH)skipH--;
    if(af){if(E.h)shaker(t,(s%2?.035:.02)*rnd(.8,1.1));if(sec!=='I'&&on('x..x..x...x.x...',s))conga(t,s%8<4?260:200,.08);if(E.s&&on('...x..x.....x...',s))rim(t,.05)}
    if(bb&&sec==='C'&&s===6&&Math.random()<.3)rim(t,.04);
   }
   n++;
   return t+s16*(s%2?1-sw:1+sw);
  });
 },
 /* Piano feutré (k:'felt') ou piano électrique type Rhodes (k:'rhodes') : des accords posés doucement,
    égrenés comme à la main, et quelques notes rares, toujours prises dans l'accord : pas de mélodie qui accroche. */
 keys(o,p,L){
  const out=G(p.g??1);amWrap(out,o,p,L);
  const bus=G(1),rv=reverb(),rh=p.k==='rhodes';
  if(rh){const tr=G(1);chain(O(L,'sine',p.trem||4.2),G(.12),tr.gain);chain(bus,tr,out);chain(tr,rv,G(.45),out)} // léger trémolo du Rhodes
  else{const f=F('lowpass',p.lp||1500,.5);chain(bus,f,out);chain(f,rv,G(.6),out)} // le feutre étouffe les aigus
  const beat=60/p.bpm,cl=beat*8,sc=SC[p.scale||'major'],nt=d=>p.root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
  L.pulse={t0:A.currentTime+.15,per:beat*2,amp:p.am?.5:.3};
  let prog=PROG[Math.random()*PROG.length|0],ci=0;
  const bedF=F('lowpass',700,.5),bv=p.bed??.01;bedF.connect(bus);
  const bed=(d,t)=>[d,d+2,d+4].forEach((k,i)=>{ // une nappe très douce sous les notes, qui donne du corps
   const e=A.createGain(),x=A.createOscillator();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(bv,t+2);e.gain.setValueAtTime(bv,t+cl-.5);e.gain.linearRampToValueAtTime(0,t+cl+2);chain(e,bedF);
   x.type='triangle';x.frequency.value=mtof(nt(k)-(i?0:12));x.detune.value=rnd(-6,6);x.connect(e);x.start(t);x.stop(t+cl+2.1);
  });
  const note=(m,t,v)=>kNote(bus,rh,m,t,v);
  sched(L,t=>{
   if(ci&&ci%8===0&&Math.random()<.5)prog=PROG[Math.random()*PROG.length|0];
   const d=prog[ci++%prog.length];
   if(bv)bed(d,t);
   note(nt(d)-12,t,.1);
   [d+2,d+4,d+6].forEach((k,i)=>note(nt(k),t+.04+i*rnd(.03,.08),.055));
   if(Math.random()<.5)[d+2,d+4].forEach((k,i)=>note(nt(k),t+beat*4+i*.05,.035));
   for(let i=1;i<8;i++)if(Math.random()<(p.sp||.16)){const k=[0,2,4,7][Math.random()*4|0];note(nt(d+k)+12,t+i*beat+rnd(0,.03),.03)}
   return t+cl;
  });
 }
};
function layers(bus,list){return list.map(p=>{const L={s:[],tm:[]};try{
 let d=bus;
 if(MOVET.has(p.t)&&!OFF){const pn=A.createStereoPanner();pn.connect(d);L.mva=rnd(.22,.34);const dp=G(moveOn()?L.mva:0);chain(O(L,'sine',1/rnd(20,40)),dp,pn.pan);L.mv=dp;MV.add(L);d=pn}
 if(WARMT.has(p.t)){const f=F('lowpass',warmHz(),.7);f.connect(d);L.wf=f;if(!OFF)WARM.add(f);d=f}
 B[p.t](d,p,L)}catch(e){console.error(e)}return L})}

/* ---------- Lecture du son principal ---------- */
function playTrack(tr,force){
 ctx();
 if(cur&&cur.tr===tr&&!force)return;
 const X=cur?(force?1.5:2):(force?2:4); // fondu enchaîné de 2 s entre deux sons ; montée plus lente quand rien ne jouait
 if(cur)fadeOut(cur,X);
 cur=null;
 if(!tr){media();return}
 const bus=G(0);bus.connect(trkG);
 eqFade(bus.gain,1,X);
 cur={tr,bus,Ls:layers(bus,tr.L)};
 evoStart();
 media();
}
/* Fondu à puissance constante : le son qui arrive suit un sinus, celui qui part un cosinus.
   La somme des deux garde le même niveau, sans creux au milieu ni à-coup (12 petites rampes, aucun saut de valeur). */
function eqFade(p,to,d){
 const t=AC.currentTime,v0=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v0,t);
 for(let i=1;i<=12;i++){const x=i/12,k=to>v0?Math.sin(x*Math.PI/2):1-Math.cos(x*Math.PI/2);p.linearRampToValueAtTime(v0+(to-v0)*k,t+d*x)}
}
function fadeOut(c,d=3){
 eqFade(c.bus.gain,0,d);
 c.Ls.forEach(L=>{L.dead=true});
 setTimeout(()=>{stopLs(c.Ls);c.bus.disconnect()},d*1000+300);
}
function bell(t,f,a,pan){const pn=P(pan);pn.connect(master);[[f,a],[f*2.76,a*.32],[f*5.4,a*.14],[f*.75,a*.55]].forEach(([fr,am])=>{const x=AC.createOscillator();x.frequency.value=fr;chain(x,env(t,4.5,.008,am),pn);x.start(t);x.stop(t+4.6)})}
function chime(n=1,a=.22){if(!AC)return;for(let k=0;k<n;k++)bell(AC.currentTime+.05+k*1.1,523.25,a,0)}
/* Bol chantant : attaque très douce, longue résonance. Pour le recentrage et les séances guidées. */
function bowl(a=.06,f=196,t){
 if(!AC)return;t=t??AC.currentTime+.03;
 [[1,1,9],[1.0035,.55,9],[2.71,.32,6],[5.1,.11,3.6],[8.3,.045,2.2]].forEach(([k,am,d])=>{
  const x=AC.createOscillator(),e=AC.createGain();x.frequency.value=f*k;
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a*am,t+.015);e.gain.exponentialRampToValueAtTime(.0001,t+d);
  x.connect(e);e.connect(master);x.start(t);x.stop(t+d+.1)});
}
function bowls(n=1,a=.06,gap=2.4){if(!AC)return;for(let k=0;k<n;k++)bowl(a*(1+k*.12),196,AC.currentTime+.03+k*gap)}

/* ---------- Ambiances du mixeur, par-dessus le son principal ---------- */
const AMBL={};
function ambSet(id,v){
 if(!AC)return;
 const g=v>0?v*v*1.4:0;let a=AMBL[id];
 if(!a&&g>0){const d=AMB.find(x=>x.id===id);if(!d)return;const bus=G(0);bus.connect(pauseG);a=AMBL[id]={bus,Ls:layers(bus,d.L)}}
 if(!a)return;
 clearTimeout(a.kill);a.bus.gain.setTargetAtTime(g,AC.currentTime,.3);
 if(!g)a.kill=setTimeout(()=>{stopLs(a.Ls);a.bus.disconnect();delete AMBL[id]},2500);
}

/* ---------- Fichiers son pour le mode nuit ----------
   On calcule une boucle de quelques minutes, dont la fin se fond dans le début,
   puis on l'encode en WAV : un vrai fichier continue de jouer écran éteint. */
async function renderLoop(list,secs,o={}){
 const sr=o.sr||24000,xf=6,len=Math.round(sr*(secs+xf));
 const off=new OfflineAudioContext(2,len,sr),job={q:[],end:secs+xf};
 const inOff=f=>{const kA=A,kO=OFF;A=off;OFF=job;try{f()}finally{A=kA;OFF=kO}};
 inOff(()=>{
  const bus=off.createGain();let end=bus;
  if(o.lp){const f=off.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;bus.connect(f);end=f}
  end.connect(off.destination);
  layers(bus,list);
 });
 for(let s=2;s<secs+xf;s+=2)off.suspend(s).then(()=>{inOff(()=>job.q.forEach(go=>go(s+3)));off.resume()});
 const buf=await off.startRendering();
 const n=Math.round(sr*secs),x=Math.round(sr*xf);
 const chs=[0,1].map(c=>{const d=buf.getChannelData(c),y=d.slice(0,n);for(let i=0;i<x;i++){const a=i/x;y[i]=d[i]*Math.sqrt(a)+d[n+i]*Math.sqrt(1-a)}return y});
 let s2=0,pk=0,m=0;for(const y of chs)for(let i=0;i<n;i+=3){s2+=y[i]*y[i];pk=Math.max(pk,Math.abs(y[i]));m++}
 const k=Math.min(.14/Math.max(1e-4,Math.sqrt(s2/m)),.9/Math.max(1e-4,pk)),b=+(o.bal||0),kl=k*(b>0?1-b:1),kr=k*(b<0?1+b:1);
 for(let i=0;i<n;i++){chs[0][i]*=kl;chs[1][i]*=kr}
 return wav(chs,sr);
}
function wav(chs,sr){
 const n=chs[0].length,buf=new ArrayBuffer(44+n*4),v=new DataView(buf),pcm=new Int16Array(buf,44);
 const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
 v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
 const L=chs[0],R=chs[1];
 for(let i=0,j=0;i<n;i++,j+=2){pcm[j]=Math.max(-1,Math.min(1,L[i]))*32767;pcm[j+1]=Math.max(-1,Math.min(1,R[i]))*32767}
 return new Blob([buf],{type:'audio/wav'});
}
