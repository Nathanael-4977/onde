/* Onde : l'application (état, minuteur, interface, objectif, pause active, mixeur, mode nuit, statistiques). */
const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dkey=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today=()=>dkey(new Date());
const SITE='https://nathanael-4977.github.io/onde/';
const TOPWIN=(()=>{try{return window.top===window}catch(e){return false}})();
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* Petit bus d'événements : les modules (pensées, voix, sauvegarde) s'y abonnent ; l'application ne dépend pas d'eux. */
const HK={};
const hook=(e,f)=>(HK[e]||(HK[e]=[])).push(f);
const emit=(e,d)=>(HK[e]||[]).forEach(f=>{try{f(d)}catch(x){console.error(x)}});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- État, gardé sur cet appareil ---------- */
/* v : version du format des données (pour les migrations, et une future synchronisation). */
const SCHEMA=3; // 3 : vitesse de voix par défaut plus posée, réglage du fractionné
const NIGHT0={snd:'pluie',fade:30,al:true,time:'07:00',wsnd:'aube',ramp:20,keep:false,vol:.5};
const VOICE0={uri:'',vol:.9,rate:.88,off:false};
const DEF=()=>({v:SCHEMA,vol:.6,int:'moyenne',mode:'50',work:'f1',brk:'p1',day:today(),n:0,min:0,out:'sp',bal:0,stop:0,long:true,hist:{},last:{},
 amb:{},mixT:1,mixes:[],ses:[],land:'auto',evo:true,act:true,wl:false,exo:-1,goal:'',sv:'7',night:{...NIGHT0},
 notes:[],psF:'todo',rf:0,warm:0,move:false,voice:{...VOICE0},wallF:'all',hiit:'30-15',lum:1,warmL:'off',pulseV:true});
let st=DEF();
const KEY='onde-v1';
const SESMAX=4000;
let saveT;
function saveNow(){clearTimeout(saveT);try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
const save=()=>{clearTimeout(saveT);saveT=setTimeout(saveNow,200)};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}

const TR={};
PL.forEach(p=>p.tracks.forEach(t=>{t.pl=p;TR[t.id]=t}));
const PLID=Object.fromEntries(PL.map(p=>[p.id,p]));PLID.mix=MIXPL;
const sceneOf=tr=>tr.scn||tr.pl.scn||tr.pl.id;
/* les mélanges enregistrés deviennent des sons de la playlist « Mes mélanges » */
function buildMixes(){
 MIXPL.tracks.forEach(t=>delete TR[t.id]);
 MIXPL.tracks=(st.mixes||[]).filter(m=>TR[m.base]).map(m=>{const b=TR[m.base],ad=AMB.filter(a=>m.amb[a.id]).map(a=>a.n.toLowerCase());
  return{id:m.id,name:m.name,desc:b.name+(ad.length?' + '+ad.join(', '):''),pl:MIXPL,L:b.L,bin:b.bin,scn:SCN[m.scn]?m.scn:sceneOf(b),amb:m.amb,mt:m.mt??1,base:m.base}});
 MIXPL.tracks.forEach(t=>TR[t.id]=t);
}
const allPL=()=>MIXPL.tracks.length?[...PL,MIXPL]:PL;
function fix(){
 for(const k of['hist','last','amb'])if(!st[k]||typeof st[k]!=='object'||Array.isArray(st[k]))st[k]={};
 for(const k of['mixes','ses'])if(!Array.isArray(st[k]))st[k]=[];
 st.night=Object.assign({},NIGHT0,st.night||{});
 st.voice=Object.assign({},VOICE0,st.voice&&typeof st.voice==='object'?st.voice:{});
 st.voice.vol=Math.max(0,Math.min(1,+st.voice.vol||0));st.voice.rate=Math.max(.6,Math.min(1.15,+st.voice.rate||VOICE0.rate));st.voice.off=!!st.voice.off;if(typeof st.voice.uri!=='string')st.voice.uri='';
 if((+st.v||1)<3&&st.voice.rate===.85)st.voice.rate=VOICE0.rate; // ancienne valeur par défaut, jamais modifiée
 if(!HIIT[st.hiit])st.hiit='30-15';
 if(st.sur&&!(typeof st.sur.mt0==='number'&&st.sur.amb&&SURPRISES.some(x=>x.id===st.sur.id)))delete st.sur;
 st.lum=Math.max(.3,Math.min(1,+st.lum||1));if(!['off','auto','on'].includes(st.warmL))st.warmL='off';st.pulseV=st.pulseV!==false;
 if(!Array.isArray(st.notes))st.notes=[];
 st.notes=st.notes.filter(n=>n&&typeof n.text==='string'&&n.text.trim()).map(n=>({id:String(n.id||uid()),t:+n.t||Date.now(),text:n.text.slice(0,500),goal:typeof n.goal==='string'?n.goal:'',sid:String(n.sid||''),done:!!n.done}));
 st.rf=[0,10,15,20].includes(+st.rf)?+st.rf:0;
 st.warm=Math.max(0,Math.min(1,+st.warm||0));st.move=!!st.move;
 if(!['all','ok','mi','non'].includes(st.wallF))st.wallF='all';
 if(!['todo','all'].includes(st.psF))st.psF='todo';
 st.ses=st.ses.filter(s=>s&&typeof s==='object'&&+s.t>0);if(st.ses.length>SESMAX)st.ses.splice(0,st.ses.length-SESMAX);
 // durées impossibles (ancien bug du mode Libre : des centaines de milliers d'heures) : on les retire et on recalcule la journée
 st.ses=st.ses.filter(s=>!(+s.m>1440));
 for(const d in st.hist)if(!(+st.hist[d]<=1440)){const m=st.ses.filter(s=>isFocus(s)&&dkey(new Date(s.t))===d).reduce((a,s)=>a+(+s.m||0),0);if(m)st.hist[d]=Math.min(1440,m);else delete st.hist[d]}
 if(!(+st.min<=1440))st.min=0;
 st.v=SCHEMA;
 if(typeof st.mixT!=='number')st.mixT=1;
 buildMixes();
 if(!TR[st.work]||['break','medit'].includes(TR[st.work].pl.kind))st.work='f1';
 if(st.brk!=='none'&&!(TR[st.brk]&&['break','nature'].includes(TR[st.brk].pl.kind)))st.brk='p1';
 if(!MODES.hasOwnProperty(st.mode))st.mode='50';
 if(!['auto','hasard','heure'].includes(st.land)&&!SCN[st.land])st.land='auto';
 if(typeof st.goal!=='string')st.goal='';
 if(st.day===today()&&st.min&&!st.hist[st.day])st.hist[st.day]=st.min;
 if(st.day!==today()){st.day=today();st.n=0;st.min=0}
}
fix();
/* sp : séance spéciale en cours ({k:'rit'} rituel de 5 minutes, {k:'gd'} séance guidée), qui remplace le minuteur.
   sid : identifiant de la session de travail, pour y rattacher les pensées notées. */
const run={phase:'work',left:0,endAt:0,on:false,started:false,t0:0,acc:0,logged:0,big:false,stopAt:0,wound:false,sp:null,sid:uid(),rfN:0,rfUntil:0,rfMsg:''};
const TM=()=>run.sp?[run.sp.len/60000,0]:MODES[st.mode];
const phaseLen=()=>{if(run.sp)return run.sp.len;const m=MODES[st.mode];if(!m)return 0;return(run.phase==='work'?m[0]:run.big?Math.min(m[1]*3,30):m[1])*60000};
run.left=phaseLen();
let view=null,libre=null;

/* ---------- Journal des sessions ---------- */
/* k : work (Pomodoro), libre, rit (5 minutes), sport, medit. Seuls les trois premiers comptent comme concentration. */
function isFocus(s){return !s.k||s.k==='work'||s.k==='libre'||s.k==='rit'} // fonction déclarée : fix() s'en sert dès le démarrage
function pushSes(o){st.ses.push(o);if(st.ses.length>SESMAX)st.ses.splice(0,st.ses.length-SESMAX)}
function logSession(min,tr,kind,full,k){
 const d=today();if(st.day!==d){st.day=d;st.n=0;st.min=0}
 st.hist[d]=(st.hist[d]||0)+min;
 if(kind==='work'){st.min+=min;if(full)st.n++}
 pushSes({t:Date.now(),m:min,pl:tr?tr.pl.id:'',tr:tr?tr.id:'',g:kind==='work'?st.goal:'',r:null,k:k||kind,id:run.sid});
 saveNow();renderStats();
}
function logOther(min,tr,k){if(min<1)return;pushSes({t:Date.now(),m:min,pl:tr?tr.pl.id:'',tr:tr?tr.id:'',g:'',r:null,k,id:run.sid});saveNow();renderStats()}
/* écoute libre : chaque minute écoutée compte, sauf les sons du soir et de pause */
function logLibre(){
 if(TM())return;
 const tot=run.acc+(run.on?Date.now()-run.t0:0),un=tot-run.logged;if(un<60000)return;
 const m=Math.floor(un/60000),tr=cur?cur.tr:libre||TR[st.work];run.logged+=m*60000;
 if(m>720)return; // plus de 12 h d'un coup : ce n'est pas de l'écoute
 if(!tr||['soir','break','medit'].includes(tr.pl.kind))return;
 if(tr.pl.kind==='sport')logOther(m,tr,'sport');else logSession(m,tr,'libre');
}

/* ---------- Touches multimédia et contrôles du système ---------- */
function media(){
 const ms=navigator.mediaSession;if(!ms)return;
 try{
  if(NI.on){ms.metadata=new MediaMetadata({title:'Bonne nuit',artist:'Onde',album:'Mode nuit'});ms.playbackState='playing';return}
  const tr=cur?cur.tr:null;
  ms.metadata=new MediaMetadata({title:tr?tr.name:'Silence',artist:'Onde',album:tr?tr.pl.name:'Pause'});
  ms.playbackState=run.on?'playing':'paused';
 }catch(e){}
}
try{
 const ms=navigator.mediaSession;
 if(ms){ms.setActionHandler('play',()=>{if(!run.on&&!NI.on)start()});ms.setActionHandler('pause',()=>{if(run.on)pause()});ms.setActionHandler('nexttrack',()=>{if(!NI.on)nextTrack()})}
}catch(e){}
let WL=null;
async function lockScreen(){
 const want=(NI.on&&st.night.keep)||(st.wl&&run.on)||(run.on&&run.sp&&run.sp.k==='gd'); // séance guidée : l'écran reste allumé pour que la voix continue
 try{
  if(want&&!WL&&'wakeLock' in navigator){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}
  else if(!want&&WL){const w=WL;WL=null;await w.release()}
 }catch(e){}
}

