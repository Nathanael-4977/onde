/* Onde : voix des séances guidées et déroulé des séances.
   La voix vient du navigateur (Web Speech API) : rien n'est envoyé sur internet par Onde.
   On choisit automatiquement la meilleure voix française de l'appareil (voix « naturelles » d'abord,
   puis voix installées sur l'appareil, utilisables hors ligne). Sans voix française : bols et texte à l'écran. */
const VX={ok:'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,list:[],voice:null,q:[],cur:-1,unlocked:false};
function vxScore(v){
 const n=(v.name+' '+(v.voiceURI||'')).toLowerCase();let s=0;
 if(/natural|neural|premium|enhanced|amélior|wavenet|studio/.test(n))s+=6;
 if(/google/.test(n))s+=2;
 if(/^fr[-_]fr/i.test(v.lang))s+=3;else if(/^fr[-_](ca|be|ch)/i.test(v.lang))s+=1;
 if(v.localService)s+=1;
 if(!navigator.onLine&&!v.localService)s-=20; // hors ligne, une voix en ligne ne parlerait pas
 if(/compact|espeak/.test(n))s-=4;
 return s;
}
const vxName=v=>v.name.replace(/^(Microsoft|Google|Apple)\s+/i,'').replace(/\s*[-–]\s*(French|Français).*$/i,'').replace(/\s*\((France|Canada|Belgique|Suisse)\)/i,'')
 +(/[-_]CA/i.test(v.lang)?' (Canada)':/[-_]BE/i.test(v.lang)?' (Belgique)':/[-_]CH/i.test(v.lang)?' (Suisse)':'')+(v.localService?'':' · en ligne');
function vxLoad(){
 if(!VX.ok)return;
 VX.list=speechSynthesis.getVoices().filter(v=>/^fr($|[-_])/i.test(v.lang)).sort((a,b)=>vxScore(b)-vxScore(a));
 VX.voice=VX.list.find(v=>v.voiceURI===st.voice.uri)||VX.list[0]||null;
 vxSettings();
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
 const parts=(text.match(/[^.!?…]+[.!?…]*/g)||[text]).map(t=>t.trim()).filter(Boolean);
 VX.cur=i;
 parts.forEach((t,j)=>{
  const u=new SpeechSynthesisUtterance(t);u.voice=VX.voice;u.lang=VX.voice.lang;u.rate=st.voice.rate;u.volume=st.voice.vol;u.pitch=.96;
  u.onstart=()=>duck(true);
  u.onend=u.onerror=()=>{if(j===parts.length-1&&VX.cur===i)VX.cur=-1;setTimeout(()=>{if(!speechSynthesis.speaking&&!speechSynthesis.pending)duck(false)},250)};
  VX.q.push(u);speechSynthesis.speak(u); // on garde une référence : sans elle, Chrome perd parfois la fin de phrase
 });
 if(VX.q.length>60)VX.q.splice(0,VX.q.length-60);
 return true;
}

/* ---------- Déroulé d'une séance guidée ---------- */
const GD={cues:[],i:0};
function gdCap(t){const c=$('#gCap');if(!t){c.hidden=true;c.textContent='';return}c.textContent=t;c.hidden=false;c.classList.remove('in');void c.offsetWidth;c.classList.add('in')}
hook('gdstart',tr=>{
 const sc=SEANCES[tr.gd];GD.cues=sc.cues.slice().sort((a,b)=>a[0]-b[0]);GD.i=0;
 vxStop();vxUnlock();gdCap('');
 if(!st.voice.off&&!vxCan())toast(VX.ok?'Pas de voix française sur cet appareil : la séance se fait avec les bols, et le texte s\'affiche à l\'écran.':'Ce navigateur ne lit pas de texte : la séance se fait avec les bols, et le texte s\'affiche à l\'écran.');
});
function gdCue(c,i,late){
 const[,x,y]=c;
 if(typeof x==='number'){if(!late)bowls(x,.055*(y||1));return}
 if(x==='^'){ // réveil progressif : le fond remonte doucement
  if(cur&&AC){const g=cur.bus.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(1.45,t+(y||60))}
  return;
 }
 gdCap(x);if(!late)vxSay(x,i);
}
hook('tick',()=>{
 const sp=run.sp;if(!sp||sp.k!=='gd'||!run.on||sp.done)return;
 const el=(phaseLen()-run.left)/1000;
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
hook('spstop',k=>{if(k==='gd'){vxStop();gdCap('')}});
hook('gdend',()=>{setTimeout(()=>{if(!run.sp)gdCap('')},8600)});

/* ---------- Réglages de la voix ---------- */
const rateLab=r=>r<.78?'Très lente':r<.9?'Posée':r<1.02?'Normale':'Rapide';
function vxSettings(){
 const sel=$('#vxV'),h=$('#vxH');if(!sel)return;
 $('#vxVol').value=st.voice.vol;$('#vxRate').value=st.voice.rate;$('#vxRateV').textContent=rateLab(st.voice.rate);$('#vxOff').checked=!!st.voice.off;
 const off=!!st.voice.off;['#vxV','#vxVol','#vxRate','#vxTest'].forEach(s=>$(s).disabled=off||!VX.list.length);
 if(!VX.ok||!VX.list.length){
  sel.innerHTML='<option value="">Aucune voix française</option>';
  h.textContent=!VX.ok?'Ce navigateur ne sait pas lire de texte à voix haute : les séances se font avec les bols, et le texte s\'affiche à l\'écran.'
   :'Aucune voix française trouvée sur cet appareil : les séances se font avec les bols, et le texte s\'affiche à l\'écran. Pour en ajouter : sur Windows, Paramètres, Heure et langue, Voix ; sur Android, Paramètres, Synthèse vocale ; sur iPhone, Réglages, Accessibilité, Contenu énoncé, Voix.';
  return;
 }
 sel.innerHTML=`<option value="">Automatique : ${esc(vxName(VX.list[0]))}</option>`+VX.list.map(v=>`<option value="${esc(v.voiceURI)}">${esc(vxName(v))}</option>`).join('');
 sel.value=VX.list.some(v=>v.voiceURI===st.voice.uri)?st.voice.uri:'';
 h.textContent=off?'La voix est coupée : seuls les bols marquent les étapes, et le texte s\'affiche à l\'écran.'
  :'Pendant une séance, l\'écran reste allumé pour que la voix continue. Les voix marquées « en ligne » ne marchent qu\'avec internet.';
}
$('#vxV').onchange=e=>{st.voice.uri=e.target.value;VX.voice=VX.list.find(v=>v.voiceURI===st.voice.uri)||VX.list[0]||null;save();vxSettings()};
$('#vxVol').oninput=e=>{st.voice.vol=+e.target.value;save()};
$('#vxRate').oninput=e=>{st.voice.rate=+e.target.value;$('#vxRateV').textContent=rateLab(st.voice.rate);save()};
$('#vxOff').onchange=e=>{st.voice.off=e.target.checked;if(st.voice.off)vxStop();save();vxSettings()};
$('#vxTest').onclick=()=>{
 if(MUTED){toast('Le son est coupé : touche M pour le remettre.');return}
 vxStop();vxSay('Bonjour. Voici la voix qui guidera tes séances de repos et de méditation.',-2);
};
hook('boot',vxSettings);hook('state',()=>{vxLoad()});
