/* Onde : journal des pensées parasites.
   Pendant une session, T (ou le bouton « Pensées ») ouvre un petit champ : on écrit, Entrée, et on revient à sa tâche.
   Chaque note garde son texte, l'heure, l'objectif en cours et la session (sid), et se coche une fois traitée.
   Format d'une note : {id, t, text, goal, sid, done}. */
const psCap=$('#psCap'),psIn=$('#psIn'),PSMAX=3000;
let psMsgT=0,psPrev=null;
const psOf=sid=>sid?st.notes.filter(n=>n.sid===sid):[];
const psOpen=()=>!psCap.hidden;
function psShow(){
 psPrev=document.activeElement;psCap.hidden=false;psMsg();psCount();
 psIn.focus({preventScroll:true});
}
function psClose(){
 if(psCap.hidden)return;
 psCap.hidden=true;psIn.blur();
 if(psPrev&&psPrev!==document.body&&psPrev.focus&&document.contains(psPrev))psPrev.focus({preventScroll:true});
 psPrev=null;
}
function psToggle(){psOpen()?psClose():psShow()}
function psMsg(t){
 const m=$('#psMsg');clearTimeout(psMsgT);
 if(t){m.textContent=t;m.classList.add('ok');psMsgT=setTimeout(()=>psMsg(),1800)}
 else{m.textContent=matchMedia('(hover:none) and (pointer:coarse)').matches?'Puis reviens à ta tâche.':'Entrée pour noter · Échap pour fermer';m.classList.remove('ok')}
}
function psAdd(text){
 text=String(text||'').trim().slice(0,500);if(!text)return false;
 st.notes.push({id:uid(),t:Date.now(),text,goal:run.sp&&run.sp.k==='gd'?'':st.goal,sid:run.sid,done:false});
 if(st.notes.length>PSMAX){const i=st.notes.findIndex(n=>n.done);st.notes.splice(i>=0?i:0,1)} // on oublie d'abord les plus anciennes déjà traitées
 saveNow();psCount();psRefresh();
 return true;
}
psCap.addEventListener('submit',e=>{e.preventDefault();if(psAdd(psIn.value)){psIn.value='';psMsg('Note capturée')}else psClose()});
psIn.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();psClose()}});
// un clic ailleurs referme le champ, sauf s'il contient un texte en cours
document.addEventListener('pointerdown',e=>{if(psOpen()&&!psCap.contains(e.target)&&!e.target.closest('#psB')&&!psIn.value.trim())psClose()});
$('#psB').onclick=()=>psToggle();
$('#psAll').onclick=()=>{psClose();psJournal()};
$('#navPs').onclick=()=>psJournal();

/* compteur discret : pensées notées pendant la session en cours */
function psCount(){
 const n=psOf(run.sid).length,b=$('#psN'),todo=st.notes.filter(x=>!x.done).length;
 b.hidden=!n;b.textContent=n;
 $('#psB').title=(n?n+(n>1?' pensées notées':' pensée notée')+' pendant cette session. ':'')+'Noter une pensée qui te distrait (touche T)';
 $('#psAll').textContent=todo?'Toutes mes pensées · '+todo+' à traiter':'Toutes mes pensées';
}
hook('ui',psCount);

/* ---------- Affichage d'une note (journal et bilan de fin de session) ---------- */
const psDay=t=>{
 const d=new Date(t),k=dkey(d),y=new Date();y.setDate(y.getDate()-1);
 if(k===today())return'Aujourd\'hui';if(k===dkey(y))return'Hier';
 const s=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'});
 return s.charAt(0).toUpperCase()+s.slice(1);
};
const psRow=(n,del=true)=>`<div class="psi${n.done?' done':''}"><label class="psk"><input type="checkbox" data-ps="${esc(n.id)}"${n.done?' checked':''}><span class="pst"><span>${esc(n.text)}</span><small>${hm(n.t)}${n.goal?' · '+esc(n.goal):''}</small></span></label>${del?`<button type="button" class="lnk del" data-psdel="${esc(n.id)}" aria-label="Supprimer cette pensée" title="Supprimer">${ICX}</button>`:''}</div>`;
function psBilanHTML(notes,alone){
 const n=notes.length;
 return`<div class="bpn">${alone?'<p>Session terminée.</p>':''}<div class="bph"><span class="k">${n} pensée${n>1?'s':''} notée${n>1?'s':''} pendant la session</span><button type="button" class="lnk" data-pscopy="s">Copier</button><button type="button" class="lnk" data-psj>Journal</button>${alone?'<button type="button" class="lnk" data-bclose>Masquer</button>':''}</div><div class="bpl">${notes.map(x=>psRow(x,false)).join('')}</div></div>`;
}