/* ---------- Minuteur ---------- */
const fmt=ms=>{const s=Math.max(0,Math.round(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function phaseTrack(){if(run.sp)return run.sp.tr;if(!MODES[st.mode])return libre||TR[st.work];return run.phase==='work'?TR[st.work]:(st.brk==='none'?null:TR[st.brk])}
function start(){
 audioOn();
 run.on=true;run.started=true;
 run.t0=Date.now();if(TM())run.endAt=Date.now()+run.left;
 if(st.stop&&!run.stopAt)run.stopAt=Date.now()+st.stop*60000;
 playTrack(phaseTrack());
 ambSync();lockScreen();
 ui();emit('start');
}
function pause(){
 if(!TM())logLibre();
 run.on=false;run.stopAt=0;
 if(TM())run.left=run.endAt-Date.now();else run.acc+=Date.now()-run.t0;
 audioOff(()=>!run.on); // fondu de 0,35 s, puis on met le son en veille
 lockScreen();media();ui();emit('pause');
}
function setPhase(p){run.phase=p;if(p==='work'){run.big=false;run.sid=uid()}run.left=phaseLen();run.wound=false;run.rfN=0;ACT.forced=false;if(run.on)run.endAt=Date.now()+run.left;actReset()}
function nextPhase(auto){
 if(run.sp){spEnd();return}
 const m=MODES[st.mode];if(!m)return;
 if(run.phase==='work'){
  const done=auto?m[0]:Math.floor((phaseLen()-run.left)/60000);
  if(done>=1)logSession(done,cur?cur.tr:TR[st.work],'work',auto);
  showBilan(done>=1&&st.goal?st.ses.length-1:-1,run.sid);
  run.big=!!(auto&&st.long&&st.n>0&&st.n%4===0);setPhase('break');chime(1);
  toast(run.big?'Grande pause de '+phaseLen()/60000+' minutes. Bravo pour ces 4 sessions !':'C\'est la pause. Lève-toi, bouge un peu.');
  actPick(1);
 }else{setPhase('work');hideBilan();chime(2);toast('On reprend le travail.')}
 if(run.on){ctx();playTrack(phaseTrack())}
 ui();
}
function resetTimer(){spCancel();logLibre();if(run.started)run.sid=uid();run.rfN=0;ACT.forced=false;run.big=false;run.phase='work';run.left=phaseLen();run.acc=0;run.logged=0;run.t0=Date.now();run.wound=false;if(run.on&&TM())run.endAt=Date.now()+run.left;else if(!run.on)run.started=false;actReset()} // à l'arrêt : de nouveau « Prêt à commencer »
function tick(){
 if(TM()){run.t0=Date.now();run.acc=0;run.logged=0} // sous minuteur, le chrono de l'écoute libre reste à zéro : passer à « Libre » part de maintenant (et non de 1970)
 if(run.on&&TM()){
  run.left=run.endAt-Date.now();
  if(!run.sp&&st.evo&&run.phase==='work'&&run.left<=120000&&run.left>0)windDown();
  if(run.left<=0&&!(run.sp&&run.sp.done))nextPhase(true);
 }
 if(run.on&&run.stopAt&&Date.now()>=run.stopAt){run.stopAt=0;if(cur){fadeOut(cur,10);cur=null}setTimeout(()=>{if(run.on&&!cur)pause()},10500);toast('Arrêt automatique : le son s\'éteint doucement.')}
 if(run.on&&!TM()&&Date.now()-run.t0+run.acc-run.logged>=300000)logLibre();
 refocusTick();emit('tick');
 if(++hrT>=60){hrT=0;lumApply();if(st.land==='heure')ui()} // le paysage et la lumière chaude suivent l'heure : on vérifie toutes les 30 s
 drawFace();
}
let hrT=0;
setInterval(tick,500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();ui();lockScreen()}});
addEventListener('pagehide',()=>{logLibre();saveNow()});

/* Session qui évolue : la pulsation monte en 5 minutes, puis s'adoucit dans les 2 dernières minutes */
function evoStart(){
 if(!cur)return;
 const work=TM()&&run.phase==='work';
 cur.Ls.forEach(L=>{
  if(!L.am)return;
  if(st.evo&&work){const el=(phaseLen()-run.left)/1000;amRamp(L,Math.min(1,.3+.7*el/300),1,Math.max(.1,300-el))}
  else amRamp(L,1,1,.2);
 });
 run.wound=false;
 if(st.evo&&work&&run.left<=120000)windDown();
}
function windDown(){
 if(run.wound||!cur||!AC)return;run.wound=true;
 const s=Math.max(5,run.left/1000-4);
 cur.Ls.forEach(L=>amRamp(L,L.amk??1,.4,s));
 const g=cur.bus.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(.7,t+s);
}

/* choisir un son : il se lance tout de suite */
function choose(tr){
 const p=tr.pl,k=p.kind;
 if(k==='medit'){gdStart(tr);return}
 if(run.sp&&run.sp.k==='rit'&&!run.sp.done&&(k==='work'||k==='nature')){ // pendant les 5 minutes, on peut changer d'ambiance
  run.sp.tr=tr;st.work=tr.id;st.last[p.id]=tr.id;view=p.id;if(run.on)playTrack(tr);else start();save();ui();return;
 }
 if(run.sp)resetTimer();
 const prev=cur?cur.tr:phaseTrack();
 st.last[p.id]=tr.id;view=p.id;
 if(SUR){if(!tr.amb){st.mixT=SUR.mt0;setTrk()}SUR=null;delete st.sur}
 if(tr.amb){st.amb={...tr.amb};st.mixT=tr.mt;setTrk()}
 else if(prev&&prev.amb){st.amb={};st.mixT=1;setTrk()}
 if((k==='soir'||k==='sport')&&MODES[st.mode]){st.mode='libre';resetTimer();toast(k==='sport'?'Minuteur coupé : le chrono compte ton temps d\'effort.':'Minuteur coupé : écoute libre pour la détente.')}
 const asBreak=k==='break'||(k==='nature'&&TM()&&run.started&&run.phase==='break');
 if(asBreak)st.brk=tr.id;else st.work=tr.id;
 if(!TM()){logLibre();libre=tr}
 else{const want=asBreak?'break':'work';if(run.phase!==want)setPhase(want)}
 if(run.on){playTrack(tr);ambSync()}else start();
 if(!$('#mixer').hidden)renderMixer();
 mixBadge();save();ui();
}
function nextTrack(){
 const pl=cur?cur.tr.pl:PLID[view]||TR[st.work].pl,i=cur?pl.tracks.indexOf(cur.tr):-1;
 choose(pl.tracks[(i+1)%pl.tracks.length]);
}

/* ---------- Séances spéciales : 5 minutes pour démarrer, séances guidées ---------- */
const RIT=5*60000;
const ritTrack=()=>{const t=TR[st.work];return t&&['work','nature'].includes(t.pl.kind)?t:TR.l1};
function spCancel(){if(!run.sp)return;const k=run.sp.k;run.sp=null;ritHide();emit('spstop',k)}
function ritStart(){
 if(NI.on||(run.on&&!run.sp))return;
 spCancel();logLibre();hideBilan();actReset();ACT.forced=false;
 run.sp={k:'rit',len:RIT,tr:ritTrack()};run.phase='work';run.big=false;run.left=RIT;run.wound=false;run.sid=uid();run.rfN=0;
 if(run.on){run.endAt=Date.now()+RIT;playTrack(run.sp.tr);ui()}else start();
 toast('5 minutes, sans pression. À la fin, tu choisis.');
}
function spEnd(){
 const sp=run.sp;if(!sp||sp.done)return;
 sp.done=true;run.left=0;
 if(sp.k==='rit'){
  logSession(Math.round(sp.len/60000),cur?cur.tr:sp.tr,'work',false,'rit');
  bowls(2,.05);renderRit();ui();
  return;
 }
 // séance guidée : les derniers bols ont sonné, le fond s'efface, puis tout s'arrête
 logOther(Math.round(sp.len/60000),sp.tr,'medit');emit('gdend');
 if(cur){fadeOut(cur,8);cur=null}
 ui();
 setTimeout(()=>{if(run.sp!==sp)return;run.sp=null;if(run.on)pause();resetTimer();run.started=false;ui();toast('Séance terminée. Prends ton temps avant de te lever.')},8500);
}
function renderRit(){
 const c=$('#ritC');
 c.innerHTML=`<p class="rt">5 minutes, c'est fait.</p><p class="rs">Le plus dur était de commencer. Et maintenant ?</p>
  <div class="row"><button class="gl pri" data-rit="go">Continuer : Pomodoro de 25 min</button><button class="gl soft" data-rit="more">Encore 5 minutes</button><button class="gl soft" data-rit="stop">M'arrêter là</button></div>`;
 c.hidden=false;cardsUI();
}
function ritHide(){const c=$('#ritC');if(c){c.hidden=true;cardsUI()}}
$('#ritC').addEventListener('click',e=>{
 const b=e.target.closest('[data-rit]');if(!b||!run.sp||run.sp.k!=='rit')return;
 const a=b.dataset.rit;
 if(a==='more'){Object.assign(run.sp,{done:false,len:RIT});run.left=RIT;run.endAt=Date.now()+RIT;ritHide();if(!run.on)start();ui();return}
 if(a==='go'){
  const tr=run.sp.tr;run.sp=null;ritHide();
  st.mode='25';if(tr&&['work','nature'].includes(tr.pl.kind))st.work=tr.id;
  run.phase='work';run.big=false;run.left=phaseLen();run.wound=false;run.rfN=0;run.endAt=Date.now()+run.left;save();
  if(!run.on)start();ui();toast('C\'est parti pour 25 minutes.');return;
 }
 run.sp=null;ritHide();if(run.on)pause();resetTimer();run.started=false;ui();toast('Bravo d\'avoir commencé.');
});
function gdStart(tr){
 const sc=SEANCES[tr.gd];if(!sc||NI.on)return;
 if(run.sp&&run.sp.k==='gd'&&run.sp.tr===tr&&!run.sp.done){if(!run.on)start();return}
 // ce qui a déjà été fait de la session de travail est gardé
 if(!run.sp&&run.started&&MODES[st.mode]&&run.phase==='work'){const done=Math.floor((phaseLen()-run.left)/60000);if(done>=1)logSession(done,cur?cur.tr:TR[st.work],'work',false)}
 if(!run.sp&&!MODES[st.mode])logLibre();
 spCancel();hideBilan();actReset();ACT.forced=false;
 run.sp={k:'gd',len:sc.min*60000,tr};run.phase='work';run.big=false;run.left=run.sp.len;run.wound=false;run.acc=0;run.logged=0;run.rfN=0;
 view=tr.pl.id;st.last[tr.pl.id]=tr.id;save();
 emit('gdstart',tr);
 if(run.on){run.endAt=Date.now()+run.left;playTrack(tr);ambSync();lockScreen();media();ui()}else start();
}

/* ---------- Carillon de recentrage : un bol très doux toutes les 10, 15 ou 20 minutes de travail ---------- */
const workEl=()=>TM()?phaseLen()-run.left:run.acc+(run.on?Date.now()-run.t0:0);
function refocusTick(){
 const n=+st.rf;if(!n||!run.on||run.phase!=='work'||NI.on||(run.sp&&(run.sp.k==='gd'||run.sp.done))||(cur&&cur.tr.pl.kind==='sport'))return;
 const k=Math.floor(workEl()/(n*60000));
 if(k>run.rfN){run.rfN=k;if(!(TM()&&run.left<60000))refocus()} // pas juste avant la fin : la cloche de fin suffit
}
function refocus(){
 bowl(.045,233);
 run.rfMsg=st.goal?'Toujours sur ton objectif ?':'Toujours sur ta tâche ?';run.rfUntil=Date.now()+6000;
 const d=$('.dial');d.classList.remove('rf');void d.offsetWidth;d.classList.add('rf');drawFace();
}

/* ---------- Objectif de session ---------- */
let goalEdit=false,goalKey='';
const ICPEN='<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const ICPLUS='<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
function renderGoal(){
 const box=$('#goalR'),show=$('#bilan').hidden&&(run.phase==='work'||!TM())&&!(run.sp&&run.sp.k==='gd');
 box.hidden=!show;if(!show)return;
 const key=goalEdit?'edit':'v'+st.goal;if(key===goalKey)return;goalKey=key;
 if(goalEdit){
  box.innerHTML=`<form class="gform" id="gForm"><input id="gIn" maxlength="90" placeholder="Ex. : finir l'introduction du rapport" aria-label="Objectif de cette session" autocomplete="off"><button class="gl pri">OK</button></form>`;
  const i=$('#gIn');i.value=st.goal;i.focus();return;
 }
 box.innerHTML=st.goal?`<button class="gpill set" id="gEd" title="Modifier l'objectif">${ICPEN}<span>Objectif : <b>${esc(st.goal)}</b></span></button>`
  :`<button class="gpill" id="gEd">${ICPLUS}<span>Écrire l'objectif de cette session</span></button>`;
}
$('#goalR').addEventListener('click',e=>{if(e.target.closest('#gEd')){goalEdit=true;renderGoal()}});
$('#goalR').addEventListener('submit',e=>{e.preventDefault();st.goal=$('#gIn').value.trim();goalEdit=false;save();renderGoal();if(st.goal)toast('Objectif noté. Bonne session !')});
$('#goalR').addEventListener('keydown',e=>{if(e.key==='Escape'&&goalEdit){e.stopPropagation();goalEdit=false;renderGoal()}});
$('#goalR').addEventListener('focusout',e=>{if(goalEdit&&!e.currentTarget.contains(e.relatedTarget)){st.goal=$('#gIn').value.trim();goalEdit=false;save();setTimeout(renderGoal)}});
/* Bilan de fin de session : l'objectif (c'est fait ?) et les pensées notées pendant la session. */
let bil={i:-1,sid:''};
function showBilan(i,sid){bil={i,sid:sid||''};renderBilan()}
function renderBilan(){
 const s=st.ses[bil.i],goal=!!(s&&s.g&&!s.r),notes=psOf(bil.sid);
 if(!goal&&!notes.length){$('#bilan').hidden=true;goalKey='';cardsUI();return}
 $('#bilan').innerHTML=(goal?`<p>Session terminée. <q>${esc(s.g)}</q> : c'est fait ?</p><div class="row"><button class="gl soft" data-r="ok">Fini</button><button class="gl soft" data-r="mi">À moitié</button><button class="gl soft" data-r="non">Pas encore</button></div>`:'')
  +(notes.length?psBilanHTML(notes,!goal):'');
 $('#bilan').hidden=false;goalKey='';cardsUI();
}
function hideBilan(){$('#bilan').hidden=true;bil={i:-1,sid:''};goalKey='';cardsUI()}
const cardsUI=()=>$('#stage').classList.toggle('brk',!$('#act').hidden||!$('#bilan').hidden||!$('#ritC').hidden); // le cadran rapetisse pour leur faire de la place
$('#bilan').addEventListener('click',e=>{
 if(e.target.closest('[data-bclose]')){hideBilan();ui();return}
 const b=e.target.closest('[data-r]');if(!b||!st.ses[bil.i])return;
 const r=b.dataset.r;st.ses[bil.i].r=r;
 if(r==='ok'){st.goal='';toast('Bravo ! Un objectif de plus.')}else toast('L\'objectif reste noté pour la prochaine session.');
 saveNow();renderBilan();renderStats();ui();
});

/* ---------- Pause active ---------- */
const ACT={i:0,run:false,done:false,t0:0,plan:[],cur:-1,iv:null,forced:false}; // forced : ouverte avec P en dehors de la pause
function actPick(step){if(st.exo<0)st.exo=-1;st.exo=((st.exo+step)%EXO.length+EXO.length)%EXO.length;ACT.i=st.exo;actReset();save()}
function actReset(){clearInterval(ACT.iv);ACT.run=false;ACT.done=false;ACT.cur=-1;$('#act').innerHTML=''}
function renderAct(){
 const e=EXO[ACT.i],running=ACT.run&&!ACT.done;let v='';
 if(ACT.done)v='<div class="actv"><div class="now">Bien joué.</div></div>';
 else if(running)v=e.br?'<div class="actv"><div class="bub"><i id="bubI"></i><span id="bubL"></span></div><div class="cap" id="actC"></div></div>'
  :'<div class="actv"><div class="now" id="actL"></div><div class="sec" id="actS"></div><div class="actbar"><i id="actB"></i></div></div>';
 const btn=running?'<button class="gl soft" id="actStop">Arrêter</button>':`<button class="gl soft" id="actGo">${ACT.done?'Recommencer':e.s&&!e.s.length?'C\'est fait':'Commencer'}</button>`;
 $('#act').innerHTML=`<div class="acth"><span class="k">${ACT.forced?'Respiration':'Pause active'}</span><button class="lnk" id="actNext">Autre idée</button>${ACT.forced?'<button class="lnk nx" id="actClose">Fermer</button>':''}</div><h3>${esc(e.n)}</h3>${running?'':`<p>${esc(e.d)}</p>`}${v}${btn}`;
}
function softBell(n=1){if(AC&&AC.state==='running')for(let k=0;k<n;k++)bell(AC.currentTime+.02+k*.5,784,.045,0)}
function actGo(){
 const e=EXO[ACT.i];
 if(e.s&&!e.s.length){ACT.done=true;renderAct();return}
 ACT.plan=e.br?Array.from({length:e.c},(_,c)=>e.br.map(([d,l])=>[d,l,c+1])).flat():e.s.map(([d,l])=>[d,l]);
 ACT.run=true;ACT.done=false;ACT.cur=-1;ACT.t0=Date.now();renderAct();actTick();clearInterval(ACT.iv);ACT.iv=setInterval(actTick,250);
}
function actTick(){
 if(!ACT.run)return;
 const e=EXO[ACT.i],el=(Date.now()-ACT.t0)/1000;let acc=0,idx=-1;
 for(let i=0;i<ACT.plan.length;i++){if(el<acc+ACT.plan[i][0]){idx=i;break}acc+=ACT.plan[i][0]}
 if(idx<0){clearInterval(ACT.iv);ACT.run=false;ACT.done=true;softBell(2);renderAct();if(ACT.forced)setTimeout(()=>{if(ACT.forced&&ACT.done)actClose()},4000);return}
 const[d,l,c]=ACT.plan[idx];
 if(idx!==ACT.cur){
  ACT.cur=idx;if(idx>0)softBell();
  if(e.br){const i=$('#bubI');if(i){void i.offsetWidth;i.style.transitionDuration=d+'s';if(l==='Inspire')i.style.transform='scale(1)';else if(l==='Expire')i.style.transform='scale(.45)'}$('#bubL').textContent=l}
  else{$('#actL').textContent=l;const b=$('#actB');b.style.transition='none';b.style.width='0';void b.offsetWidth;b.style.transition=`width ${d}s linear`;b.style.width='100%'}
 }
 if(e.br)$('#actC').textContent=`Respiration ${c} sur ${e.c}`;else $('#actS').textContent=Math.ceil(acc+d-el)+' s';
}
$('#act').addEventListener('click',e=>{
 if(e.target.closest('#actNext')){actPick(1);renderAct()}
 else if(e.target.closest('#actGo'))actGo();
 else if(e.target.closest('#actStop')){actReset();renderAct()}
 else if(e.target.closest('#actClose'))actClose();
});
function actClose(){ACT.forced=false;ACT.i=Math.max(0,st.exo);actReset();ui()}
/* P : lance (ou arrête) l'exercice de la pause ; en dehors de la pause, ouvre une respiration guidée sans arrêter le minuteur */
function actKey(){
 if(NI.on)return;
 if(!$('#act').hidden){if(ACT.run){actReset();if(ACT.forced)actClose();else renderAct()}else actGo();return}
 ACT.forced=true;ACT.i=Math.max(0,EXO.findIndex(x=>x.id==='coh'));actReset();ui();actGo();
}

/* ---------- Mixeur ---------- */
function ambSync(){for(const a of AMB)ambSet(a.id,run.on?(st.amb[a.id]||0):0)}
function mixBadge(){const n=Object.keys(st.amb).length;$('#mixN').hidden=!n;$('#mixN').textContent=n}
function renderMixer(){
 const tr=cur?cur.tr:phaseTrack();
 $('#mxCur').textContent=tr?tr.name:'Silence';$('#mxT').value=st.mixT;
 surLine();
 $('#mxList').innerHTML=AMB.map(a=>{const v=st.amb[a.id]||0;return`<div class="mxr${v?'':' off'}"><label for="mx-${a.id}">${esc(a.n)}<small>${v?Math.round(v*100)+' %':'Coupé'}</small></label><input type="range" id="mx-${a.id}" data-a="${a.id}" min="0" max="1" step="0.01" value="${v}"></div>`}).join('');
}
$('#mxList').addEventListener('input',e=>{
 const id=e.target.dataset.a;if(!id)return;const v=+e.target.value;
 if(v>.005)st.amb[id]=v;else delete st.amb[id];
 if(!run.on&&v>.005&&!NI.on)start();else if(run.on)ambSet(id,v);
 const r=e.target.closest('.mxr');r.classList.toggle('off',!st.amb[id]);r.querySelector('small').textContent=st.amb[id]?Math.round(v*100)+' %':'Coupé';
 mixBadge();save();
});
$('#mxT').oninput=e=>{st.mixT=+e.target.value;setTrk();save()};
const warmLab=v=>v<.02?'Désactivée':v<.35?'Légère':v<.7?'Moyenne':'Forte';
function comfortUI(){
 $('#warm').value=st.warm;$('#warmV').textContent=warmLab(+st.warm);$('#move').checked=!!st.move;
 const blocked=st.move&&Math.abs(+st.bal)>=.02;
 $('#moveH').textContent=blocked?'En pause : tu as réglé l\'équilibre gauche/droite dans les réglages. Remets-le au centre pour retrouver le mouvement.'
  :'Le vent, les vagues, les oiseaux, les grillons et l\'orage glissent très lentement d\'une enceinte à l\'autre (un aller-retour toutes les 20 à 40 secondes).';
 $('#moveH').classList.toggle('warn',blocked);
}
$('#warm').oninput=e=>{st.warm=+e.target.value;setWarm();$('#warmV').textContent=warmLab(st.warm);save()};
$('#move').onchange=e=>{st.move=e.target.checked;setMove();comfortUI();save()};
/* Surprise : un mélange d'ambiances tiré au hasard (jamais deux fois le même de suite), avec son paysage.
   Sur une musique, la musique baisse un peu sous les ambiances. Sur un son de nature, on passe au son de nature
   de la même scène (pour ne pas mélanger la mer et un café), un peu baissé, avec les ambiances par-dessus. */
let SUR=st.sur||null,surLast=''; // gardé dans les réglages : après un rechargement, on sait encore quel volume remettre
function surLine(){
 const p=$('#mxSurN');p.hidden=!SUR;if(!SUR)return;
 p.innerHTML=`<b>${esc(SUR.n)}</b> : ${esc(Object.keys(SUR.amb).map(id=>AMB.find(a=>a.id===id).n.toLowerCase()).join(', '))}. Touche encore « Surprise » pour une autre ambiance.`;
}
$('#mxSur').onclick=()=>{
 let tr=cur?cur.tr:phaseTrack();const nat=tr&&tr.pl.kind==='nature';
 const pool=SURPRISES.filter(s=>s.id!==surLast&&(!nat||s.nat)),s=pool[Math.random()*pool.length|0];surLast=s.id;
 const mt0=SUR?SUR.mt0:st.mixT;
 if(nat&&tr.id!==s.nat){choose(TR[s.nat]);tr=TR[s.nat]}
 else if(!run.on&&!NI.on)start();
 st.amb={...s.amb};st.mixT=nat?.8:s.mt;setTrk();ambSync();
 SUR=st.sur={...s,tr:tr?tr.id:'',mt0};
 renderMixer();mixBadge();save();ui();
};
$('#mxZero').onclick=()=>{if(SUR){SUR=null;delete st.sur;ui()}st.amb={};st.mixT=1;setTrk();ambSync();renderMixer();mixBadge();save()};
$('#mxSave').onclick=()=>{
 const base=cur?cur.tr:phaseTrack();
 if(base&&['medit','sport'].includes(base.pl.kind)){toast('Les séances guidées et les rythmes de sport ne s\'enregistrent pas en mélange.');return}
 if(!Object.keys(st.amb).length&&st.mixT===1){toast('Ajoute d\'abord une ambiance.');return}
 const f=$('#mxForm');f.hidden=false;$('#mxName').value=SUR?SUR.n:'Mélange '+(st.mixes.length+1);$('#mxName').select();$('#mxName').focus();
};
$('#mxForm').onsubmit=e=>{
 e.preventDefault();const name=$('#mxName').value.trim()||'Mélange '+(st.mixes.length+1);
 const tr=cur?cur.tr:phaseTrack()||TR[st.work],base=tr.base||tr.id;
 const m={id:'x'+Date.now().toString(36),name,base,amb:{...st.amb},mt:st.mixT};if(SUR)m.scn=SUR.scn;
 st.mixes.push(m);buildMixes();$('#mxForm').hidden=true;saveNow();renderList();ui();
 toast('Mélange enregistré dans « Mes mélanges ».');
};

/* ---------- Mode nuit ---------- */
const nA=$('#nuitA'),nW=$('#nuitW');
const VOLOK=(()=>{try{const a=document.createElement('audio');a.volume=.5;return Math.abs(a.volume-.5)<.01&&!IOS}catch(e){return false}})();
const NI={on:false,ready:false};
let SIL=null;const silent=()=>SIL||(SIL=URL.createObjectURL(wav([new Float32Array(4000),new Float32Array(4000)],8000)));
const hm=ms=>new Date(ms).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
function wakeAtFrom(time){const[h,m]=String(time||'07:00').split(':').map(Number),d=new Date();d.setHours(h||0,m||0,0,0);if(+d<=Date.now()+60000)d.setDate(d.getDate()+1);return+d}
const nightHint=()=>IOS
 ?'Sur iPhone, le son continue écran verrouillé, mais l\'iPhone met Onde en pause : pour être sûr que le réveil sonne, coche la veilleuse et laisse Onde à l\'écran. Branche ton téléphone, et garde son alarme pour un réveil important.'
 :'Écran en veille : sur Android et sur ordinateur, le son continue et le réveil sonne tant qu\'Onde reste ouverte (ne ferme pas l\'onglet ni l\'appli). Branche ton téléphone. Si le téléphone est complètement éteint, rien ne peut sonner : pour un réveil important, garde aussi son alarme.';
function renderNightSet(){
 const N=st.night;
 $('#nSnd').innerHTML=NUIT.dodo.map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('');$('#nSnd').value=N.snd;
 $('#nWs').innerHTML=NUIT.reveil.map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('');$('#nWs').value=N.wsnd;
 $('#nAl').checked=N.al;$('#nTime').value=N.time;$('#nWake').hidden=!N.al;$('#nTime').disabled=!N.al;
 $('#nVol').value=N.vol;$('#nKeep').checked=N.keep;$('#nHint').textContent=nightHint();
 const pr=(sel,v)=>$$(sel+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(v)));
 pr('#nFade',N.fade);pr('#nRamp',N.ramp);
 $('#nGo').textContent=N.al?'Commencer la nuit · réveil à '+N.time:'Commencer la nuit';
}
$('#nightSet').addEventListener('click',e=>{
 const b=e.target.closest('#nFade button,#nRamp button');if(!b)return;
 st.night[b.parentElement.id==='nFade'?'fade':'ramp']=+b.dataset.v;save();renderNightSet();
});
$('#nightSet').addEventListener('change',e=>{
 const N=st.night,id=e.target.id;
 if(id==='nSnd')N.snd=e.target.value;else if(id==='nWs')N.wsnd=e.target.value;else if(id==='nAl')N.al=e.target.checked;
 else if(id==='nTime')N.time=e.target.value||'07:00';else if(id==='nKeep')N.keep=e.target.checked;
 save();renderNightSet();
});
$('#nVol').oninput=e=>{st.night.vol=+e.target.value;save()};
let prevT=null;
$('#nTest').onclick=()=>{
 ctx();AC.resume();if(outEl.srcObject)outEl.play().catch(()=>{});
 const sd=NUIT.dodo.find(x=>x.id===st.night.snd);if(!sd||!sd.L){toast('Aucun son choisi.');return}
 if(prevT){clearTimeout(prevT.k);fadeOut(prevT.c,.3)}
 const bus=G(0),t=AC.currentTime,v=st.night.vol**2*.9;bus.connect(master);
 bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(v,t+1);bus.gain.setValueAtTime(v,t+6);bus.gain.linearRampToValueAtTime(0,t+8);
 const c={bus,Ls:layers(bus,sd.L)};prevT={c,k:setTimeout(()=>{stopLs(c.Ls);bus.disconnect();prevT=null;if(!run.on)AC.suspend()},8400)};
};
$('#nGo').onclick=()=>nightStart();
async function nightStart(){
 const N=st.night;
 closeM('#nightSet');
 if(run.on)pause();
 for(const a of[nA,nW]){a.src=silent();a.play().catch(()=>{})} // débloque les deux lecteurs pendant le geste
 Object.assign(NI,{on:true,ready:false,ring:false,up:false,t0:Date.now(),wakeAt:N.al?wakeAtFrom(N.time):0,rampMs:N.ramp*60000,fadeMs:N.fade*60000,ua:null,uw:null,quiet:false});
 const ov=$('#night');ov.hidden=false;ov.classList.remove('up','dim');$('#dawn').style.opacity=0;
 paintDawn();nightUI();nightClock();lockScreen();media();
 try{
  let sd=NUIT.dodo.find(x=>x.id===N.snd)||NUIT.dodo[0];
  if(!sd.L){NI.quiet=true;sd=NUIT.dodo.find(x=>x.id==='brun')}
  const wd=NUIT.reveil.find(x=>x.id===N.wsnd)||NUIT.reveil[0];
  const playA=!NI.quiet||(NI.wakeAt&&VOLOK);
  // D'abord le son pour s'endormir (il démarre aussitôt), puis le réveil en arrière-plan.
  const ba=playA?await renderLoop(sd.L,240,{bal:st.bal,lp:sd.lp}):null;
  if(!NI.on)return;
  if(ba){NI.ua=URL.createObjectURL(ba);nA.src=NI.ua;if(VOLOK)nA.volume=0;nA.play().catch(()=>{})}else nA.pause();
  if(NI.wakeAt){const sid=NI.sid=(NI.sid||0)+1;renderLoop(wd.L,90,{bal:st.bal}).then(bw=>{
   if(!NI.on||NI.sid!==sid)return;
   NI.uw=URL.createObjectURL(bw);nW.src=NI.uw;if(VOLOK){nW.volume=0;nW.play().catch(()=>{})}else nW.pause()
  }).catch(e=>{console.error(e);toast('Le son du réveil n\'a pas pu être préparé.')})}else nW.pause();
  NI.ready=true;NI.t0=Date.now();NI.sname=NI.quiet?'':(NUIT.dodo.find(x=>x.id===N.snd)||{}).n;
  clearInterval(NI.iv);NI.iv=setInterval(nightTick,1000);nightTick();nightUI();dimLater();
 }catch(e){console.error(e);toast('Le son de nuit n\'a pas pu être préparé.');nightStop()}
}
function nightTick(){
 if(!NI.on||!NI.ready)return;
 const N=st.night,now=Date.now(),el=now-NI.t0,v=N.vol*N.vol;
 let va=0,vw=0;
 if(NI.ua){
  if(NI.quiet)va=.012;
  else{const fin=NI.fadeMs?Math.min(1,el/NI.fadeMs):0;va=v*Math.min(1,el/20000)*Math.max(NI.wakeAt&&VOLOK?.05:0,(1-fin)**1.6)}
 }
 if(NI.wakeAt&&NI.uw){
  const rs=NI.wakeAt-NI.rampMs;
  if(now>=rs){
   const k=Math.min(1,(now-rs)/NI.rampMs);vw=v*Math.max(.02,k*k);va*=Math.max(0,1-(now-rs)/45000);
   if(!NI.ring){NI.ring=true;if(!VOLOK){nA.pause();nW.currentTime=0;nW.play().catch(()=>{})}else if(nW.paused)nW.play().catch(()=>{});nightUI();undim()}
   $('#dawn').style.opacity=Math.min(1,k*1.15).toFixed(3);
  }
  if(now>=NI.wakeAt&&!NI.up){NI.up=true;nightUI()}
 }
 if(VOLOK){nA.volume=Math.min(1,Math.max(0,va));nW.volume=Math.min(1,Math.max(0,vw))}
 if(NI.ua&&!nA.paused&&!NI.ring&&va<=0&&NI.fadeMs&&el>NI.fadeMs){nA.pause();NI.done=true}
 nightClock();
}
function nightUI(){
 const ov=$('#night');ov.classList.toggle('up',!!NI.up);
 $('#nSnooze').hidden=!NI.ring;
 $('#nStop').textContent=NI.ring?'Je suis réveillé':'Arrêter la nuit';
 $('#nLab').textContent=!NI.ready?'Préparation du son…':NI.up?'Bonjour':NI.ring?'Réveil en douceur':'Bonne nuit';
}
function nightClock(){
 const now=Date.now(),c=hm(now);if($('#nClock').textContent!==c)$('#nClock').textContent=c;
 const p=[];
 if(NI.ready&&!NI.ring){
  if(NI.ua&&!NI.quiet&&!NI.done){const left=NI.fadeMs-(now-NI.t0);p.push(!NI.fadeMs?NI.sname+' toute la nuit':NI.sname+' : encore '+Math.max(1,Math.ceil(left/60000))+' min')}
  if(NI.wakeAt)p.push('Réveil à '+hm(NI.wakeAt));
 }
 const s=p.join(' · ');if($('#nInfo').textContent!==s)$('#nInfo').textContent=s;
}
function paintDawn(){const c=$('#dawn'),w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);c.width=w;c.height=h;paint(c.getContext('2d'),build('aube',w,h,false),0,0,0)}
function dimLater(){clearTimeout(NI.dt);NI.dt=setTimeout(()=>{if(NI.on&&!NI.ring)$('#night').classList.add('dim')},12000)}
function undim(){$('#night').classList.remove('dim');if(!NI.ring)dimLater()}
$('#night').addEventListener('pointerdown',undim);
$('#nSnooze').onclick=()=>{NI.wakeAt=Date.now()+9*60000;NI.rampMs=2*60000;NI.ring=false;NI.up=false;if(VOLOK)nW.volume=0;else nW.pause();$('#dawn').style.opacity=0;nightUI();nightClock();dimLater();toast('Encore 9 minutes.')};
$('#nStop').onclick=()=>nightStop();
function nightStop(){
 NI.on=false;NI.ready=false;clearInterval(NI.iv);clearTimeout(NI.dt);
 for(const a of[nA,nW]){a.pause();a.removeAttribute('src');a.load()}
 NI.sid=(NI.sid||0)+1;for(const u of[NI.ua,NI.uw])if(u)URL.revokeObjectURL(u);NI.ua=NI.uw=null;NI.done=false;
 $('#night').hidden=true;lockScreen();media();
}

