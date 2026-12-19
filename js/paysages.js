/* Onde : paysages peints sur canvas.
   Chaque paysage : ciel, halos de lumière, plans de relief de plus en plus nets (flou de profondeur),
   bancs de brume qui dérivent, particules, grain et vignettage. Les plans bougent un peu avec la souris.
   Plans : [type, base, amplitude, couleur, opacité, flou, profondeur, éclat du sommet]
   Brume : ['fog', couleur, opacité, hauteur, profondeur] ; eau : ['water', hauteur, couleur].
   Reliefs : mount, hill, dune, forest, rock, mesa (plateaux du canyon), obs (colline avec un observatoire et des pins).
   Ciel : stars, galaxy (opacité), shoot (étoiles filantes), moon [x, y, rayon, couleur] (croissant), glints (reflets d'étoiles sur l'eau), rainA (pluie plus discrète). */
const SCN={
 focus:{seed:11,sky:['#060208','#1a0713','#451224'],glow:[[.64,.62,.55,'#ff5a3c',.55],[.64,.62,.12,'#ffb48a',.6],[.64,.62,.03,'#fff0e2',.95]],
  layers:[['mount',.60,.22,'#5a1d31',.55,26,.15],['fog','#ff7a5a',.35,.63,.3],['mount',.68,.16,'#2e0e1b',.85,10,.45],['fog','#b8404a',.3,.8,.65],['hill',.88,.08,'#090205',1,2,1]],motes:['#ffb08a',45]},
 agite:{seed:23,sky:['#070301','#241104','#5a2d0d'],glow:[[.28,.6,.6,'#ff9a2e',.5],[.28,.6,.1,'#ffd890',.6],[.28,.6,.028,'#fff7e6',.95]],
  layers:[['dune',.63,.08,'#6e3c12',.6,22,.15],['fog','#ffa040',.32,.66,.3],['dune',.73,.09,'#40220a',.9,9,.45],['fog','#c8702a',.25,.82,.6],['dune',.87,.08,'#120802',1,2,1]],motes:['#ffd28a',55]},
 memo:{seed:37,sky:['#01030a','#05162c','#0d2f57'],stars:140,refl:[.72,'#e8ecff'],glow:[[.5,.5,.55,'#3d8cff',.3],[.72,.18,.12,'#9cc8ff',.35],[.72,.18,.02,'#e8f2ff',.9]],
  layers:[['mount',.55,.27,'#143456',.65,20,.15],['mount',.62,.14,'#0a2039',.9,8,.35],['water',.635,'#030b17'],['fog','#7fb8ff',.25,.64,.5],['forest',.93,.05,'#01050b',1,1.5,1]],motes:['#cfe6ff',30]},
 lect:{seed:41,sky:['#060208','#180816','#34122b'],glow:[[.3,.55,.35,'#ff8ab0',.3],[.75,.5,.3,'#ffb070',.22]],bokeh:[['#ff8ab0','#ffb070','#ff6f91','#ffd3a0'],36],rain:170,
  layers:[['hill',.66,.12,'#3a1430',.6,24,.15],['fog','#e88ab0',.3,.7,.35],['forest',.8,.08,'#1a0816',.92,6,.6],['hill',.93,.05,'#060205',1,2,1]]},
 crea:{seed:53,sky:['#010107','#05081c','#120e30'],stars:200,aurora:['#3cf0b8','#a98aff'],glow:[[.5,.32,.6,'#6a4cff',.18]],
  layers:[['mount',.66,.24,'#1a1640',.75,12,.2],['fog','#9d80ff',.22,.74,.4],['mount',.78,.14,'#0a081e',.95,4,.6],['hill',.93,.05,'#020108',1,1.5,1]]},
 pause:{seed:67,sky:['#010806','#082420','#1a4d40'],rays:'#d8ffe8',glow:[[.3,.08,.7,'#bff5dc',.35]],
  layers:[['forest',.58,.06,'#2a6252',.5,18,.15],['fog','#a8e8cc',.38,.62,.3],['forest',.71,.08,'#123b31',.85,7,.45],['fog','#6fbf9f',.28,.82,.6],['forest',.92,.07,'#020a08',1,1.5,1]],motes:['#eaffc0',45]},
 soir:{seed:79,sky:['#00010a','#020820','#0a1740'],stars:220,refl:[.7,'#e8ecff'],glow:[[.7,.26,.4,'#8aa0ff',.3],[.7,.26,.09,'#c8d4ff',.4],[.7,.26,.03,'#f4f2ff',.95]],
  layers:[['mount',.6,.08,'#0c1740',.75,10,.2],['water',.615,'#000310'],['fog','#8aa0ff',.18,.63,.4],['hill',.96,.04,'#000106',1,1.5,1]]},
 orage:{seed:97,sky:['#020306','#0a0f17','#1c2531'],flash:'#cfe0ff',rain:240,glow:[[.62,.55,.5,'#5d7aa6',.16]],
  layers:[['fog','#3d4a5e',.9,.1,.08],['fog','#2b3444',.85,.22,.15],['fog','#4a576b',.5,.32,.2],['hill',.7,.1,'#1b232e',.7,16,.2],['fog','#56657a',.3,.72,.4],['forest',.89,.06,'#05080c',1,2,1]]},
 aube:{seed:103,sky:['#0b0716','#4a2a4e','#f0a27c'],glow:[[.2,.53,.6,'#ff9e6b',.5],[.2,.53,.14,'#ffd2a6',.6],[.2,.53,.03,'#fff4e6',.95]],
  layers:[['hill',.64,.1,'#6b4a6a',.5,24,.15],['fog','#ffc6a8',.4,.66,.3],['hill',.74,.1,'#3c2a45',.8,10,.4],['fog','#d89aa0',.3,.8,.6],['forest',.9,.07,'#0d0910',1,2,1]],motes:['#ffe2b8',35]},
 mer:{seed:109,sky:['#02040b','#0e1d38','#4a5c84'],refl:[.76,'#ffd6b8'],glow:[[.76,.54,.55,'#ff9f7a',.36],[.76,.54,.1,'#ffc9a8',.55],[.76,.54,.025,'#fff0e0',.9]],
  layers:[['mount',.585,.06,'#1d2a45',.8,8,.2],['water',.6,'#02060f'],['fog','#9fb0d8',.14,.6,.4],['rock',.97,.15,'#4a2228',1,1.5,1,.28]]},
 ete:{seed:113,sky:['#010309','#06142a','#163250'],stars:160,glow:[[.25,.78,.45,'#3f8f9a',.16]],flies:['#d8ff7a',42],
  layers:[['hill',.66,.09,'#122a36',.7,18,.15],['fog','#6fb3b8',.18,.7,.35],['hill',.78,.08,'#0a1a20',.9,6,.45],['forest',.93,.05,'#02070a',1,1.5,1]]},
 feu:{seed:127,sky:['#020103','#0e0708','#2a120b'],stars:120,flick:1,embers:['#ffb050',110],glow:[[.5,.96,.6,'#ff6a1f',.7],[.5,.93,.22,'#ffb35c',.6],[.5,.95,.06,'#fff0cc',.7]],
  layers:[['forest',.7,.06,'#2a140c',.8,10,.25],['fog','#ff9a5c',.22,.76,.5],['forest',.87,.07,'#0a0403',1,2,1]]},
 neige:{seed:91,sky:['#03060c','#0c1626','#22344d'],stars:60,snow:160,glow:[[.5,.35,.6,'#7f9cc4',.22]],
  layers:[['mount',.56,.26,'#7d93b0',.55,20,.15,.3],['fog','#c8d8ec',.3,.6,.3],['mount',.66,.17,'#45597a',.8,8,.35,.2],['fog','#9fb4d0',.25,.74,.5],['forest',.86,.07,'#0b1420',.95,3,.7],['hill',.96,.04,'#56657c',1,1.5,1,.25]]},
 desert:{seed:131,sky:['#010104','#060818','#1a1430'],stars:260,galaxy:1,glow:[[.72,.86,.5,'#7a4a8a',.16]],
  layers:[['dune',.74,.07,'#2a1c30',.75,12,.2],['dune',.84,.08,'#140c18',.95,4,.5],['dune',.95,.06,'#050307',1,1.5,1]]},
 jour:{seed:149,sky:['#08161d','#24495a','#86aab0'],rays:'#fff1d6',glow:[[.72,.2,.55,'#ffe0b0',.32],[.72,.2,.08,'#fff2d8',.55],[.72,.2,.022,'#fffaf0',.95]],
  layers:[['mount',.6,.13,'#56808a',.5,22,.15],['fog','#d2e6e2',.32,.63,.3],['hill',.71,.08,'#2c5656',.82,8,.4],['fog','#9cc6bc',.24,.8,.6],['forest',.9,.06,'#081614',1,2,1]],motes:['#fff3d2',30]},
 sport:{seed:157,sky:['#03050b','#141d33','#c7633f'],glow:[[.5,.68,.6,'#ff7a45',.48],[.5,.68,.11,'#ffbf88',.6],[.5,.68,.024,'#fff2e0',.95]],
  layers:[['mount',.56,.3,'#2b3247',.62,18,.15,.25],['fog','#ff9a6a',.28,.65,.3],['mount',.67,.22,'#171c2b',.86,8,.4,.18],['fog','#c35f48',.22,.8,.6],['mount',.9,.11,'#06070c',1,2,1]],motes:['#ffc89a',60]},
 medit:{seed:163,sky:['#02070a','#0a1d21','#29463f'],stars:80,refl:[.3,'#e2f0e6'],glow:[[.3,.3,.38,'#8fc6b4',.22],[.3,.3,.07,'#d4ece2',.42],[.3,.3,.018,'#f4fff8',.95]],flies:['#e6ffb0',16],
  layers:[['forest',.56,.05,'#1c3936',.55,16,.15],['fog','#a6cec2',.3,.58,.3],['forest',.6,.04,'#0d2123',.86,6,.35],['water',.62,'#02090a'],['fog','#b6dacf',.32,.65,.5],['hill',.95,.03,'#010405',1,1.5,1]]},
 /* Paysages de nuit, sombres et reposants (pour un deuxième écran le soir) */
 cimes:{seed:173,sky:['#010208','#040a1c','#0c1830'],stars:320,galaxy:.4,shoot:1,glow:[[.5,.78,.5,'#34507f',.1]],
  layers:[['mount',.5,.3,'#1a2846',.62,10,.12,.2],['fog','#5f7bb0',.12,.56,.3],['mount',.62,.26,'#0f1a30',.85,8,.3,.14],['fog','#3e5680',.1,.72,.5],['mount',.82,.2,'#060b16',.97,3,.6,.1],['hill',.97,.04,'#020409',1,1.5,1]]},
 alpin:{seed:181,sky:['#01030a','#050f22','#10203a'],stars:220,glints:70,glow:[[.45,.55,.45,'#2e4a78',.12]],
  layers:[['mount',.49,.27,'#2a3d5c',.6,14,.15,.32],['mount',.58,.17,'#132136',.88,6,.3,.18],['water',.6,'#010612'],['fog','#6d86b0',.1,.6,.45],['forest',.96,.035,'#010205',1,1.5,1,0]]},
 observ:{seed:191,sky:['#010106','#03061a','#0a0f2c'],stars:360,galaxy:.32,shoot:1,glow:[[.3,.86,.45,'#24305e',.12]],
  layers:[['hill',.74,.12,'#0d1228',.8,8,.25],['fog','#3a4a7a',.1,.8,.5],['obs',1,.34,'#03040a',1,1.5,1]]},
 vallee:{seed:197,sky:['#04060c','#0d1524','#262f40'],stars:30,glow:[[.62,.58,.6,'#6a6680',.14],[.62,.58,.14,'#958b96',.12]],
  layers:[['hill',.52,.1,'#2a3446',.55,20,.12],['fog','#7d8aa3',.26,.55,.25],['hill',.6,.1,'#1c2536',.7,12,.25],['fog','#6a7890',.28,.64,.35],['hill',.7,.1,'#131a28',.85,6,.4],['fog','#5a6880',.26,.74,.55],['hill',.8,.09,'#0a0f19',.93,3,.6],['fog','#4c5a72',.22,.86,.75],['forest',.96,.05,'#03050a',1,1.5,1]]},
 canyon:{seed:211,sky:['#010104','#070614','#15112a'],stars:220,moon:[.76,.19,.024,'#efe4cc'],glow:[[.76,.19,.26,'#7c72a6',.16],[.76,.19,.06,'#d6cde6',.2]],
  layers:[['mesa',.6,.2,'#2e1f28',.62,6,.15,.26],['fog','#7a6a90',.07,.66,.35],['mesa',.76,.24,'#1c1118',.92,2.5,.35,.24],['dune',.9,.06,'#0e080c',1,2,.8,.12],['dune',.98,.05,'#040205',1,1.5,1]]},
 sapins:{seed:223,sky:['#010304','#06100f','#14272a'],rain:200,rainA:.45,glow:[[.5,.3,.6,'#2a4646',.12]],
  layers:[['forest',.5,.06,'#1c3232',.5,14,.12,.07,1.4],['fog','#5a7c7a',.32,.52,.25],['forest',.62,.07,'#0f2021',.78,6,.3,.07,1.7],['fog','#4a6866',.3,.64,.45],['forest',.8,.08,'#061011',.94,2.5,.55,.07,1.9],['fog','#3a5654',.26,.83,.7],['forest',.97,.06,'#010303',1,1.5,1,.07,2.3]]}
};
/* Paysage selon l'heure (horloge de l'appareil, rien sur internet) : un choix par jour dans chaque groupe. */
function sceneHour(d=new Date()){
 const m=d.getHours()*60+d.getMinutes(),day=Math.floor((d-new Date(d.getFullYear(),0,1))/864e5);
 const pool=m>=360&&m<540?['aube']:m>=540&&m<1020?['jour','pause']:m>=1020&&m<1230?['focus','agite','mer','vallee']:['ete','crea','feu','desert','cimes','alpin','observ','canyon','sapins'];
 return pool[day%pool.length];
}
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const hx=a=>Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,'0');
function ridge(r,type,base,amp,step){
 const ph=[r()*6.3,r()*6.3,r()*6.3],f=[1.2+r()*.8,2.6+r()*1.4,6+r()*3],pts=[];
 const bumps=type==='rock'?Array.from({length:5},(_,i)=>({x:i<1?r()*400:820+r()*780,w:90+r()*220,h:.35+r()*.65})):null;
 const mesas=type==='mesa'?Array.from({length:4},(_,i)=>({x:i*440+80+r()*260,w:110+r()*190,e:22+r()*26,h:.5+r()*.5})):null;
 for(let x=0;x<=1600;x+=step){const u=x/1600*Math.PI*2;let s;
  if(type==='mount')s=(1-Math.abs(Math.sin(u*f[0]*.8+ph[0])))*.6+(1-Math.abs(Math.sin(u*f[1]+ph[1])))*.3+Math.sin(u*f[2]+ph[2])*.05;
  else if(type==='dune'){const a=u*f[0]+ph[0];s=.5+.38*Math.sin(a+.7*Math.sin(a))+.08*Math.sin(u*f[1]+ph[1])}
  else if(type==='rock'){s=-.5;for(const b of bumps)s=Math.max(s,b.h*Math.sqrt(Math.max(0,1-((x-b.x)/b.w)**2))+.02*Math.sin(u*f[2]*3+ph[2]))}
  else if(type==='mesa'){s=-.05+.04*Math.sin(u*f[1]+ph[1]);for(const b of mesas){const dx=Math.abs(x-b.x),cl=Math.max(0,Math.min(1,(b.w-dx)/b.e))**.6,ta=Math.max(0,Math.min(1,(b.w+b.e*4-dx)/(b.e*5)));s=Math.max(s,b.h*Math.max(cl,ta*ta*.42))}} // falaise à sommet plat, avec une pente d'éboulis au pied
  else if(type==='obs')s=.2+.75*Math.exp(-(((x-1060)/560)**2))+.04*Math.sin(u*f[1]+ph[1])
  else s=.5+.3*Math.sin(u*f[0]+ph[0])+.14*Math.sin(u*f[1]+ph[1])+.05*Math.sin(u*f[2]+ph[2]);
  pts.push([x,base-amp*s])}
 return pts;
}
const yAt=(pts,x,step)=>{const i=Math.min(pts.length-2,Math.floor(x/step)),k=(x-i*step)/step;return pts[i][1]*(1-k)+pts[i+1][1]*k};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const FB=(()=>{try{const c=mk(2,2).getContext('2d');c.filter='blur(2px)';return c.filter==='blur(2px)'}catch(e){return false}})();
function blurred(src,px){
 if(px<.6)return src;
 const o=mk(src.width,src.height),x=o.getContext('2d');
 if(FB){x.filter=`blur(${px}px)`;x.drawImage(src,0,0);x.filter='none';return o}
 const k=Math.max(2,px/1.5),s=mk(src.width/k,src.height/k);s.getContext('2d').drawImage(src,0,0,s.width,s.height);x.imageSmoothingQuality='high';x.drawImage(s,0,0,o.width,o.height);return o;
}
const TINT={};
function tint(c,disk){
 const k=c+(disk?'d':'');if(TINT[k])return TINT[k];
 const s=mk(64,64),x=s.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
 if(disk){g.addColorStop(0,c+'b0');g.addColorStop(.72,c+'90');g.addColorStop(.88,c+'40');g.addColorStop(1,c+'00')}
 else{g.addColorStop(0,c+'ff');g.addColorStop(.18,c+'b0');g.addColorStop(1,c+'00')}
 x.fillStyle=g;x.fillRect(0,0,64,64);return TINT[k]=s;
}
let GR=null;
function grainCv(){if(GR)return GR;const c=mk(180,180),x=c.getContext('2d'),d=x.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return GR=c}

