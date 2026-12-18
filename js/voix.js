/* Onde : voix des séances guidées et déroulé des séances.
   La voix vient du navigateur (Web Speech API) : rien n'est envoyé sur internet par Onde.
   On choisit automatiquement la voix française la plus naturelle de l'appareil : voix neuronales d'abord
   (Edge « Natural », Apple « Améliorée » ou « Premium », Google), les vieilles voix mécaniques en dernier.
   Sans voix : guide visuel (texte sous le cadran, cadran qui respire) et bols à chaque étape. */
const VX={ok:'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,list:[],voice:null,q:[],cur:-1,unlocked:false};
const VXPITCH=.95; // un peu plus grave : plus posé, plus chaleureux
const NATRE=/natural|neural|premium|enhanced|amélior|wavenet|studio|journey|siri|network/;
const vxKey=v=>(v.name+' '+(v.voiceURI||'')).toLowerCase();
const vxNat=v=>NATRE.test(vxKey(v))||(/microsoft/.test(vxKey(v))&&/online/.test(vxKey(v)));
function vxScore(v){
 const n=vxKey(v);let s=0;
 if(vxNat(v))s+=14;                                  // voix neuronales : de loin les plus naturelles
 if(/google/.test(n))s+=5;                           // Google français : correcte
 if(/com\.apple\.voice\.(premium|enhanced)/.test(n))s+=2;
 if(/eloquence|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|bahh|bells|boing|bubbles|jester|organ|trinoids|whisper|zarvox|albert|bad news|good news|cellos|wobble|superstar|ralph|fred|junior|kathy/.test(n))s-=12; // voix de démonstration d'Apple
 if(/compact|espeak|pico/.test(n))s-=10;
 if(/microsoft/.test(n)&&!/online|natural/.test(n))s-=2; // Hortense, Julie, Paul : anciennes voix de Windows
 if(/^fr[-_]fr/i.test(v.lang))s+=3;else if(/^fr[-_](ca|be|ch)/i.test(v.lang))s+=1;
 if(v.localService)s+=1;
 if(!navigator.onLine&&!v.localService)s-=40;        // hors ligne, une voix en ligne ne parlerait pas
 return s;
}
const vxName=v=>v.name.replace(/^(Microsoft|Apple)\s+/i,'').replace(/\s*\((Natural|Enhanced|Premium|Améliorée)\)/ig,'').replace(/\s+Online\b/i,'').replace(/\s*[-–]\s*(French|Français).*$/i,'').replace(/\s*\((France|Canada|Belgique|Suisse)\)/i,'')
 +(/[-_]CA/i.test(v.lang)?' (Canada)':/[-_]BE/i.test(v.lang)?' (Belgique)':/[-_]CH/i.test(v.lang)?' (Suisse)':'')+(vxNat(v)?' · naturelle':'')+(v.localService?'':' · en ligne');
function vxLoad(){
 if(!VX.ok)return;
 VX.list=speechSynthesis.getVoices().filter(v=>/^fr($|[-_])/i.test(v.lang)).sort((a,b)=>vxScore(b)-vxScore(a));
 VX.voice=VX.list.find(v=>v.voiceURI===st.voice.uri)||VX.list[0]||null;
 vxSettings();gdVis();
}
if(VX.ok){
 speechSynthesis.addEventListener?speechSynthesis.addEventListener('voiceschanged',vxLoad):(speechSynthesis.onvoiceschanged=vxLoad);
 let k=0;const iv=setInterval(()=>{vxLoad();if(VX.list.length||++k>12)clearInterval(iv)},400); // certains navigateurs ne préviennent pas
 addEventListener('online',vxLoad);addEventListener('offline',vxLoad);
}
const vxCan=()=>VX.ok&&!!VX.voice&&!st.voice.off;
function vxStop(){if(VX.ok)speechSynthesis.cancel();VX.q=[];VX.cur=-1;duck(false)}
/* iPhone : la première phrase doit partir d'un geste. On « réveille » la voix au clic qui lance la séance. */
function vxUnlock(){if(!VX.ok||VX.unlocked)return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);VX.unlocked=true}catch(e){}}
function vxSay(text,i){
 if(!vxCan()||MUTED)return false;
 if(speechSynthesis.paused)speechSynthesis.resume();
 // une phrase à la fois : certaines voix s'arrêtent au bout d'une quinzaine de secondes, et les « … » font de vraies pauses
 const parts=sayParts(text);
 VX.cur=i;
 parts.forEach((t,j)=>{
  const u=new SpeechSynthesisUtterance(t);u.voice=VX.voice;u.lang=VX.voice.lang;u.rate=st.voice.rate;u.volume=st.voice.vol;u.pitch=VXPITCH;
  u.onstart=()=>duck(true);
  u.onend=u.onerror=()=>{if(j===parts.length-1&&VX.cur===i)VX.cur=-1;setTimeout(()=>{if(!speechSynthesis.speaking&&!speechSynthesis.pending)duck(false)},250)};
  VX.q.push(u);speechSynthesis.speak(u); // on garde une référence : sans elle, Chrome perd parfois la fin de phrase
 });
 if(VX.q.length>60)VX.q.splice(0,VX.q.length-60);
 return true;
}