/* ---------- Statistiques ---------- */
const fmtM=m=>m<60?m+' min':(Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''));
const fmtH=m=>m<60?m+' min':(m/60).toFixed(m%60?1:0).replace('.',',')+' h';
function streaks(){
 const ds=Object.keys(st.hist).filter(k=>st.hist[k]>0).map(k=>{const[y,m,d]=k.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5}).sort((a,b)=>a-b);
 let best=0,r=0,prev=null;for(const d of ds){r=prev!==null&&d-prev===1?r+1:1;best=Math.max(best,r);prev=d}
 const t=new Date(),T=Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/864e5,set=new Set(ds);let c=0,x=set.has(T)?T:T-1;while(set.has(x)){c++;x--}
 return[c,best];
}
function renderStats(){
 const now=new Date(),day=i=>new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
 const sum=n=>{let s=0;for(let i=0;i<n;i++)s+=st.hist[dkey(day(i))]||0;return s};
 const total=Object.values(st.hist).reduce((a,b)=>a+(+b||0),0),[cs,bs]=streaks();
 const wg=st.ses.filter(s=>s.g&&s.r),ok=wg.filter(s=>s.r==='ok').length;
 $('#kpi').innerHTML=[[fmtH(st.hist[today()]||0),'aujourd\'hui'],[fmtH(sum(7)),'sur 7 jours'],[cs+(cs>1?' jours':' jour'),'d\'affilée · record '+bs],[fmtH(total),'au total'],[wg.length?Math.round(ok/wg.length*100)+' %':'–','objectifs atteints']]
  .map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('');
 // jours
 const N=st.sv==='30'?30:7,days=[];
 for(let i=N-1;i>=0;i--){const d=day(i);days.push({k:dkey(d),d,td:i===0})}
 const v=days.map(d=>st.hist[d.k]||0),mx=Math.max(60,...v),bars=$('#bars');
 bars.style.setProperty('--n',N);bars.style.setProperty('--g',N>7?'3px':'10px');
 bars.innerHTML=days.map((d,i)=>{const lb=N===7?d.d.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.',''):(d.td||i%5===0?String(d.d.getDate()):'');
  const tip=d.d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+' : '+fmtM(v[i]);
  return`<div class="${d.td?'td':''}" data-tip="${esc(tip)}"><span>${N===7&&v[i]?v[i]:''}</span><div class="col"><i style="height:${v[i]/mx*100}%"></i></div><em>${lb}</em></div>`}).join('');
 // heures
 const H=new Array(24).fill(0),work=st.ses.filter(s=>s.m>0&&isFocus(s));
 for(const s of work){let t=s.t-s.m*60000;const end=s.t;while(t<end){const d=new Date(t),h=d.getHours(),nx=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h+1).getTime(),seg=Math.min(end,nx)-t;H[h]+=seg/60000;t+=seg}}
 const hm2=Math.max(...H);
 $('#hrs').innerHTML=H.map((m,h)=>`<i data-tip="${h} h – ${h+1} h : ${fmtM(Math.round(m))}" style="${m?`background:color-mix(in srgb,var(--acc) ${Math.round(18+82*m/hm2)}%,#ffffff0d)`:''}"></i>`).join('');
 if(hm2>0){const b=H.indexOf(hm2);$('#hrsT').textContent=`Tu te concentres le plus entre ${b} h et ${b+1} h.`}else $('#hrsT').textContent='Les heures apparaîtront après ta première session.';
 // sons préférés
 const byPl={};for(const s of work)if(s.pl)byPl[s.pl]=(byPl[s.pl]||0)+s.m;
 const top=Object.entries(byPl).filter(([k])=>PLID[k]).sort((a,b)=>b[1]-a[1]).slice(0,6),pm=top.length?top[0][1]:1;
 $('#plb').innerHTML=top.length?top.map(([k,m])=>`<div class="plr" style="--c:${PLID[k].c}" data-tip="${esc(PLID[k].name)} : ${fmtM(m)}"><span class="nm"><span class="dot"></span>${esc(PLID[k].short||PLID[k].name)}</span><span class="tr2"><i style="width:${m/pm*100}%"></i></span><span class="v">${fmtM(m)}</span></div>`).join('')
  :'<p class="empty">Tes playlists les plus écoutées apparaîtront ici.</p>';
 // objectifs
 const all=st.ses.filter(s=>s.g),cnt={ok:0,mi:0,non:0,x:0};all.forEach(s=>cnt[s.r||'x']++);
 const G2=[['ok','Fini','var(--acc)'],['mi','À moitié','color-mix(in srgb,var(--acc) 55%,#24343a)'],['non','Pas encore','color-mix(in srgb,var(--acc) 22%,#24343a)'],['x','Sans réponse','#ffffff26']].filter(g=>cnt[g[0]]);
 $('#gls').innerHTML=all.length?`<div class="stack">${G2.map(([k,l,c])=>`<i style="flex:${cnt[k]};background:${c}" data-tip="${l} : ${cnt[k]}"></i>`).join('')}</div>
  <div class="legend">${G2.map(([k,l,c])=>`<span><i style="background:${c}"></i>${l} <b>${cnt[k]}</b></span>`).join('')}</div><p class="cap">Sur ${all.length} session${all.length>1?'s':''} avec un objectif.</p>`
  :'<p class="empty">Écris un objectif avant ta prochaine session : tu verras ici ce que tu termines.</p>';
 $$('#svSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.sv));
 emit('stats');
}
$('#svSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b){st.sv=b.dataset.v;save();renderStats()}});
$('#csv').onclick=()=>{
 if(!st.ses.length){toast('Pas encore de session enregistrée.');return}
 const R={ok:'fini',mi:'à moitié',non:'pas fini'},K={work:'Pomodoro',libre:'Écoute libre',rit:'5 minutes pour démarrer',sport:'Sport',medit:'Séance guidée'};
 const rows=[['date','heure de début','minutes','playlist','son','objectif','résultat','type']].concat(st.ses.map(s=>{const d=new Date(s.t-s.m*60000);return[d.toLocaleDateString('fr-FR'),d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}),s.m,PLID[s.pl]?.name||'',TR[s.tr]?.name||'',s.g||'',R[s.r]||'',K[s.k]||'Pomodoro']}));
 const csv='\ufeff'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(';')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='onde-statistiques.csv';document.body.append(a);a.click();a.remove();
};
/* remise à zéro : sessions, minutes par jour, série et objectifs ; les pensées, les mélanges et les réglages restent */
$('#stWipe').onclick=e=>{
 if(!armed(e.currentTarget,'Toucher encore pour tout remettre à zéro'))return;
 hideBilan();st.ses=[];st.hist={};st.n=0;st.min=0;if(!TM())run.logged=run.acc+(run.on?Date.now()-run.t0:0); // le temps déjà écouté ne revient pas
 saveNow();renderStats();ui();toast('Tes statistiques repartent de zéro.');
};
const tipEl=$('#tip');
document.addEventListener('pointerover',e=>{const t=e.target.closest('[data-tip]');if(!t){tipEl.hidden=true;return}tipEl.textContent=t.dataset.tip;tipEl.hidden=false;const r=t.getBoundingClientRect(),w=tipEl.offsetWidth;tipEl.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tipEl.style.top=Math.max(8,r.top-tipEl.offsetHeight-8)+'px'});
addEventListener('scroll',()=>{tipEl.hidden=true},{passive:true});

/* ---------- Respiration affichée par le cadran ----------
   Par le son « Respiration guidée » (L.breath), ou par un module (BRX : séances guidées), en secondes de séance.
   Renvoie {inh : on inspire, k : ouverture de 0 à 1, soft : simple respiration de fond}, ou null. */
let BRX=null;
const brPh=(x,ins,ex)=>({inh:x<ins,k:x<ins?.5-.5*Math.cos(Math.PI*x/ins):.5+.5*Math.cos(Math.PI*(x-ins)/ex)});
function breathAt(){
 if(!run.on)return null;
 if(cur&&AC){const L=cur.Ls.find(L=>L.breath);if(L){const b=L.breath,c=b.ins+b.ex;return brPh(((AC.currentTime-b.t0)%c+c)%c,b.ins,b.ex)}}
 if(BRX&&run.sp&&TM()){const el=(phaseLen()-(run.endAt-Date.now()))/1000;if(el>=BRX.t0&&el<BRX.end){const c=BRX.ins+BRX.ex;return{...brPh((el-BRX.t0)%c,BRX.ins,BRX.ex),soft:!!BRX.soft}}}
 return null;
}
/* Fractionné : étape en cours, d'après le son qui joue */
function hiitLabel(){
 if(!run.on||!cur||!AC)return'';const H=cur.Ls.find(L=>L.hiit);if(!H)return'';
 const h=H.hiit,x=AC.currentTime-h.t0;if(x<0)return'Prépare-toi · '+Math.ceil(-x)+' s';
 const c=h.w+h.r,k=x%c,n=Math.floor(x/c)+1;
 return k<h.w?'Effort '+n+' · '+Math.ceil(h.w-k)+' s':'Récupération · '+Math.ceil(c-k)+' s';
}

/* ---------- Interface ---------- */
const ICP='<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
const ICS='<svg viewBox="0 0 24 24"><g fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></g></svg>';
const ICW='<svg viewBox="0 0 24 24"><g fill="currentColor"><rect x="4" y="9" width="3" height="6" rx="1.5"/><rect x="10.5" y="5" width="3" height="14" rx="1.5"/><rect x="17" y="8" width="3" height="8" rx="1.5"/></g></svg>';
const ICX='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const durL=p=>p.kind==='break'?'10 min':p.kind==='soir'||p.kind==='sport'?'Sans minuteur':p.kind==='medit'?'De 5 à 20 min':p.kind==='nature'?'Travail ou pause':p.id==='mix'?MIXPL.tracks.length+' mélange'+(MIXPL.tracks.length>1?'s':''):'50 min';
const tag=t=>t.bin&&st.out==='hp'?'<span class="tag">Casque</span>':'';
let rndScene=null;
function sceneFor(tr){
 if(SUR&&SUR.tr===tr.id&&(st.land==='auto'||st.land==='hasard'))return SUR.scn; // le paysage suit le mélange Surprise, sauf si un décor a été choisi
 if(st.land==='auto')return sceneOf(tr);
 if(st.land==='heure')return sceneHour();
 if(st.land==='hasard'){if(!rndScene||rndScene.tr!==tr.id){const ids=Object.keys(SCN).filter(k=>k!==scnId);rndScene={tr:tr.id,id:ids[Math.random()*ids.length|0]}}return rndScene.id}
 return st.land;
}
function renderList(){
 $('#list').innerHTML=allPL().map(p=>`<li class="pr" data-pl="${p.id}" style="--c:${p.c}">
  <button class="prb" data-pl="${p.id}"><span class="th"><img alt="" src="${thumb(p.scn||p.id,96,96)}"></span><span class="pn">${esc(p.name)}<small>${durL(p)}</small></span><span class="eq"></span></button>
  <div class="sub">${p.tracks.map(t=>p.id==='mix'?`<div class="mrow"><button data-t="${t.id}"><span class="i">${ICP}</span>${esc(t.name)}</button><button class="lnk del" data-del="${t.id}" aria-label="Supprimer le mélange ${esc(t.name)}" title="Supprimer">${ICX}</button></div>`
   :`<button data-t="${t.id}"><span class="i">${ICP}</span>${esc(t.name)}${tag(t)}</button>`).join('')}</div>
 </li>`).join('');
}
function renderPL(){
 $('#pls').innerHTML=PL.map(p=>`<article class="pl" style="--c:${p.c}">
  <div class="ban"><img alt="" src="${thumb(p.scn||p.id,560,220)}"><h3>${esc(p.name)}</h3></div>
  <div class="bd">
   <p class="goal">${esc(p.goal)}</p>
   <p class="why">${esc(p.why)}</p>
   <div class="chips"><span class="chip ev">Preuves : ${p.ev.toLowerCase()}</span><span class="chip">${durL(p)}</span></div>
   <div class="tr">${p.tracks.map(t=>`<button data-t="${t.id}">${ICP}<span>${esc(t.name)}<small>${esc(t.desc)}</small></span>${tag(t)}</button>`).join('')}</div>
  </div>
 </article>`).join('');
}
function renderSci(){
 const q=s=>'https://scholar.google.com/scholar?q='+encodeURIComponent(s);
 $('#sci').innerHTML=SCIG.map(([t,d],g)=>`<div class="scig"><div class="sgh"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>${SCI.filter(s=>s.g===g).map(s=>`<div class="sr${g===2?' np':''}"><h3>${esc(s.n)}</h3><div><div class="lvb"><i style="width:${LV[s.lv]}%"></i></div><div class="lv">${s.lv}</div></div><p>${esc(s.e)}${s.r.length?' '+s.r.map(r=>`<a href="${q(r[1])}">${esc(r[0])}</a>`).join(', ')+'.':''}</p></div>`).join('')}</div>`).join('');
}
function renderSelects(){
 const og=(lab,ts)=>`<optgroup label="${esc(lab)}">${ts.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</optgroup>`;
 $('#brk').innerHTML=og('Pause',PLID.pause.tracks)+og('Nature',PLID.nature.tracks)+'<option value="none">Silence</option>';$('#brk').value=st.brk;
 $('#land').innerHTML='<option value="auto">Celui du son</option><option value="heure">Selon l\'heure de la journée</option><option value="hasard">Au hasard à chaque son</option>'+Object.keys(SCN).map(k=>`<option value="${k}">${esc(SCNN[k]||k)}</option>`).join('');$('#land').value=st.land;
}
const OUTH={sp:'Les battements sont monauraux : les deux sons passent dans chaque enceinte, la pulsation s\'entend sans casque.',hp:'Les battements sont binauraux : un son par oreille. Ils ne marchent qu\'avec un casque.'};
function ui(){
 const tr=run.on?(cur?cur.tr:null):phaseTrack();
 const show=tr||TR[st.work];
 if(!view)view=show.pl.id;
 document.documentElement.style.setProperty('--hue',show.pl.c);
 setBg(sceneFor(show));
 $('#play').innerHTML=run.on?ICS:ICP;
 $('#play').setAttribute('aria-label',run.on?'Pause':'Lecture');
 $('#tn').textContent=tr?tr.name:'Silence';
 $('#tp').textContent=tr?tr.pl.name:'Pause';
 const m=TM();
 $('#skip').hidden=!m||!!run.sp;$('#skipL').textContent=run.phase==='work'?'Passer à la pause':'Reprendre le travail';
 const pr=(sel,v)=>$$(sel+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(v)));
 pr('#modeSeg',st.mode);pr('#intSeg',st.int);pr('#outSeg',st.out);pr('#stopSeg',st.stop);pr('#rfSeg',st.rf);
 $('#landH').hidden=st.land!=='heure';if($('#land').value!==st.land)$('#land').value=st.land;if(!$('#landPop').hidden)landUI();
 $('#outHint').textContent=OUTH[st.out];
 const playId=cur&&run.on?cur.tr.id:null,playPl=playId?TR[playId].pl.id:null;
 $$('.pr').forEach(li=>{li.classList.toggle('open',li.dataset.pl===view);li.querySelector('.eq').innerHTML=li.dataset.pl===playPl?ICW:''});
 $$('button[data-t]').forEach(b=>{const id=b.dataset.t;b.setAttribute('aria-current',id===playId||(!playId&&(id===st.work||id===st.brk)));const i=b.querySelector('.i');if(i)i.innerHTML=id===playId?ICW:ICP});
 $('#hpNote').hidden=!(st.out==='hp'&&show.bin);
 const sa=!!(st.act&&m&&run.phase==='break'&&run.started&&!run.sp)||ACT.forced;
 $('#act').hidden=!sa;if(sa&&!$('#act').innerHTML)renderAct();cardsUI();
 $('#ritR').hidden=run.started||!!run.sp||NI.on||['sport','medit'].includes(show.pl.kind);
 $('#hiitR').hidden=!show.L.some(l=>l.hiit);pr('#hiitSeg',st.hiit);
 $('#stage').classList.toggle('gd',!!(run.sp&&run.sp.k==='gd'));
 renderGoal();mixBadge();muteUI();emit('ui');
 drawFace();
}
function drawFace(){
 const m=TM();let ph,cl;
 if(m){cl=fmt(run.left);ph=run.phase==='work'?'Travail · session '+((st.day===today()?st.n:0)+1):run.big?'Grande pause':'Pause'}
 else{cl=fmt(run.acc+(run.on?Date.now()-run.t0:0));ph='Écoute libre'}
 if(run.sp)ph=run.sp.k==='rit'?(run.sp.done?'Les 5 minutes sont passées':'Juste 5 minutes'):(run.sp.done?'Séance terminée':run.sp.sec||'Séance guidée');
 const hl=hiitLabel();if(hl)ph=hl;
 if(!run.started)ph='Prêt à commencer';
 else if(!run.on)ph='En pause';
 else if(Date.now()<run.rfUntil)ph=run.rfMsg;
 const br=breathAt();if(br&&!br.soft)ph=br.inh?'Inspire':'Expire';
 if($('#clock').textContent!==cl)$('#clock').textContent=cl;
 if($('#ph').textContent!==ph)$('#ph').textContent=ph;
 const sl=$('#stopL');
 if(run.on&&run.stopAt){const r=Math.max(1,Math.ceil((run.stopAt-Date.now())/60000));sl.textContent='Arrêt automatique dans '+r+' min';sl.hidden=false}else sl.hidden=true;
 document.title=m&&run.started?cl+' · '+(run.sp?(run.sp.k==='rit'?'5 minutes':'Séance guidée'):run.phase==='work'?'Travail':'Pause'):'Onde, sons de concentration';
}
let tt;
function toast(s){const t=$('#toast');t.textContent=s;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3600)}