function ridgeCv(r,l,W,h,u){
 const[type,base,amp,col,,bl,,hi=.07,ts=1]=l,q=bl>6?.5:1,cw=W*q,ch=h*q,c=mk(cw,ch),x=c.getContext('2d'),pts=ridge(r,type,base*1000,amp*1000,8),sx=cw/1600,sy=ch/1000;
 const g=x.createLinearGradient(0,(base-amp)*ch,0,ch);g.addColorStop(0,mix(col,'#ffffff',hi));g.addColorStop(.35,col);g.addColorStop(1,mix(col,'#000000',.55));
 x.fillStyle=g;x.beginPath();x.moveTo(0,ch);pts.forEach(p=>x.lineTo(p[0]*sx,p[1]*sy));x.lineTo(cw,ch);x.closePath();x.fill();
 if(type==='forest'){
  const h0=(base>.85?30:base>.65?18:11)*sy*1.6*ts;x.beginPath();
  for(let px=-10;px<1610;px+=7+r()*12){const y=yAt(pts,Math.max(0,Math.min(1599,px)),8)*sy+2,hh=h0*(.55+r()*.9),ww=hh*.42,X=px*sx;
   x.moveTo(X,y-hh);x.quadraticCurveTo(X-ww*.12,y-hh*.45,X-ww*.62,y);x.lineTo(X+ww*.62,y);x.quadraticCurveTo(X+ww*.12,y-hh*.45,X,y-hh);x.closePath()}
  x.fill();
 }
 if(type==='obs'){ // observatoire au sommet, quelques pins isolés, une petite lumière rouge (celle des astronomes)
  const k=sy,X=1060*sx,Y=yAt(pts,1060,8)*sy+4*k,bw=74*k,bh=38*k,R=bw*.5;
  x.fillRect(X-bw/2,Y-bh,bw,bh+6*k);x.beginPath();x.arc(X,Y-bh,R,Math.PI,0);x.fill();
  x.fillStyle='#000';x.fillRect(X-4*k,Y-bh-R*.98,8*k,R*.98);x.fillStyle='#4a1818';x.fillRect(X+bw*.18,Y-bh*.55,7*k,6*k);x.fillStyle=g;
  for(const px of[640,700,770,860,930,1250,1320,1390,1480,1560]){const h1=(42+r()*58)*k,y=yAt(pts,px,8)*sy+3*k,PX=px*sx;x.beginPath();
   for(let j=0;j<4;j++){const a=y-h1*j/4.6,w1=h1*(.3-j*.06);x.moveTo(PX,a-h1*.42);x.lineTo(PX-w1,a);x.lineTo(PX+w1,a);x.closePath()}x.fill();x.fillRect(PX-1.5*k,y-h1*.1,3*k,h1*.12)}
 }
 return blurred(c,bl*u*q);
}
function fogCv(r,col,y,W,h,u){
 const q=.5,c=mk(W*q,h*q),x=c.getContext('2d'),cw=c.width,ch=c.height;
 for(let i=0;i<34;i++){const cx=r()*cw,cy=(y+(r()-.5)*.14)*ch,rad=(.06+r()*.16)*cw,g=x.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,col+'80');g.addColorStop(1,col+'00');
  x.save();x.translate(cx,cy);x.scale(1,.32);x.translate(-cx,-cy);x.fillStyle=g;x.beginPath();x.arc(cx,cy,rad,0,7);x.fill();x.restore()}
 return blurred(c,14*u*q);
}
function waterCv(snap,wy,col,w,h,u){
 const c=mk(w,h),x=c.getContext('2d');
 x.save();x.beginPath();x.rect(0,wy,w,h-wy);x.clip();x.translate(0,2*wy);x.scale(1,-1);x.globalAlpha=.55;x.drawImage(blurred(snap,4*u),0,0);x.restore();
 const g=x.createLinearGradient(0,wy,0,h);g.addColorStop(0,col+'55');g.addColorStop(.5,col+'b8');g.addColorStop(1,col+'f5');x.fillStyle=g;x.fillRect(0,wy,w,h-wy);
 x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,wy,w,Math.max(1,1.5*u));
 return c;
}
function raysCv(r,col,w,h,u){
 const q=.5,c=mk(w*q,h*q),x=c.getContext('2d'),cw=c.width,ch=c.height;
 for(let i=0;i<7;i++){const x0=cw*(.05+r()*.5),wd=cw*(.02+r()*.05),ang=.35+r()*.15,len=ch*1.3,g=x.createLinearGradient(0,0,0,len*.9);g.addColorStop(0,col+'48');g.addColorStop(1,col+'00');
  x.fillStyle=g;x.beginPath();x.moveTo(x0,-10);x.lineTo(x0+wd,-10);x.lineTo(x0+wd*3+len*ang,len);x.lineTo(x0+len*ang,len);x.closePath();x.fill()}
 return blurred(c,26*u*q);
}
function auroraCv(r,[c1,c2],W,h,u){
 const q=.5,c=mk(W*q,h*q),x=c.getContext('2d'),cw=c.width,ch=c.height,p=[r()*6,r()*6,r()*6,r()*6];
 for(let k=0;k<2;k++)for(let px=0;px<cw;px+=2){
  const f=px/cw,y0=ch*(.14+k*.08+.07*Math.sin(f*5+p[0]+k)+.03*Math.sin(f*15+p[1])),len=ch*(.12+.16*(.5+.5*Math.sin(f*7+p[2]+k*2))),a=(.2+.8*Math.max(0,Math.sin(f*11+p[3]+k)))*(k?.5:.9);
  const g=x.createLinearGradient(0,y0+len,0,y0);g.addColorStop(0,c1+'00');g.addColorStop(.1,c1+hx(a*.9));g.addColorStop(.55,c2+hx(a*.4));g.addColorStop(1,c2+'00');
  x.fillStyle=g;x.fillRect(px,y0,2,len);
 }
 return blurred(c,5*u*q);
}
/* Voie lactée : une bande diagonale de lueur, de poussière d'étoiles et de nuages sombres */
function galaxyCv(r,w,h,u){
 const x0=-w*.05,y0=h*.92,x1=w*1.02,y1=h*.02,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,ang=Math.atan2(dy,dx);
 const c=mk(w,h),x=c.getContext('2d');
 x.save();x.translate((x0+x1)/2,(y0+y1)/2);x.rotate(ang);
 const blob=(px,py,rad,col,a,sy)=>{const g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,col+hx(a));g.addColorStop(1,col+'00');x.save();x.translate(px,py);x.scale(1,sy);x.translate(-px,-py);x.fillStyle=g;x.beginPath();x.arc(px,py,rad,0,7);x.fill();x.restore()};
 for(let i=0;i<60;i++)blob((r()-.5)*L,(r()-.5)*h*.1,(.03+r()*.1)*L,r()<.55?'#a99cff':'#ffd9b8',.08+r()*.14,.18+r()*.12);
 for(let i=0;i<8;i++)blob(-L*.15+(r()-.5)*L*.2,(r()-.5)*h*.04,(.05+r()*.08)*L,'#ffe2c4',.18+r()*.12,.3);
 for(let i=0;i<46;i++)blob((r()-.5)*L*.9,(r()-.5)*h*.035,(.01+r()*.05)*L,'#03040c',.6+r()*.35,.12+r()*.1);
 x.restore();
 const out=blurred(c,6*u),y=out.getContext('2d');y.fillStyle='#fff';
 const n=4200*Math.min(1.5,w*h/1.4e6+.3);
 for(let i=0;i<n;i++){const t=r(),g1=(r()+r()+r()-1.5)*.55,px=x0+dx*t+nx*g1*h*.14,py=y0+dy*t+ny*g1*h*.14,a=(.15+r()*.75)*(1-Math.abs(g1)*1.1);if(a<=0)continue;y.globalAlpha=a;const s=(.5+r()*.9)*Math.max(.6,u);y.fillRect(px,py,s,s)}
 y.globalAlpha=1;return out;
}
function boltPath(w,h,u){const p=[];let x=w*(.2+Math.random()*.6),y=h*.08;p.push([x,y]);while(y<h*.62){y+=h*(.02+Math.random()*.05);x+=(Math.random()-.5)*w*.05;p.push([x,y])}return p}