/* ---------- Déroulé d'une séance guidée ---------- */
const GD={cues:[],i:0,vis:false,cap:'',capT:0};
/* Le texte change en fondu : l'ancien s'efface, puis le nouveau apparaît. */
function gdCap(t){
 const c=$('#gCap');clearTimeout(GD.capT);GD.cap=t||'';
 if(!t){c.classList.add('fade');GD.capT=setTimeout(()=>{c.hidden=true;c.textContent=''},700);return}
 if(c.hidden){c.textContent=t;c.classList.add('fade');c.hidden=false;void c.offsetWidth;c.classList.remove('fade');return}
 c.classList.add('fade');GD.capT=setTimeout(()=>{c.textContent=t;c.classList.remove('fade')},650);
}
/* Guide visuel : sans voix, le texte est un peu plus grand et le cadran respire doucement toute la séance. */
function gdVis(){
 const on=!!(run.sp&&run.sp.k==='gd'&&!run.sp.done);GD.vis=on&&!vxCan();
 $('#stage').classList.toggle('gdv',GD.vis);
 if(on&&GD.vis&&(!BRX||BRX.soft))BRX={t0:0,ins:4,ex:6,end:Infinity,soft:true};
 if(on&&!GD.vis&&BRX&&BRX.soft)BRX=null;
}
hook('gdstart',tr=>{
 vxStop();vxUnlock();gdCap('');BRX=null;
 GD.cues=seanceCues(tr.gd,vxCan()?st.voice.rate:.9);GD.i=0;
 setTimeout(gdVis,0); // une fois la séance lancée
 if(!st.voice.off&&!vxCan())toast(VX.ok?'Pas de voix française sur cet appareil : le texte s\'affiche sous le cadran, et un bol marque chaque étape.':'Ce navigateur ne lit pas de texte : le texte s\'affiche sous le cadran, et un bol marque chaque étape.');
});
function gdCue(c,i,late){
 const[t,x,y,z,w]=c;
 if(typeof x==='number'){if(!late)bowls(x,.055*(y||1));return}
 if(x==='sec'){run.sp.sec=y;drawFace();return}
 if(x==='br'){const el=gdEl();if(el<t+w*(y+z))BRX={t0:t,ins:y,ex:z,end:t+w*(y+z)};return}
 if(x==='^'){ // réveil progressif : le fond remonte doucement
  if(cur&&AC){const g=cur.bus.gain,tt=AC.currentTime;g.cancelScheduledValues(tt);g.setValueAtTime(g.value,tt);g.linearRampToValueAtTime(1.45,tt+(y||60))}
  return;
 }
 if(x==='v'){if(!late)vxSay(y,i);return} // « inspire », « expire » : la voix seule, le texte reste
 gdCap(x);if(!late)vxSay(x,i);
}
const gdEl=()=>(phaseLen()-run.left)/1000;
hook('tick',()=>{
 const sp=run.sp;if(!sp||sp.k!=='gd'||!run.on||sp.done)return;
 const el=gdEl();
 if(BRX&&!BRX.soft&&el>=BRX.end){BRX=null;gdVis()}
 while(GD.i<GD.cues.length&&GD.cues[GD.i][0]<=el){
  const c=GD.cues[GD.i],late=el-c[0]>15&&GD.i+1<GD.cues.length&&GD.cues[GD.i+1][0]<=el; // après une longue absence, on ne rattrape pas tout d'un coup
  gdCue(c,GD.i,late);GD.i++;
 }
});
hook('pause',()=>{
 if(!run.sp||run.sp.k!=='gd')return;
 const was=VX.cur;vxStop();
 if(was>=0)GD.i=Math.min(GD.i,was); // la phrase coupée par la pause sera redite à la reprise
});
hook('mute',m=>{if(m)vxStop()});
hook('spstop',k=>{if(k==='gd'){vxStop();gdCap('');BRX=null;gdVis()}});
hook('gdend',()=>{BRX=null;gdVis();setTimeout(()=>{if(!run.sp)gdCap('')},8600)});

