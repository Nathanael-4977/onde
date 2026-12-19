/* Onde : fonctionne hors ligne. Réseau d'abord (pour avoir la dernière version), sinon la copie gardée. */
const V='onde-12';
const CORE=['./','index.html','css/onde.css','js/donnees.js','js/seances.js','js/sons.js','js/paysages.js','js/app.js','js/pensees.js','js/flottant.js','js/voix.js','js/sauvegarde.js','manifest.webmanifest','icones/icone-180.png','icones/icone-192.png','icones/icone-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keep=(r,res)=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res};
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 // cache:'no-cache' : on redemande toujours au serveur s'il y a plus récent (sinon le navigateur peut garder 10 min un ancien fichier et mélanger deux versions)
 if(u.origin===location.origin)e.respondWith(fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):new Request(r,{cache:'no-cache'})).then(res=>keep(r,res)).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
 else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>keep(r,res))));
});