/* ---------- Fenêtres ---------- */
let lastFocus=null;
function openM(sel){const m=$(sel);lastFocus=document.activeElement;m.hidden=false;m.querySelector('[data-close]').focus()}
function closeM(sel){const m=$(sel);if(m.hidden)return;m.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-close]'))closeM('#'+m.id)}));
const openModal=()=>[...$$('.modal')].find(m=>!m.hidden);
$('#openSet').onclick=()=>openM('#modal');
$('#openMix').onclick=()=>{$('#mxForm').hidden=true;renderMixer();comfortUI();openM('#mixer')};
$('#openNight').onclick=()=>{renderNightSet();openM('#nightSet')};

/* ---------- Événements ---------- */
let delArm=null;
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-del]');
 if(d){const id=d.dataset.del;
  if(delArm!==id){delArm=id;d.classList.add('sure');d.title='Toucher encore pour supprimer';toast('Touche encore la croix pour supprimer ce mélange.');setTimeout(()=>{if(delArm===id)delArm=null},4000);return}
  delArm=null;st.mixes=st.mixes.filter(m=>m.id!==id);if(st.work===id)st.work='f1';buildMixes();saveNow();renderList();ui();toast('Mélange supprimé.');return}
 const b=e.target.closest('button[data-t]');if(b){choose(TR[b.dataset.t]);return}
 const t=e.target.closest('.prb');if(t){const p=PLID[t.dataset.pl];const id=TR[st.last[p.id]]?st.last[p.id]:(p.kind==='break'&&st.brk!=='none'&&TR[st.brk]?.pl===p?st.brk:TR[st.work]?.pl===p?st.work:p.tracks[0].id);choose(TR[id])}
});
const seg=(sel,fn)=>$(sel).addEventListener('click',e=>{const b=e.target.closest('button');if(b){fn(b.dataset.v);save();ui()}});
seg('#modeSeg',v=>{logLibre();st.mode=v;libre=null;resetTimer();hideBilan();if(run.on)playTrack(phaseTrack())});
seg('#intSeg',v=>{st.int=v;if(cur)cur.Ls.forEach(applyAM)});
seg('#outSeg',v=>{st.out=v;if(cur&&run.on&&cur.tr.bin)playTrack(cur.tr,true);renderList();renderPL()});
seg('#stopSeg',v=>{st.stop=+v;run.stopAt=st.stop&&run.on?Date.now()+st.stop*60000:0});
seg('#hiitSeg',v=>{st.hiit=v;if(run.on&&cur&&cur.tr.L.some(l=>l.hiit))playTrack(cur.tr,true)}); // le cycle repart du début
seg('#rfSeg',v=>{st.rf=+v;run.rfN=st.rf?Math.floor(workEl()/(st.rf*60000)):0}); // pas de bol immédiat en changeant le réglage
$('#play').onclick=()=>{run.on?pause():start()};
$('#next').onclick=()=>nextTrack();
$('#skip').onclick=()=>nextPhase(false);
$('#reset').onclick=()=>{resetTimer();if(run.on)playTrack(phaseTrack(),true);ui()};
$('#vol').oninput=e=>{st.vol=+e.target.value;setVol();if(MUTED)toggleMute();save()};
$('#bal').oninput=e=>{st.bal=+e.target.value;setBal();setMove();save()};
$('#balZero').onclick=()=>{st.bal=0;$('#bal').value=0;setBal();setMove();save()};
/* Muet progressif (touche M ou icône du volume) */
const ICVOL='<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICMUTE='<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
function toggleMute(){setMute(!MUTED);emit('mute',MUTED);muteUI()}
function muteUI(){
 const b=$('#muteB'),k=MUTED?'1':'0';$('#muteL').hidden=!MUTED;if(b.dataset.m===k)return;b.dataset.m=k;
 b.innerHTML=MUTED?ICMUTE:ICVOL;b.setAttribute('aria-pressed',MUTED);const l=MUTED?'Remettre le son (touche M)':'Couper le son (touche M)';b.setAttribute('aria-label',l);b.title=l;
}
$('#muteB').onclick=toggleMute;
$('#ritB').onclick=()=>ritStart();
/* S : démarrer vite. Sans session en cours ni objectif écrit, ce sont les 5 minutes sans pression. */
function quickStart(){
 if(NI.on)return;
 if(run.on){toast('C\'est déjà parti.');return}
 if(run.started||run.sp||st.goal){start();return}
 ritStart();
}
$('#test').onclick=()=>{
 ctx();
 if(!run.on&&cur){fadeOut(cur,.1);cur=null}
 AC.resume();if(outEl.srcObject)outEl.play().catch(()=>{});
 const t=AC.currentTime+.1;bell(t,440,.3,-1);bell(t+1.6,440,.3,1);
 toast('Gauche… puis droite. Les deux doivent sembler aussi forts.');
 if(!run.on)setTimeout(()=>{if(!run.on)AC.suspend()},6500);
};
$('#long').onchange=e=>{st.long=e.target.checked;save()};
$('#evo').onchange=e=>{st.evo=e.target.checked;save();if(run.on)evoStart()};
$('#actChk').onchange=e=>{st.act=e.target.checked;save();ui()};
$('#wl').onchange=e=>{st.wl=e.target.checked;save();lockScreen()};
$('#land').onchange=e=>{st.land=e.target.value;rndScene=null;save();ui()};
$('#brk').onchange=e=>{st.brk=e.target.value;if(st.brk!=='none')st.last[TR[st.brk].pl.id]=st.brk;if(run.on&&run.phase==='break'&&TM())playTrack(phaseTrack());save();ui()};
/* Liste des raccourcis : une seule source pour la fenêtre (bouton en haut, touche ?) et les Réglages. */
const KEYS=[['Espace','Lecture ou pause, en fondu'],['S','Démarrer vite ; sans objectif écrit, les 5 minutes sans pression'],['T','Noter une pensée qui te distrait'],['P','Pause active ou respiration'],['M','Couper ou remettre le son, en douceur'],['N','Son suivant de la playlist'],['F','Plein écran'],['Z','Mode Zen : seulement le paysage et le cadran'],['B','Changer de paysage'],...('documentPictureInPicture' in window&&window===window.top?[['W','Mini-lecteur flottant, au-dessus des autres fenêtres']]:[]),['?','Afficher cette liste'],['Échap','Fermer']];
$$('[data-keys]').forEach(d=>d.innerHTML=KEYS.map(([k,t])=>`<div><dt><kbd>${k}</kbd></dt><dd>${t}</dd></div>`).join(''));
$('#openKeys').onclick=()=>openM('#keyM');
/* Raccourcis : désactivés pendant la saisie d'un texte, dans une fenêtre ouverte et en mode nuit. */
const typing=el=>!!el&&(el.isContentEditable||/^(TEXTAREA|SELECT)$/.test(el.tagName)||(el.tagName==='INPUT'&&!/^(range|checkbox|radio|button|submit|reset|color|file)$/i.test(el.type)));
document.addEventListener('keydown',e=>{
 const om=openModal();
 if(e.key==='Escape'){
  if(om){closeM('#'+om.id);return}
  if(!$('#lumPop').hidden){lumPop(false);return}
  if(!$('#landPop').hidden){landPop(false);$('#landB').focus();return}
  if(ZEN.on){zen(false);return}
  if(psOpen()){psClose();return}
  if(ACT.forced)actClose();
  return;
 }
 if(e.key==='?'&&!typing(e.target)&&!NI.on&&(!om||om.id==='keyM')){e.preventDefault();if(om)closeM('#keyM');else{if(psOpen())psClose();openM('#keyM')}return}
 if(typing(e.target)||om||NI.on||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Space'){
  if(/^(BUTTON|INPUT|SELECT|SUMMARY)$/.test(e.target.tagName))return; // sur un bouton ou un réglage, l'espace garde son rôle habituel
  e.preventDefault();if(!e.repeat)$('#play').click();return;
 }
 if(e.repeat||e.key.length!==1)return;
 const k=e.key.toLowerCase();
 if(k==='n')nextTrack();
 else if(k==='f'){if(!$('#fs').hidden)toggleFS()}
 else if(k==='t'){e.preventDefault();psToggle()} // sans preventDefault, le « t » s'écrirait dans le champ qui vient de s'ouvrir
 else if(k==='m')toggleMute();
 else if(k==='b'&&!ZEN.on)landPop($('#landPop').hidden);
 else if(k==='w'&&typeof pipToggle==='function')pipToggle();
 else if(k==='p')actKey();
 else if(k==='s')quickStart();
 else if(k==='z')zen(!ZEN.on);
});