function build(id,w,h,full){
 const S=SCN[id]||SCN.focus,r=rng(S.seed),W=Math.round(w*1.12),u=Math.max(.2,h/900);
 const sc={w,h,W,u,S,L:[],P:[],tw:[]};
 const back=mk(w,h),b=back.getContext('2d'),g=b.createLinearGradient(0,0,0,h);
 g.addColorStop(0,S.sky[0]);g.addColorStop(.55,S.sky[1]);g.addColorStop(1,S.sky[2]);b.fillStyle=g;b.fillRect(0,0,w,h);
 if(S.galaxy){b.globalCompositeOperation='screen';b.globalAlpha=S.galaxy;b.drawImage(galaxyCv(r,w,h,u),0,0);b.globalAlpha=1;b.globalCompositeOperation='source-over'}
 if(S.stars){const n=Math.round(S.stars*Math.min(1.6,.25+w*h/1.4e6));b.fillStyle='#fff';
  for(let i=0;i<n;i++){const x=r()*w,y=(r()**1.6)*h*.62,s=(.3+r()*.8)*Math.max(.5,u);b.globalAlpha=.15+r()*.6;b.beginPath();b.arc(x,y,s,0,7);b.fill();if(r()<.12)sc.tw.push([x,y,s*9,r()*6])}
  b.globalAlpha=1}
 if(S.moon){const[mx0,my0,mr,mc]=S.moon,R=mr*h,m=mk(R*2+4,R*2+4),x=m.getContext('2d'),c0=R+2; // fin croissant de lune
  x.fillStyle=mc;x.globalAlpha=.07;x.beginPath();x.arc(c0,c0,R,0,7);x.fill();x.globalAlpha=1;
  const lit=mk(R*2+4,R*2+4),l=lit.getContext('2d');l.fillStyle=mc;l.beginPath();l.arc(c0,c0,R,0,7);l.fill();l.globalCompositeOperation='destination-out';l.beginPath();l.arc(c0-R*.42,c0-R*.12,R*.96,0,7);l.fill();
  x.drawImage(lit,0,0);b.drawImage(m,mx0*w-c0,my0*h-c0)}
 sc.back=back;
 if(S.aurora)sc.aur=auroraCv(r,S.aurora,W,h,u);
 if(S.rays)sc.rays=raysCv(r,S.rays,w,h,u);
 const snap=mk(w,h),sx=snap.getContext('2d');sx.drawImage(back,0,0);
 for(const l of S.layers){
  if(l[0]==='fog')sc.L.push({cv:fogCv(r,l[1],l[3],W,h,u),a:l[2],d:l[4],sp:.05+r()*.05,ph:r()*6,fog:1,y:l[3]});
  else if(l[0]==='water'){sc.wy=l[1]*h;sc.L.push({cv:waterCv(snap,sc.wy,l[2],w,h,u),a:1,still:1})}
  else{const cv=ridgeCv(r,l,W,h,u);sc.L.push({cv,a:l[4],d:l[6],sp:.03+r()*.03,ph:r()*6});sx.globalAlpha=l[4];sx.drawImage(cv,-(W-w)/2,0,W,h);sx.globalAlpha=1}
 }
 sc.lc=sc.L.reduce((a,L,i)=>L.fog&&L.y<.4?i:a,-1);
 const cnt=(n,few)=>full?n:Math.round(n*few);
 if(S.motes)for(let i=0;i<cnt(S.motes[1],0);i++)sc.P.push({k:'m',c:S.motes[0],x:r()*w,y:r()*h,z:.15+r()*.85,ph:r()*6,sp:.3+r()*.7});
 if(S.bokeh)for(let i=0;i<(full?S.bokeh[1]:6);i++)sc.P.push({k:'b',c:S.bokeh[0][i%S.bokeh[0].length],x:r()*w,y:(.12+r()*.75)*h,z:.15+r()*.85,ph:r()*6,sp:.2+r()*.5});
 if(S.rain)for(let i=0;i<cnt(S.rain,.18);i++)sc.P.push({k:'r',x:r()*w,y:r()*h,z:.15+r()*.85});
 if(S.snow)for(let i=0;i<cnt(S.snow,.3);i++)sc.P.push({k:'s',x:r()*w,y:r()*h,z:r()**1.5,ph:r()*6,sp:.5+r()});
 if(S.flies)for(let i=0;i<cnt(S.flies[1],.3);i++)sc.P.push({k:'f',c:S.flies[0],x:r()*w,y:(.5+r()*.45)*h,z:.2+r()*.8,ph:r()*6,sp:.6+r()*.8});
 if(S.glints&&sc.wy)for(let i=0;i<cnt(S.glints,.3);i++)sc.P.push({k:'g',x:r()*w,y:sc.wy+(r()**1.7)*(h-sc.wy)*.85,z:r(),ph:r()*6,sp:.35+r()*.8});
 if(S.embers)for(let i=0;i<cnt(S.embers[1],.25);i++)sc.P.push({k:'e',c:S.embers[0],x:r(),y:r(),z:.2+r()*.8,ph:r()*6,sp:.5+r()});
 const v=mk(w,h),vx=v.getContext('2d'),vg=vx.createRadialGradient(w/2,h*.45,Math.min(w,h)*.2,w/2,h*.5,Math.max(w,h)*.78);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');vx.fillStyle=vg;vx.fillRect(0,0,w,h);sc.vig=v;
 return sc;
}
function paint(ctx,s,t,mx,my){
 const{w,h,W,u,S}=s,N=s.L.length;
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 ctx.drawImage(s.back,0,0);
 for(const[x,y,rad,ph]of s.tw){ctx.globalAlpha=.15+.35*(.5+.5*Math.sin(t*1.6+ph));ctx.drawImage(tint('#ffffff'),x-rad/2,y-rad/2,rad,rad)}
 if(s.aur){ctx.globalAlpha=.65+.35*Math.sin(t*.3);ctx.globalCompositeOperation='screen';ctx.drawImage(s.aur,-(W-w)/2+Math.sin(t*.06)*w*.03+mx*w*.006,0,W,h);ctx.globalCompositeOperation='source-over'}
 const fl=S.flick?.78+.22*(.5+.5*Math.sin(t*7.3)*Math.sin(t*3.1+1)):1;
 for(const[gx,gy,gr,gc,ga]of S.glow||[]){const X=gx*w+mx*w*.004,Y=gy*h,R=gr*Math.max(w,h),gg=ctx.createRadialGradient(X,Y,0,X,Y,R);gg.addColorStop(0,gc);gg.addColorStop(.3,gc+'55');gg.addColorStop(1,gc+'00');ctx.globalAlpha=ga*fl*(.88+.12*Math.sin(t*.35));ctx.fillStyle=gg;ctx.fillRect(X-R,Y-R,2*R,2*R)}
 // éclairs : lumière dans le ciel, puis sur les plans du milieu ; le premier plan reste noir
 let fa=0;
 if(S.flash&&t>0){
  if(s.nf==null)s.nf=t+rnd(4,10);
  if(t>s.nf){s.fl=t;s.fk=.45+Math.random()*.5;s.nf=t+rnd(12,35);s.bolt=Math.random()<.35?boltPath(w,h,u):null}
  const dt=t-(s.fl??-99);if(dt>=0&&dt<1.4)fa=s.fk*(Math.exp(-dt/.07)+(dt>.16?.75*Math.exp(-(dt-.16)/.14):0));
 }
 const flash=(a)=>{if(a<.01)return;ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(1,a);const X=s.bolt?s.bolt[0][0]:w*.6,gg=ctx.createRadialGradient(X,h*.15,0,X,h*.15,Math.max(w,h)*.9);gg.addColorStop(0,S.flash);gg.addColorStop(1,S.flash+'00');ctx.fillStyle=gg;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'};
 flash(fa*.9);
 // étoiles filantes : rares, lentes et pâles, derrière les reliefs
 if(S.shoot&&t>0){
  if(s.ns==null)s.ns=t+rnd(4,10);
  if(t>s.ns){s.sh={t0:t,x:w*(.12+Math.random()*.7),y:h*(.05+Math.random()*.22),d:Math.random()<.5?1:-1,a:.35+Math.random()*.3};s.ns=t+rnd(10,28)}
  if(s.sh){const k=(t-s.sh.t0)/1.1;if(k>1)s.sh=null;else{const L=w*.16,hx0=s.sh.x+s.sh.d*Math.cos(.5)*L*k,hy0=s.sh.y+Math.sin(.5)*L*k,tl=w*.07*Math.min(1,k*3),tx=hx0-s.sh.d*Math.cos(.5)*tl,ty=hy0-Math.sin(.5)*tl,gg=ctx.createLinearGradient(tx,ty,hx0,hy0);
   gg.addColorStop(0,'rgba(220,230,255,0)');gg.addColorStop(1,'rgba(235,240,255,1)');ctx.globalAlpha=s.sh.a*Math.sin(Math.PI*k);ctx.strokeStyle=gg;ctx.lineWidth=Math.max(1,1.3*u);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(hx0,hy0);ctx.stroke()}}
 }
 s.L.forEach((L,i)=>{
  if(s.rays&&i===N-1){ctx.globalAlpha=.5+.5*Math.sin(t*.22);ctx.globalCompositeOperation='screen';ctx.drawImage(s.rays,0,0,w,h);ctx.globalCompositeOperation='source-over'}
  if(i===N-1&&fa>.01){flash(fa*.35);if(s.bolt&&fa>.15){ctx.save();ctx.globalAlpha=Math.min(1,fa*1.3);ctx.strokeStyle='#eef4ff';ctx.lineWidth=Math.max(1,1.6*u);ctx.shadowColor=S.flash;ctx.shadowBlur=22*u;ctx.beginPath();s.bolt.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore()}}
  ctx.globalAlpha=L.a;
  if(L.still){ctx.drawImage(L.cv,0,0);if(S.refl){const[rx,rc]=S.refl,mxp=rx*w,wy=s.wy;ctx.fillStyle=rc;for(let j=0;j<46;j++){const f=j/46,y=wy+f**1.4*(h-wy),wd=(1-f*.7)*w*.09*(.4+.6*(.5+.5*Math.sin(t*1.1+j*1.7)));ctx.globalAlpha=.4*(1-f)*(.35+.65*(.5+.5*Math.sin(t*1.9+j*2.3)));ctx.fillRect(mxp-wd/2+Math.sin(t*.6+j)*6*u,y,wd,Math.max(1,1.6*u+f*2*u))}}return}
  const ox=-(W-w)/2+(Math.sin(t*L.sp+L.ph)*.02*w+mx*.025*w)*L.d,oy=(my+1)*.01*h*L.d;
  ctx.drawImage(L.cv,ox,oy,W,h);
  if(i===s.lc)flash(fa*.6);
 });
 for(const p of s.P){
  if(p.k==='m'){const Y=(((p.y-t*9*u*p.sp*(.5+p.z))%h)+h)%h,X=p.x+Math.sin(t*.3*p.sp+p.ph)*30*u*p.z+mx*w*.03*p.z,sz=(3+p.z*11)*u;ctx.globalAlpha=(.2+.6*p.z)*(.5+.5*Math.sin(t*1.3*p.sp+p.ph*3));ctx.drawImage(tint(p.c),X-sz/2,Y-sz/2,sz,sz)}
  else if(p.k==='b'){const X=((p.x+t*7*u*p.sp+mx*w*.04*p.z)%(w+240)+w+240)%(w+240)-120,sz=(30+p.z*100)*u;ctx.globalAlpha=(.1+.22*(1-p.z))*(.7+.3*Math.sin(t*.5+p.ph));ctx.drawImage(tint(p.c,1),X-sz/2,p.y-sz/2,sz,sz)}
  else if(p.k==='r'){const sp=(500+p.z*900)*u,len=(14+p.z*44)*u,Y=((p.y+t*sp)%(h+len))-len,X=((p.x-Y*.18)%w+w)%w;ctx.globalAlpha=(.06+.22*p.z)*(1+fa*2)*(S.rainA||1);ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.5,(.4+p.z*1.1)*u);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-len*.18,Y+len);ctx.stroke()}
  else if(p.k==='s'){const sp=(16+p.z*60)*u,Y=((p.y+t*sp)%(h+20))-10,X=((p.x+Math.sin(t*.6*p.sp+p.ph)*28*u*(.3+p.z)+t*8*u*(.3+p.z)+mx*w*.03*p.z)%w+w)%w,sz=(2.5+p.z*8)*u;ctx.globalAlpha=.25+.6*p.z;ctx.drawImage(tint('#ffffff'),X-sz/2,Y-sz/2,sz,sz)}
  else if(p.k==='f'){const X=p.x+Math.sin(t*.23*p.sp+p.ph)*70*u+Math.sin(t*.07+p.ph*3)*40*u+mx*w*.03*p.z,Y=p.y+Math.sin(t*.19*p.sp+p.ph*2)*35*u,bl=t?Math.max(0,Math.sin(t*.9*p.sp+p.ph*5))**5:p.z,sz=(8+p.z*20)*u;ctx.globalAlpha=bl*(.45+.55*p.z);ctx.drawImage(tint(p.c),X-sz/2,Y-sz/2,sz,sz)}
  else if(p.k==='g'){const f=(p.y-s.wy)/(h-s.wy),bl=Math.max(0,Math.sin(t*p.sp+p.ph))**6,wd=(3+p.z*16)*u*(1-f*.5);ctx.globalAlpha=bl*(.2+.4*(1-f));ctx.fillStyle='#cfdcff';ctx.fillRect(p.x-wd/2+Math.sin(t*.5+p.ph)*4*u,p.y,wd,Math.max(1,u))} // reflets d'étoiles et petits clapotis
  else if(p.k==='e'){const H=h*.8,pr=((t*p.sp*(26+p.z*60)*u/H+p.y)%1),Y=h*.93-pr*H,X=w*(.5+(p.x-.5)*(.22+pr*.7))+Math.sin(t*1.7*p.sp+p.ph)*20*u*pr+mx*w*.02*p.z,sz=(2.5+p.z*6)*u*(1-pr*.5);ctx.globalAlpha=(1-pr)**1.2*(.55+.45*Math.sin(t*9*p.sp+p.ph))*(.4+.6*p.z);ctx.drawImage(tint(p.c),X-sz,Y-sz,sz*2,sz*2)}
 }
 ctx.globalAlpha=1;ctx.drawImage(s.vig,0,0);
 if(!s.gp)s.gp=ctx.createPattern(grainCv(),'repeat');
 ctx.globalAlpha=.07;ctx.globalCompositeOperation='overlay';ctx.fillStyle=s.gp;ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
