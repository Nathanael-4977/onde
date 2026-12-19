/* Onde : sauvegarde complète (fichier .json) et mur des réalisations.
   Le fichier contient tout l'état d'Onde : réglages, statistiques, objectifs, pensées, mélanges.
   Format : {app:'onde', format:<version>, exported:<date ISO>, st:{…}}. Le même format pourra servir à une synchronisation. */
const BK={pending:null};
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#bkOut').onclick=()=>{
 saveNow();
 const d=new Date(),p=n=>String(n).padStart(2,'0');
 const data={app:'onde',format:SCHEMA,exported:d.toISOString(),st:JSON.parse(JSON.stringify(st))};
 dl(new Blob([JSON.stringify(data)],{type:'application/json'}),`onde-sauvegarde-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`);
 toast('Sauvegarde téléchargée.');
};
$('#bkIn').onclick=()=>$('#bkFile').click();
$('#bkFile').onchange=async e=>{
 const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>20e6){toast('Ce fichier est trop gros pour être une sauvegarde d\'Onde.');return}
 let d;try{d=JSON.parse(await f.text())}catch(x){toast('Ce fichier n\'est pas une sauvegarde lisible.');return}
 const src=d&&d.app==='onde'&&d.st&&typeof d.st==='object'?d.st:null;
 if(!src||Array.isArray(src)){toast('Ce fichier n\'est pas une sauvegarde d\'Onde.');return}
 if(+d.format>SCHEMA){toast('Cette sauvegarde vient d\'une version plus récente d\'Onde : recharge la page, puis réessaie.');return}
 BK.pending={st:bkClean(src),date:d.exported};
 const s=BK.pending.st,pl=(n,a,b)=>n+' '+(n>1?b:a),dt=new Date(BK.pending.date);
 $('#bkSum').innerHTML=`${isNaN(dt)?'Cette sauvegarde':'La sauvegarde du '+esc(dt.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}))} contient <b>${pl(s.ses.length,'session','sessions')}</b>, <b>${pl(s.notes.length,'pensée','pensées')}</b> et <b>${pl(s.mixes.length,'mélange','mélanges')}</b>. Sur cet appareil : ${pl(st.ses.length,'session','sessions')}, ${pl(st.notes.length,'pensée','pensées')}, ${pl(st.mixes.length,'mélange','mélanges')}.`;
 openM('#bkM');
};
/* passe la sauvegarde dans les mêmes contrôles que les données de l'appareil (ancien format, valeurs manquantes…) */
function bkClean(src){
 const keep=st;
 try{st=Object.assign(DEF(),JSON.parse(JSON.stringify(src)));fix();return st}
 finally{st=keep;buildMixes()}
}
function bkMerge(im){
 // minutes par jour : le plus grand des deux, pour ne pas compter deux fois une même journée
 for(const[k,v]of Object.entries(im.hist))st.hist[k]=Math.max(+st.hist[k]||0,+v||0);
 const key=s=>s.t+'|'+(s.tr||'')+'|'+s.m,mine=new Map(st.ses.map(s=>[key(s),s]));
 im.ses.forEach(s=>{const o=mine.get(key(s));if(o){if(!o.r&&s.r)o.r=s.r}else{st.ses.push(s);mine.set(key(s),s)}});
 st.ses.sort((a,b)=>a.t-b.t);if(st.ses.length>SESMAX)st.ses.splice(0,st.ses.length-SESMAX);
 const ns=new Map(st.notes.map(n=>[n.id,n]));
 im.notes.forEach(n=>{const o=ns.get(n.id);if(o)o.done=o.done||n.done;else{st.notes.push(n);ns.set(n.id,n)}});
 st.notes.sort((a,b)=>a.t-b.t);
 const ms=new Set(st.mixes.map(m=>m.id));im.mixes.forEach(m=>{if(!ms.has(m.id))st.mixes.push(m)});
 if(!st.goal&&im.goal)st.goal=im.goal;
}
$('#bkM').addEventListener('click',e=>{
 const b=e.target.closest('[data-bk]');if(!b||!BK.pending)return;
 const im=BK.pending.st,how=b.dataset.bk;BK.pending=null;
 if(run.on)pause();
 if(how==='merge')bkMerge(im);
 else{st=Object.assign(DEF(),im);hideBilan()}
 fix();SUR=st.sur||null;resetTimer();saveNow();closeM('#bkM');applyState();
 toast(how==='merge'?'Sauvegarde fusionnée avec tes données.':'Tes données ont été remplacées par la sauvegarde.');
});

/* ---------- Mur des réalisations : chaque session avec un objectif ---------- */
const WST={ok:['Fini','ok'],mi:['À moitié','mi'],non:['Pas encore','non']};
let wallN=30;
function renderWall(){
 const all=st.ses.filter(s=>s.g&&s.m>0).sort((a,b)=>b.t-a.t),f=st.wallF,list=f==='all'?all:all.filter(s=>s.r===f);
 const cnt={all:all.length,ok:0,mi:0,non:0};all.forEach(s=>{if(cnt[s.r]!=null)cnt[s.r]++});
 $$('#wallSeg button').forEach(b=>{const v=b.dataset.v;b.setAttribute('aria-pressed',v===f);b.querySelector('b').textContent=cnt[v]?cnt[v]:''});
 const np={};st.notes.forEach(n=>{if(n.sid)np[n.sid]=(np[n.sid]||0)+1});
 const y=new Date().getFullYear();
 $('#wallL').innerHTML=!all.length?'<li class="empty">Écris un objectif avant ta prochaine session : chaque objectif terminé viendra s\'afficher ici.</li>'
  :!list.length?'<li class="empty">Aucune session dans cette catégorie pour l\'instant.</li>'
  :list.slice(0,wallN).map(s=>{
   const w=WST[s.r]||['Sans réponse','x'],d=new Date(s.t-s.m*60000),n=s.id?np[s.id]||0:0;
   const day=d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',year:d.getFullYear()===y?undefined:'numeric'}).replace(/\./g,'');
   return`<li><span class="wst wst-${w[1]}"><i></i>${w[0]}</span><div class="wtx"><b>${esc(s.g)}</b><small>${esc(day)} · ${hm(+d)} · ${fmtM(s.m)}${s.k==='rit'?' · 5 minutes pour démarrer':''}${n?' · '+n+' pensée'+(n>1?'s':''):''}</small></div></li>`;
  }).join('');
 $('#wallMore').hidden=list.length<=wallN;
}
$('#wallSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.wallF=b.dataset.v;wallN=30;save();renderWall()});
$('#wallMore').onclick=()=>{wallN+=30;renderWall()};
hook('stats',renderWall);