/* ---------- Mode Zen : seulement le paysage animé, le cadran et l'objectif ----------
   Touche Z, bouton Zen ; un clic, Z ou Échap réaffichent tout. Le curseur disparaît après 3 s sans bouger. */
const ZEN={on:false,t:0,h:0};
function zen(on){
 if(on===ZEN.on||(on&&(NI.on||openModal())))return;
 ZEN.on=on;const d=document.documentElement;d.classList.toggle('zen',on);d.classList.remove('idle');
 $('#zenB').setAttribute('aria-pressed',on);lumPop(false);landPop(false);if(on&&psOpen())psClose();
 const h=$('#zenH');clearTimeout(ZEN.h);
 if(on){h.hidden=false;h.classList.remove('out');ZEN.h=setTimeout(()=>h.classList.add('out'),3500);zenIdle()}
 else{h.hidden=true;clearTimeout(ZEN.t)}
 if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
}
function zenIdle(){clearTimeout(ZEN.t);document.documentElement.classList.remove('idle');if(ZEN.on)ZEN.t=setTimeout(()=>document.documentElement.classList.add('idle'),3000)}
$('#zenB').onclick=e=>{e.stopPropagation();zen(true)};
document.addEventListener('pointermove',()=>{if(ZEN.on)zenIdle()});
document.addEventListener('click',e=>{if(ZEN.on&&!e.target.closest('.modal,.toast')){e.preventDefault();e.stopPropagation();zen(false)}},true); // le clic qui sort du mode Zen ne déclenche rien d'autre