/* vignettes et bannières : une image fixe du paysage */
const TH={};
function thumb(id,w,h){const k=id+w+'x'+h;if(TH[k])return TH[k];const s=build(id,w,h,false),c=mk(w,h);paint(c.getContext('2d'),s,0,0,0);return TH[k]=c.toDataURL('image/jpeg',.86)}
/* fond animé */
const sky=document.getElementById('sky'),skx=sky.getContext('2d'),SCC={};
let scn=null,scnId=null,fade=null,SW=0,SH=0,mxS=0,myS=0,mxT=0,myT=0,lastF=0,skyVis=true;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function getScene(id){const k=id+SW+'x'+SH;if(!SCC[k]){for(const o in SCC)delete SCC[o];SCC[k]=build(id,SW,SH,true)}return SCC[k]}
function drawSky(now){
 if(!scn)return;const st0=reduce.matches;
 mxS+=(mxT-mxS)*.04;myS+=(myT-myS)*.04;
 paint(skx,scn,st0?0:now/1000,st0?0:mxS,st0?0:myS);
 if(fade){const k=st0?1:(now-fade.t0)/1300;if(k>=1)fade=null;else{skx.globalAlpha=1-k;skx.drawImage(fade.cv,0,0);skx.globalAlpha=1}}
}
function setBg(id){
 if(id===scnId)return;
 if(scn&&SW){const f=mk(SW,SH);f.getContext('2d').drawImage(sky,0,0);fade={cv:f,t0:performance.now()}}
 scnId=id;if(SW)scn=getScene(id);drawSky(performance.now());
}
function skySize(){
 const r=sky.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);
 if(!w||!h||(w===SW&&h===SH))return;
 SW=w;SH=h;sky.width=w;sky.height=h;for(const k in SCC)delete SCC[k];fade=null;
 if(scnId)scn=getScene(scnId);drawSky(performance.now());
}
let skyT;const skyRO=new ResizeObserver(()=>{clearTimeout(skyT);skyT=setTimeout(skySize,120)});skyRO.observe(sky);
const skyIO=new IntersectionObserver(e=>{skyVis=e[0].isIntersecting});skyIO.observe(sky);
document.getElementById('stage').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect();mxT=((e.clientX-r.left)/r.width-.5)*2;myT=((e.clientY-r.top)/r.height-.5)*2});
/* un éclair entendu dans le son allume aussi le ciel */
addEventListener('onde-eclair',e=>{if(scn&&scn.S.flash&&!reduce.matches){const t=performance.now()/1000;scn.fl=t;scn.fk=.4+.6*e.detail;scn.nf=t+60;scn.bolt=e.detail>.9?boltPath(scn.w,scn.h,scn.u):null}});
function skyLoop(now){if(skyVis&&!document.hidden&&(!reduce.matches||fade)&&now-lastF>33){lastF=now;drawSky(now)}requestAnimationFrame(skyLoop)}
requestAnimationFrame(skyLoop);