/* ---------- Journal ---------- */
function psJournal(){psRender();openM('#psM')}
function psRefresh(){if(!$('#psM').hidden)psRender();if(!$('#bilan').hidden)renderBilan()}
function psRender(){
 const all=st.notes.slice().sort((a,b)=>b.t-a.t),todo=all.filter(n=>!n.done).length,list=st.psF==='todo'?all.filter(n=>!n.done):all;
 $$('#psSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.psF));
 const dn=all.length-todo;
 $('#psCnt').textContent=all.length?(todo?todo+' à traiter':'Tout est traité')+(dn?' · '+dn+' traitée'+(dn>1?'s':''):''):'';
 if(!list.length)$('#psL').innerHTML=`<p class="empty">${all.length?'Tout est traité. Bravo.':'Aucune pensée notée pour l\'instant. Pendant une session, appuie sur T (ou sur le bouton « Pensées ») pour en noter une sans perdre le fil.'}</p>`;
 else{let h='',day='';for(const n of list){const d=psDay(n.t);if(d!==day){h+=`<h3 class="psd">${esc(d)}</h3>`;day=d}h+=psRow(n)}$('#psL').innerHTML=h}
 $('#psCopy').disabled=!list.length;$('#psClean').disabled=!dn;$('#psWipe').disabled=!all.length;
}
$('#psSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.psF=b.dataset.v;save();psRender()});

/* cocher une note, dans le journal ou dans le bilan */
document.addEventListener('change',e=>{
 const id=e.target.dataset&&e.target.dataset.ps;if(!id)return;
 const n=st.notes.find(x=>x.id===id);if(!n)return;
 n.done=e.target.checked;save();psCount();
 const row=e.target.closest('.psi');if(row)row.classList.toggle('done',n.done);
 const inJ=$('#psM').contains(e.target);
 if(!inJ&&!$('#psM').hidden)psRender();
 if(inJ&&!$('#bilan').hidden)renderBilan();
 if(inJ)setTimeout(()=>{if(!$('#psM').hidden)psRender()},st.psF==='todo'?650:0); // la note cochée reste visible un instant avant de partir
});

/* copier : une ligne par pensée, prête à coller dans une liste de tâches */
async function psCopy(list){
 if(!list.length)return;
 const txt=list.map(n=>'- '+n.text).join('\n');let ok=false;
 try{await navigator.clipboard.writeText(txt);ok=true}catch(e){
  const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.append(ta);ta.select();
  try{ok=document.execCommand('copy')}catch(x){}ta.remove();
 }
 toast(ok?(list.length>1?list.length+' pensées copiées.':'Pensée copiée.'):'La copie n\'a pas marché sur ce navigateur.');
}
/* confirmation en deux temps, comme pour les mélanges */
function armed(btn,label){
 if(btn.dataset.arm){clearTimeout(+btn.dataset.arm);delete btn.dataset.arm;btn.classList.remove('sure');if(btn.dataset.lab){btn.textContent=btn.dataset.lab;delete btn.dataset.lab}return true}
 btn.classList.add('sure');
 if(label){btn.dataset.lab=btn.textContent;btn.textContent=label}
 btn.dataset.arm=setTimeout(()=>{delete btn.dataset.arm;btn.classList.remove('sure');if(btn.dataset.lab){btn.textContent=btn.dataset.lab;delete btn.dataset.lab}},4000);
 return false;
}
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-psdel]');
 if(d){if(!armed(d)){toast('Touche encore la croix pour supprimer cette pensée.');return}
  st.notes=st.notes.filter(n=>n.id!==d.dataset.psdel);saveNow();psCount();psRefresh();renderStats();return}
 if(e.target.closest('[data-pscopy]')){psCopy(psOf(bil.sid));return}
 if(e.target.closest('[data-psj]')){psJournal();return}
});
$('#psCopy').onclick=()=>psCopy(st.notes.slice().sort((a,b)=>b.t-a.t).filter(n=>st.psF==='all'||!n.done));
$('#psClean').onclick=e=>{if(!armed(e.currentTarget,'Toucher encore pour confirmer'))return;const k=st.notes.length;st.notes=st.notes.filter(n=>!n.done);saveNow();psCount();psRefresh();renderStats();toast((k-st.notes.length)+' pensée'+(k-st.notes.length>1?'s':'')+' effacée'+(k-st.notes.length>1?'s':'')+'.')};
$('#psWipe').onclick=e=>{if(!armed(e.currentTarget,'Toucher encore pour tout effacer'))return;st.notes=[];saveNow();psCount();psRefresh();renderStats();toast('Le journal est vide.')};
hook('state',()=>{psCount();psRefresh()});