/* ---------- Luminosité et lumière chaude ----------
   Deux voiles posés sur toute la page : un noir pour la luminosité (le paysage et les textes baissent ensemble),
   un ambré en mode « produit » qui retire un peu de bleu. « Le soir » : de 20 h à 7 h, d'après l'horloge de l'appareil. */
const warmNow=()=>st.warmL==='on'||(st.warmL==='auto'&&(()=>{const h=new Date().getHours();return h>=20||h<7})());
function lumApply(){$('#veil').style.opacity=(1-st.lum).toFixed(2);$('#warmV').style.opacity=warmNow()?.3:0}
function lumUI(){
 $$('[data-lum]').forEach(i=>i.value=st.lum);$$('[data-lumv]').forEach(s=>s.textContent=Math.round(st.lum*100)+' %');
 $$('[data-warm] button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.warmL));
 const w=st.warmL==='auto'?(warmNow()?'Le soir, de 20 h à 7 h : elle est allumée en ce moment.':'Elle s\'allumera d\'elle-même à 20 h, jusqu\'à 7 h.'):'Une teinte ambrée très douce, qui retire un peu de bleu, pour ménager les yeux dans le noir.';
 $$('[data-warmh]').forEach(p=>p.textContent=w);
}
$$('[data-lum]').forEach(i=>i.addEventListener('input',e=>{st.lum=+e.target.value;lumApply();lumUI();save()}));
$$('[data-warm]').forEach(sg=>sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.warmL=b.dataset.v;lumApply();lumUI();save()}));
function lumPop(open){const p=$('#lumPop');if(open===!p.hidden)return;p.hidden=!open;$('#lumB').setAttribute('aria-expanded',open);if(open){landPop(false);lumUI();p.querySelector('input').focus()}}
$('#lumB').onclick=e=>{e.stopPropagation();lumPop($('#lumPop').hidden)};
document.addEventListener('pointerdown',e=>{if(!$('#lumPop').hidden&&!e.target.closest('#lumPop,#lumB'))lumPop(false);if(!$('#landPop').hidden&&!e.target.closest('#landPop,#landB'))landPop(false)});
/* ---------- Menu rapide des paysages : change le décor sans toucher à la musique ---------- */
function landFill(){
 const g=$('#landGrid');if(g.dataset.ok)return;g.dataset.ok=1;
 g.innerHTML=SCNG.map(([t,ids])=>`<span class="lab">${esc(t)}</span><div class="lgrid">${ids.filter(k=>SCN[k]).map(k=>`<button class="lth" data-v="${k}"><img alt="" data-th="${k}" width="144" height="90"><span>${esc(SCNN[k]||k)}</span></button>`).join('')}</div>`).join('');
 const im=[...g.querySelectorAll('img[data-th]')];let i=0;const step=()=>{if(i>=im.length)return;im[i].src=thumb(im[i].dataset.th,144,90);i++;setTimeout(step,0)};step(); // vignettes peintes une à une, sans bloquer la page
}
function landUI(){$$('#landPop button[data-v]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v===st.land);b.classList.toggle('now',b.classList.contains('lth')&&b.dataset.v===scnId&&st.land!==b.dataset.v)})}
function landPop(open){const p=$('#landPop');if(open===!p.hidden)return;p.hidden=!open;$('#landB').setAttribute('aria-expanded',open);if(open){lumPop(false);landFill();landUI();(p.querySelector('.lth[aria-pressed=true]')||p.querySelector('[aria-pressed=true]')||p.querySelector('button')).focus({preventScroll:true})}}
$('#landB').onclick=e=>{e.stopPropagation();landPop($('#landPop').hidden)};
$('#landPop').onclick=e=>{const b=e.target.closest('button[data-v]');if(!b)return;st.land=b.dataset.v;rndScene=null;save();ui()};
$('#pulseV').onchange=e=>{st.pulseV=e.target.checked;save()};

/* ---------- Aura qui suit le rythme ----------
   En sport, un éclat doux à chaque coup de grosse caisse (au plus 2,5 par seconde) ; sur la musique, une respiration lente
   calée sur le tempo, un peu plus marquée quand la musique pulse (bêta, gamma). Jamais au rythme de la pulsation elle-même. */
function auraAt(){
 if(!st.pulseV||!run.on||!cur||!AC||still.matches||AC.state!=='running')return 0;
 const now=AC.currentTime-(AC.outputLatency||AC.baseLatency||0);let v=0;
 for(const L of cur.Ls){
  if(L.kicks){let last=-1;for(const k of L.kicks)if(k<=now&&k>last)last=k;if(last>=0)v=Math.max(v,.75*Math.exp(-(now-last)/.17))}
  else if(L.pulse){const x=((now-L.pulse.t0)/L.pulse.per%1+1)%1;v=Math.max(v,L.pulse.amp*(.5-.5*Math.cos(2*Math.PI*x)))}
 }
 return v;
}

/* ---------- Plein écran et installation ---------- */
const fsOK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function toggleFS(){const d=document;try{if(isFS())(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const r=(d.documentElement.requestFullscreen||d.documentElement.webkitRequestFullscreen).call(d.documentElement);if(r&&r.catch)r.catch(()=>{})}}catch(e){}}
function fsIcon(){$('#fsP').setAttribute('d',isFS()?'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');$('#fs').setAttribute('aria-label',isFS()?'Quitter le plein écran':'Plein écran')}
$('#fs').hidden=!fsOK;$('#fs').onclick=toggleFS;
document.addEventListener('fullscreenchange',fsIcon);document.addEventListener('webkitfullscreenchange',fsIcon);
const STANDALONE=matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches||navigator.standalone;
let instEv=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('#inst').hidden=false;$('#inst').lastChild.textContent='Installer'});
addEventListener('appinstalled',()=>{$('#inst').hidden=true;toast('Onde est installée.')});
$('#inst').onclick=async()=>{if(instEv){instEv.prompt();await instEv.userChoice.catch(()=>{});instEv=null;$('#inst').hidden=true}else window.open(SITE,'_blank','noopener')};
function instHint(){
 const h=$('#instHint');
 if(STANDALONE){h.textContent='Onde est installée sur cet appareil.';return}
 if(!TOPWIN){h.innerHTML=`Ici, Onde tourne dans Claude. Pour le vrai plein écran et l'installer comme une appli, ouvre <a href="${SITE}" target="_blank" rel="noopener">la version en ligne</a>.`;return}
 h.textContent=IOS?'Sur iPhone ou iPad : dans Safari, touche Partager, puis « Sur l\'écran d\'accueil ». Onde s\'ouvrira alors sans barre, en plein écran.'
  :'Sur ordinateur : bouton « Installer » en haut, ou icône d\'installation dans la barre d\'adresse. Sur Android : menu du navigateur, puis « Installer l\'application ». Onde s\'ouvrira ensuite en plein écran, sans barre.';
}
if(!TOPWIN){$('#inst').hidden=false;$('#inst').lastChild.textContent='Ouvrir hors de Claude'}
if(TOPWIN&&'serviceWorker' in navigator&&window.isSecureContext&&location.protocol!=='file:'){
 const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l);
 const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('Nouvelle version d\'Onde prête : recharge la page pour en profiter.')});
}

