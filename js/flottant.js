/* Onde : mini-lecteur flottant (Document Picture-in-Picture, Chrome et Edge sur ordinateur).
   Une petite fenêtre toujours au-dessus des autres : temps, phase, son en cours, lecture/pause, son suivant, muet,
   et un champ pour noter une pensée sans revenir sur l'onglet. Elle se met à jour à chaque tic du minuteur (hook 'tick'),
   à chaque changement d'affichage (hook 'ui') et au muet (hook 'mute'). La fermer ne touche à rien d'autre. */
const PIP={ok:'documentPictureInPicture' in window&&window===window.top, // l'API ne marche que dans une page principale, pas dans un cadre
 win:null,d:null,k:{},msgT:0};
const ICNXT='<svg viewBox="0 0 24 24"><path d="M5 5l9 7-9 7zM16 5h3v14h-3z" fill="currentColor"/></svg>';
const PIPCSS=`
:root{color-scheme:dark;--ink:#f3f7f6;--mut:#c2d2d2;--hue:#ff7f5c}
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{font:15px/1.4 Figtree,system-ui,"Segoe UI",sans-serif;color:var(--ink);background:#081317;overflow:hidden;user-select:none}
.bg{position:fixed;inset:0;background-size:cover;background-position:center;opacity:.5;transition:opacity .6s}
.bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#050c0fb0,#050c0fe6)}
.pp{position:relative;height:100%;display:grid;grid-template-rows:auto 1fr auto;gap:8px;padding:12px 14px 12px}
.hd{display:flex;align-items:baseline;justify-content:space-between;gap:10px;min-width:0}
.ph{font-size:.74rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--hue);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.n{font-size:.74rem;color:var(--mut);white-space:nowrap}
.mid{display:flex;align-items:center;gap:12px;min-width:0}
.ck{font:600 2.5rem/1 Outfit,Figtree,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.tr{min-width:0;flex:1}
.tn{font-weight:600;font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp{font-size:.8rem;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bt{display:flex;gap:8px;align-items:center}
button{font:inherit;color:inherit;border:0;cursor:pointer;display:grid;place-items:center;border-radius:99px;background:#ffffff14;width:38px;height:38px;padding:0;flex:none}
button:hover{background:#ffffff24}
button svg{width:18px;height:18px}
button.pl{width:44px;height:44px;background:var(--ink);color:#0b161a}
button.pl:hover{background:#fff}
button[aria-pressed=true]{color:var(--hue)}
:focus-visible{outline:2px solid var(--hue);outline-offset:2px}
form{flex:1;min-width:0;display:flex}
input{flex:1;min-width:0;height:38px;border-radius:99px;border:1px solid #ffffff22;background:#ffffff0d;color:var(--ink);font:inherit;font-size:.86rem;padding:0 14px;outline:none}
input:focus{border-color:var(--hue);background:#ffffff14}
input::placeholder{color:#b4c6c6b0}
input.ok::placeholder{color:var(--hue)}
`;
function pipBuild(w){
 const d=w.document;d.title='Onde';d.documentElement.lang='fr';
 for(const href of['https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Outfit:wght@600&display=swap']){const l=d.createElement('link');l.rel='stylesheet';l.href=href;d.head.append(l)}
 const s=d.createElement('style');s.textContent=PIPCSS;d.head.append(s);
 d.body.innerHTML=`<div class="bg" id="bg"></div><div class="pp">
  <div class="hd"><span class="ph" id="ph"></span><span class="n" id="n"></span></div>
  <div class="mid"><div class="ck" id="ck">00:00</div><div class="tr"><div class="tn" id="tn"></div><div class="tp" id="tp"></div></div></div>
  <div class="bt"><button class="pl" id="pl"></button><button id="nx" aria-label="Son suivant" title="Son suivant (N)">${ICNXT}</button><button id="mu"></button>
   <form id="fm" autocomplete="off"><input id="in" maxlength="500" placeholder="Une pensée qui te distrait ?" aria-label="Noter une pensée qui te distrait"></form></div>
 </div>`;
 const $p=id=>d.getElementById(id);
 $p('pl').onclick=()=>{run.on?pause():start()};
 $p('nx').onclick=()=>nextTrack();
 $p('mu').onclick=()=>toggleMute();
 const inp=$p('in');
 $p('fm').onsubmit=e=>{e.preventDefault();if(psAdd(inp.value)){inp.value='';pipMsg('Note capturée. Reviens à ta tâche.')}};
 d.addEventListener('keydown',e=>{
  if(e.target===inp){if(e.key==='Escape'){inp.value='';inp.blur()}return}
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(e.code==='Space'){e.preventDefault();$p('pl').click()}
  else if(k==='n')nextTrack();
  else if(k==='m')toggleMute();
  else if(k==='t'){e.preventDefault();inp.focus()}
  else if(k==='w')w.close();
 });
 PIP.d=d;PIP.k={};
}
function pipMsg(t){const i=PIP.d&&PIP.d.getElementById('in');if(!i)return;clearTimeout(PIP.msgT);i.placeholder=t;i.classList.add('ok');PIP.msgT=setTimeout(()=>{i.placeholder='Une pensée qui te distrait ?';i.classList.remove('ok')},2200)}
/* on ne réécrit que ce qui a changé */
function pipSet(id,key,v,fn){if(PIP.k[id+key]===v)return;PIP.k[id+key]=v;fn(PIP.d.getElementById(id),v)}
function pipSync(){
 if(!PIP.d)return;
 const txt=(el,v)=>el.textContent=v;
 pipSet('ck','t',$('#clock').textContent,txt);
 pipSet('ph','t',$('#ph').textContent,txt);
 pipSet('tn','t',$('#tn').textContent,txt);
 pipSet('tp','t',$('#tp').textContent,txt);
 const n=psOf(run.sid).length;pipSet('n','t',n?n+(n>1?' pensées notées':' pensée notée'):'',txt);
 pipSet('pl','on',run.on,(el,on)=>{el.innerHTML=on?ICS:ICP;const l=on?'Pause (Espace)':'Lecture (Espace)';el.setAttribute('aria-label',l);el.title=l});
 pipSet('mu','m',MUTED,(el,m)=>{el.innerHTML=m?ICMUTE:ICVOL;el.setAttribute('aria-pressed',m);const l=m?'Remettre le son (M)':'Couper le son (M)';el.setAttribute('aria-label',l);el.title=l});
 pipSet('bg','s',scnId,(el,id)=>{if(id)el.style.backgroundImage=`url(${thumb(id,360,240)})`}); // le paysage du moment, très assombri
 const hue=getComputedStyle(document.documentElement).getPropertyValue('--hue').trim();
 pipSet('bg','h',hue,(el,h)=>{if(h)PIP.d.documentElement.style.setProperty('--hue',h)});
 PIP.d.title=($('#clock').textContent||'')+' · Onde';
}
const pipLater=()=>queueMicrotask(pipSync); // après drawFace(), qui suit l'événement 'tick'
hook('tick',pipLater);hook('ui',pipLater);hook('mute',pipLater);hook('state',pipLater);
function pipUI(){const b=$('#pipB');b.setAttribute('aria-pressed',!!PIP.win);const l=PIP.win?'Fermer le mini-lecteur flottant (touche W)':'Mini-lecteur flottant, toujours au-dessus des autres fenêtres (touche W)';b.title=l;b.setAttribute('aria-label',l)}
async function pipToggle(){
 if(!PIP.ok)return;
 if(PIP.win){PIP.win.close();return}
 try{
  const w=await documentPictureInPicture.requestWindow({width:360,height:168});
  PIP.win=w;pipBuild(w);pipSync();pipUI();
  w.addEventListener('pagehide',()=>{if(PIP.win!==w)return;clearTimeout(PIP.msgT);PIP.win=null;PIP.d=null;PIP.k={};pipUI()}); // fermée par la croix, par W ou avec l'onglet
 }catch(e){toast('Le mini-lecteur n\'a pas pu s\'ouvrir. Clique sur le bouton pour réessayer.')}
}
$('#pipB').hidden=!PIP.ok;
if(PIP.ok){$('#pipB').onclick=e=>{e.stopPropagation();pipToggle()};pipUI()}