/* ---------- Réglages de la voix ---------- */
const rateLab=r=>r<.78?'Très lente':r<.93?'Posée':r<1.02?'Normale':'Rapide';
const VXTIP='Sur ordinateur, Microsoft Edge propose gratuitement des voix françaises naturelles (Denise, Henri, Vivienne…). Sur iPhone, iPad ou Mac : Réglages, Accessibilité, Contenu énoncé, Voix, Français, puis télécharge une voix « Améliorée » ou « Premium ».';
function vxSettings(){
 const sel=$('#vxV'),h=$('#vxH'),q=$('#vxQ');if(!sel)return;
 $('#vxVol').value=st.voice.vol;$('#vxRate').value=st.voice.rate;$('#vxRateV').textContent=rateLab(st.voice.rate);$('#vxOff').checked=!!st.voice.off;
 const off=!!st.voice.off;['#vxV','#vxVol','#vxRate','#vxTest'].forEach(s=>$(s).disabled=off||!VX.list.length);
 if(!VX.ok||!VX.list.length){
  sel.innerHTML='<option value="">Aucune voix française</option>';
  h.textContent=!VX.ok?'Ce navigateur ne sait pas lire de texte à voix haute : les séances se font avec le guide visuel et les bols.'
   :'Aucune voix française trouvée sur cet appareil : les séances se font avec le guide visuel et les bols. Pour en ajouter : sur Windows, Paramètres, Heure et langue, Voix ; sur Android, Paramètres, Synthèse vocale ; sur iPhone, Réglages, Accessibilité, Contenu énoncé, Voix.';
  q.textContent=VXTIP;return;
 }
 sel.innerHTML=`<option value="">Automatique : ${esc(vxName(VX.list[0]))}</option>`+VX.list.map(v=>`<option value="${esc(v.voiceURI)}">${esc(vxName(v))}</option>`).join('');
 sel.value=VX.list.some(v=>v.voiceURI===st.voice.uri)?st.voice.uri:'';
 h.textContent=off?'La voix est coupée : le texte s\'affiche sous le cadran en fondu, le cadran guide la respiration, et un bol marque chaque nouvelle étape.'
  :'Pendant une séance, l\'écran reste allumé pour que la voix continue. Les voix « en ligne » ne marchent qu\'avec internet.';
 const nat=VX.voice&&vxNat(VX.voice);
 q.textContent=(nat?'Voix naturelle : la plus agréable trouvée sur cet appareil. ':'Cette voix est une voix standard, un peu mécanique. ')+'La qualité dépend du navigateur et du système. '+(nat?'':VXTIP);
}
$('#vxV').onchange=e=>{st.voice.uri=e.target.value;VX.voice=VX.list.find(v=>v.voiceURI===st.voice.uri)||VX.list[0]||null;save();vxSettings()};
$('#vxVol').oninput=e=>{st.voice.vol=+e.target.value;save()};
$('#vxRate').oninput=e=>{st.voice.rate=+e.target.value;$('#vxRateV').textContent=rateLab(st.voice.rate);save()};
$('#vxOff').onchange=e=>{st.voice.off=e.target.checked;if(st.voice.off)vxStop();save();vxSettings();gdVis()};
$('#vxTest').onclick=()=>{
 if(MUTED){toast('Le son est coupé : touche M pour le remettre.');return}
 vxStop();vxSay('Bonjour. Installe-toi confortablement. Je vais te guider, tout doucement, pendant tes séances.',-2);
};
hook('boot',vxSettings);hook('state',()=>{vxLoad()});