/* ---------- Cercle animé ---------- */
const cv=$('#viz'),g2=cv.getContext('2d'),dialEl=$('.dial');let td=null,VW=0,breathS=0,auraS=0,auraO=-1;
const still=matchMedia('(prefers-reduced-motion: reduce)');
function vizSize(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;VW=r.width;cv.width=r.width*d;cv.height=r.height*d;g2.setTransform(d,0,0,d,0,0)}
new ResizeObserver(vizSize).observe(cv);
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||NI.on&&!$('#night').hidden)return;
 const c=getComputedStyle(document.documentElement).getPropertyValue('--hue').trim()||'#ff7f5c';
 const w=VW,cx=w/2,cy=w/2,R=w*.465;g2.clearRect(0,0,w,w);
 const bp=breathAt(),br=bp?bp.k*(bp.soft?.6:1):0;
 breathS+=(br-breathS)*.1;
 const au=auraAt();auraS+=(au-auraS)*(au>auraS?.6:.18);const ao=Math.round(auraS*100)/100;if(ao!==auraO){auraO=ao;dialEl.style.setProperty('--aura',ao)}
 const rd=R*(.55+.3*breathS);
 const gr=g2.createRadialGradient(cx,cy,0,cx,cy,rd);gr.addColorStop(0,c+'38');gr.addColorStop(1,c+'00');
 g2.fillStyle=gr;g2.beginPath();g2.arc(cx,cy,rd,0,7);g2.fill();
 g2.lineCap='round';g2.lineWidth=Math.max(5,w*.012);
 g2.strokeStyle='#ffffff22';g2.beginPath();g2.arc(cx,cy,R,0,7);g2.stroke();
 if(TM()){const fr=1-Math.max(0,run.left)/phaseLen();if(fr>0.001){g2.strokeStyle=c;g2.beginPath();g2.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+fr*Math.PI*2);g2.stroke()}}
 const r0=R*.86;g2.lineWidth=1.6;g2.strokeStyle='#ffffffb0';g2.beginPath();
 const n=180;let amp=0;
 if(run.on&&ana&&!still.matches){if(!td)td=new Float32Array(ana.fftSize);ana.getFloatTimeDomainData(td);let pk=0;for(const v of td)pk=Math.max(pk,Math.abs(v));amp=1/Math.max(pk,.04)}
 for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;let v;if(amp){const k=i%n;v=(td[(k*5)%td.length]*.5+td[(k*5+1)%td.length]*.5)*amp*.4}else v=Math.sin(a*6+now/900)*.05;const rr=r0+v*w*.05;const x=cx+Math.cos(a-Math.PI/2)*rr,y=cy+Math.sin(a-Math.PI/2)*rr;i?g2.lineTo(x,y):g2.moveTo(x,y)}
 g2.stroke();
}

/* Réapplique tout l'état (au démarrage, ou après l'import d'une sauvegarde). */
function applyState(){
 $('#vol').value=st.vol;$('#bal').value=st.bal;$('#long').checked=!!st.long;$('#evo').checked=!!st.evo;$('#actChk').checked=!!st.act;$('#wl').checked=!!st.wl;
 lumApply();lumUI();$('#pulseV').checked=!!st.pulseV;
 setVol();setBal();setTrk();setWarm();setMove();ambSync();mixBadge();
 renderList();renderPL();renderSelects();renderStats();comfortUI();emit('state');ui();
}
/* ---------- Démarrage ---------- */
function boot(d){
 if(d&&d.st){Object.assign(st,d.st);fix()}
 run.left=phaseLen();ACT.i=Math.max(0,st.exo);
 skySize();addEventListener('resize',()=>{clearTimeout(skyT);skyT=setTimeout(skySize,120)});
 $('#vol').value=st.vol;$('#bal').value=st.bal;$('#long').checked=!!st.long;$('#evo').checked=!!st.evo;$('#actChk').checked=!!st.act;$('#wl').checked=!!st.wl;
 lumApply();lumUI();$('#pulseV').checked=!!st.pulseV;
 renderList();renderPL();renderSci();renderSelects();renderStats();instHint();comfortUI();emit('boot');ui();
 requestAnimationFrame(frame);
 window.claude?.hot?.snapshot?.(()=>({st}));
}
/* On démarre une fois tous les scripts chargés : les modules (pensées, voix, sauvegarde) sont alors prêts. */
const go=()=>window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
addEventListener('claude:export',e=>e.detail.setRows('#pls',PL.flatMap(p=>p.tracks.map(t=>({Playlist:p.name,Son:t.name,Description:t.desc,Battement:t.bin?'oui':'non',Preuves:p.ev})))));
