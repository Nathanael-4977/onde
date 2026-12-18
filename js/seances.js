/* Onde : textes des séances guidées (micro-sieste, repos profond NSDR, méditation), écrits pour quelqu'un qui débute.

   Une séance :
   - min : durée en minutes ;
   - parts : les étapes, jouées à la suite depuis le début ; n = nom affiché dans le cadran ;
   - hold : le temps de repos, avec un rappel doux toutes les `every` secondes (jamais de long silence sans repère) ;
   - end : le retour, calé pour se terminer juste à la fin.
   Dans une étape :
   - 'texte' : la voix le dit, et il s'affiche sous le cadran ;
   - un nombre : un silence, en secondes ;
   - ['br',inspire,expire,cycles] : respirations guidées (la voix dit « inspire », « expire », le cadran respire) ;
   - ['b',n,force] : n bols tibétains ;
   - ['^',secondes] : le son de fond remonte doucement (réveil progressif).
   Le minutage vient de la longueur des phrases (seanceCues) : une phrase ne coupe jamais la précédente.
   Les phrases sont courtes, pour sonner juste à l'oral ; les « … » font de vraies pauses.
   Les textes évitent les accords au masculin ou au féminin (« quand tu le sens », jamais « quand tu es prêt »). */

/* Rappels pendant le repos profond (NSDR et micro-sieste) */
const HOLD_NSDR=[
 "Tout va bien. Ton seul travail, c'est de te reposer.",
 "Sens le poids de ton corps. Lourd, posé, en sécurité.",
 "Si une pensée arrive, laisse-la passer. Puis reviens à la sensation du corps lourd.",
 "À chaque expiration, laisse-toi glisser un peu plus profond dans le repos.",
 "Si tu t'assoupis, ce n'est pas grave. Les bols et ma voix te ramèneront tout doucement.",
 "Ton visage est doux. Ta mâchoire, relâchée. Tes épaules, basses.",
 "Remarque l'air qui entre… et l'air qui sort. Sans rien changer.",
 "Tes mains sont lourdes et chaudes. Tes jambes aussi.",
 "Rien à faire. Rien à prévoir. Juste ce moment de repos.",
 "Si ton esprit s'agite, c'est normal. Reviens simplement au poids de ton corps."
];
/* Rappels pendant la méditation assise */
const HOLD_SOUFFLE=[
 "Tu es toujours là, avec ton souffle. L'air entre… l'air sort.",
 "Si ton esprit est parti ailleurs, ce n'est pas un échec. Remarque-le, et reviens doucement.",
 "Sens le ventre qui se gonfle… puis qui redescend.",
 "Une respiration à la fois. Juste celle-ci.",
 "Remarque l'air un peu frais, à l'entrée du nez.",
 "Si une pensée t'emporte, dis-toi simplement : pensée. Et reviens au souffle.",
 "Pas besoin de faire le vide. Il suffit de revenir, encore et encore."
];

const SEANCES={
 /* ---------- Micro-sieste, 10 min ---------- */
 ns10:{min:10,
  parts:[
   {n:'Installation',s:[
    "Bonjour. Voici dix minutes de repos profond.",
    "Tu n'as rien à faire, et rien à réussir. Juste te reposer.",2,
    "Allonge-toi sur le dos si tu peux. Sinon, cale-toi bien dans un fauteuil, la tête soutenue.",3,
    "Les bras le long du corps. Les jambes un peu écartées, les pieds qui tombent sur les côtés.",3,
    "Ferme les yeux. Bouge un peu, pour trouver la position la plus confortable.",5,
    "Sens tout ce qui te porte : le lit, le sol, ou le fauteuil. Tu peux leur confier tout ton poids.",4]},
   {n:'Respirer',s:[
    "On commence par trois respirations lentes. L'expiration est plus longue : c'est elle qui calme le corps.",2,
    ['br',4,6,3],
    "Très bien. Maintenant, laisse ta respiration faire ce qu'elle veut. Tu n'as plus besoin de la guider.",5]},
   {n:'Relâcher le corps',s:[
    "On va relâcher le corps, une zone après l'autre. Écoute simplement, et laisse faire.",3,
    "Ton front. Imagine qu'il devient lisse, qu'il s'élargit.",5,
    "Tes yeux. Ils sont lourds, au repos sous les paupières.",4,
    "Ta mâchoire. Laisse les dents se séparer un peu. La langue repose dans la bouche.",6,
    "Tes épaules. Laisse-les descendre, loin des oreilles.",5,
    "Tes bras deviennent lourds… tes mains aussi, jusqu'au bout des doigts.",6,
    "Ton ventre. Laisse-le libre, souple. Il se gonfle et se dégonfle tout seul.",6,
    "Tes jambes. Les cuisses… les genoux… les mollets… jusqu'aux pieds. Lourdes, et posées.",6,
    "Tout ton corps est lourd, et chaud. Il n'y a nulle part où aller.",5,
    "Si une pensée arrive, ne la chasse pas. Laisse-la passer comme un nuage, puis reviens à la sensation du corps lourd.",6]}
  ],
  hold:{n:'Repos',every:42,lines:HOLD_NSDR},
  end:{n:'Retour',s:[['^',80],
   "Dans un instant, on va revenir. Rien ne presse.",5,
   "Respire un peu plus profondément. Sens l'air qui remplit tes poumons.",5,
   "Remarque les sons autour de toi. Le contact de ton corps avec ce qui te porte.",5,
   "Bouge doucement les doigts… puis les orteils.",5,
   "Étire-toi si tu en as envie, comme au réveil.",6,
   "Quand tu le sens, ouvre les yeux. Prends un instant avant de te lever.",3,['b',3]]}
 },

 /* ---------- Repos profond (NSDR), 15 min ---------- */
 ns15:{min:15,
  parts:[
   {n:'Installation',s:[
    "Bonjour. Pendant quinze minutes, tu vas t'offrir un repos profond, sans dormir forcément.",
    "C'est très simple : tu écoutes ma voix, et tu laisses faire.",2,
    "Allonge-toi sur le dos si tu peux, ou cale-toi bien, la tête soutenue.",3,
    "Laisse les bras se poser le long du corps, paumes vers le haut si c'est confortable.",3,
    "Ferme les yeux. Si quelque chose te gêne, un vêtement serré, une lumière, prends le temps de l'arranger.",6,
    "Laisse ton corps devenir lourd. Ce qui te porte te tient entièrement.",4]},
   {n:'Respirer',s:[
    "On commence par quatre respirations lentes. Inspire par le nez, en laissant le ventre se gonfler. Puis souffle doucement, plus longtemps.",2,
    ['br',4,6,4],
    "Voilà. Maintenant, laisse la respiration trouver son propre rythme. Tu n'as plus rien à diriger.",5,
    "Pendant cette séance, ton esprit va sûrement s'agiter. Ce n'est pas un problème. Quand tu le remarques, reviens simplement à ma voix.",6]},
   {n:'Parcourir le corps',s:[
    "On va parcourir le corps. Porte ton attention là où je te guide, sans rien forcer.",3,
    "Le sommet de la tête… le front, qui se lisse… l'espace entre les sourcils.",5,
    "Les yeux, lourds… les joues… la mâchoire, qui se desserre.",5,
    "La gorge… la nuque… les épaules, qui s'éloignent des oreilles.",5,
    "Le bras droit, du haut de l'épaule jusqu'à la main. Il est lourd. Chaque doigt se relâche.",5,
    "Le bras gauche, du haut de l'épaule jusqu'à la main. Lourd, lui aussi. Chaque doigt se relâche.",5,
    "La poitrine, qui se soulève doucement… le ventre, souple… tout le dos, qui s'enfonce.",5,
    "Le bassin, lourd… la jambe droite, de la hanche jusqu'aux orteils.",5,
    "La jambe gauche, de la hanche jusqu'aux orteils.",5,
    "Et maintenant, le corps tout entier, d'un seul coup. Lourd. Chaud. Immobile.",5,
    "Sens comme c'est agréable, de n'avoir rien à tenir.",6]},
   {n:'Un lieu calme',s:[
    "Imagine maintenant un endroit où tu te sens bien, en sécurité. Une plage, une forêt, une pièce que tu aimes. Le premier qui vient est le bon.",6,
    "Regarde autour de toi. Les couleurs, la lumière.",5,
    "Écoute les sons de cet endroit. Sens la température de l'air sur ta peau.",6,
    "Tu n'as rien à y faire. Tu es là, simplement, et tout va bien.",5,
    "Si les images s'effacent, ce n'est pas grave. Garde juste cette impression de calme.",6]}
  ],
  hold:{n:'Repos',every:45,lines:HOLD_NSDR},
  end:{n:'Retour',s:[['^',90],
   "Doucement, on va revenir. Prends ton temps.",5,
   "Ta respiration s'approfondit un peu. Tu entends à nouveau les sons autour de toi.",5,
   "Bouge lentement les mains, les pieds. Tourne doucement la tête, d'un côté, puis de l'autre.",6,
   "Étire-toi longuement, si tu en as envie.",6,
   "Quand tu le sens, ouvre les yeux. Garde avec toi ce calme pour la suite.",3,['b',3]]}
 },

 /* ---------- Grande récupération (NSDR complet), 20 min ---------- */
 ns20:{min:20,
  parts:[
   {n:'Installation',s:[
    "Bonjour. Voici vingt minutes de repos profond, pour recharger ton attention et ton énergie.",
    "Il n'y a rien à réussir. Même si tu penses beaucoup, le corps se repose quand même.",2,
    "Allonge-toi sur le dos si tu peux. Les bras le long du corps, les jambes un peu écartées.",3,
    "Mets un coussin sous les genoux si ton dos tire. Couvre-toi : le corps se refroidit au repos.",5,
    "Ferme les yeux. Laisse le poids de ton corps s'abandonner. Rien à retenir, rien à prouver.",5]},
   {n:'Respirer',s:[
    "Commençons par respirer lentement. Inspire par le nez, en gonflant doucement le ventre. Puis souffle par la bouche, comme sur une bougie, sans l'éteindre.",2,
    ['br',4,7,4],
    "Maintenant, laisse la respiration se faire seule. Remarque juste l'air frais qui entre, et l'air tiède qui sort.",6,
    "Les pensées vont et viennent. Tu n'as pas à les chasser. Quand tu en remarques une, reviens simplement à ma voix.",6]},
   {n:'Les mains et les bras',s:[
    "On va faire voyager l'attention dans le corps, d'un point à l'autre. Tu ne fais rien d'autre que remarquer.",3,
    "La main droite. Le pouce… l'index… le majeur… l'annulaire… le petit doigt.",4,
    "La paume… le poignet… l'avant-bras… le coude… jusqu'à l'épaule droite.",4,
    "La main gauche. Le pouce… l'index… le majeur… l'annulaire… le petit doigt.",4,
    "La paume… le poignet… l'avant-bras… le coude… jusqu'à l'épaule gauche.",5,
    "Les deux bras ensemble. Lourds, chauds, posés.",5]},
   {n:'Les jambes',s:[
    "Le pied droit. Le gros orteil… les autres orteils… la plante du pied… le talon.",4,
    "La cheville… le mollet… le genou… la cuisse… jusqu'à la hanche droite.",4,
    "Le pied gauche. Le gros orteil… les autres orteils… la plante du pied… le talon.",4,
    "La cheville… le mollet… le genou… la cuisse… jusqu'à la hanche gauche.",5,
    "Les deux jambes ensemble. Lourdes, chaudes, posées.",5]},
   {n:'Le tronc et le visage',s:[
    "Le ventre, souple… la poitrine, qui monte et descend… le bas du dos… le haut du dos.",5,
    "La nuque… l'arrière de la tête… le sommet du crâne.",4,
    "Le front, qui se lisse… les sourcils… les paupières, lourdes… les joues.",4,
    "Les lèvres… la mâchoire, qui se desserre… la langue, posée dans la bouche.",5,
    "Et maintenant, le corps entier, ensemble. Lourd. Chaud. Immobile. Profondément au repos.",6]},
   {n:'Le souffle dans le corps',s:[
    "Sens la respiration dans tout le corps, comme une vague lente qui monte… et redescend.",6,
    "À chaque expiration, tu t'enfonces un peu plus dans le repos. Une part de toi reste là, tranquille, qui écoute.",6]}
  ],
  hold:{n:'Repos',every:48,lines:HOLD_NSDR,bowl:6},
  end:{n:'Retour',s:[['^',100],
   "Doucement, on va revenir. Rien ne presse.",5,
   "Respire un peu plus profondément. Laisse l'énergie revenir à chaque inspiration.",5,
   "Bouge les doigts, les orteils. Fais rouler doucement la tête.",6,
   "Étire-toi de tout ton long, les bras au-dessus de la tête si tu veux.",6,
   "Quand tu le sens, ouvre les yeux. Tu peux reprendre ta journée, l'esprit clair.",3,['b',3]]}
 },

 /* ---------- Ancrage sur le souffle, 5 min ---------- */
 md5:{min:5,
  parts:[
   {n:'Installation',s:[
    "Bonjour. Pendant cinq minutes, on va apprendre à poser l'attention sur la respiration.",
    "Tu n'as rien à réussir. Il n'y a pas de bonne ou de mauvaise méditation.",2,
    "Assieds-toi sur une chaise, les deux pieds bien à plat sur le sol. Le dos droit, mais sans raideur.",3,
    "Pose les mains sur les cuisses. Ferme les yeux, ou baisse le regard vers le sol, devant toi.",4]},
   {n:'Respirer',s:[
    "Pour commencer, trois respirations un peu plus grandes que d'habitude.",1,
    ['br',4,6,3],
    "Très bien. Maintenant, laisse la respiration redevenir naturelle. Tu ne la contrôles plus.",4]},
   {n:'Le souffle',s:[
    "Cherche l'endroit où tu sens le mieux ton souffle.",3,
    "Peut-être au bout du nez : l'air est un peu frais quand il entre, un peu tiède quand il sort.",3,
    "Ou peut-être dans le ventre, qui se gonfle doucement, puis redescend.",3,
    "Choisis un seul de ces endroits. Et reste avec lui.",6,
    "L'air entre… l'air sort…",8,
    "Pour t'aider, tu peux te dire dans ta tête : inspire… expire…",8]},
   {n:'Les pensées',s:[
    "Très vite, une pensée va arriver. Un souvenir, une chose à faire, un bruit.",2,
    "C'est normal. Ce n'est pas un échec : ça arrive à tout le monde, même après des années de pratique.",2,
    "Quand tu t'en rends compte, dis-toi simplement : pensée. Puis reviens doucement au souffle.",3,
    "Ce moment où tu reviens, c'est exactement l'exercice. Chaque retour compte.",6]}
  ],
  hold:{n:'Avec le souffle',every:30,lines:HOLD_SOUFFLE},
  end:{n:'Retour',s:[
   "Le temps touche à sa fin.",3,
   "Élargis ton attention à tout ton corps, assis là, qui respire.",4,
   "Sens tes pieds sur le sol, tes mains sur tes cuisses.",4,
   "Quand tu le sens, ouvre doucement les yeux. Bravo : tu viens de méditer.",3,['b',3]]}
 },

 /* ---------- Scan corporel, 10 min ---------- */
 md10:{min:10,
  parts:[
   {n:'Installation',s:[
    "Bonjour. Voici un scan corporel : on va promener l'attention dans le corps, une zone après l'autre.",
    "Le but n'est pas de te détendre à tout prix. C'est de remarquer ce qui est là, avec curiosité.",2,
    "Assieds-toi confortablement, ou allonge-toi. Ferme les yeux.",4]},
   {n:'Respirer',s:[
    "Trois respirations lentes pour arriver ici.",1,
    ['br',4,6,3],
    "Laisse maintenant le souffle aller à son rythme.",4]},
   {n:'Les appuis',s:[
    "Sens les endroits où ton corps touche quelque chose. Le sol sous les pieds… le siège ou le lit sous toi… le dos contre le dossier.",6,
    "Remarque la pression, le poids, la température. Tu n'as rien à changer.",6]},
   {n:'Le visage',s:[
    "Porte ton attention sur ton front. Est-il plissé, tendu ? À l'expiration, laisse-le s'adoucir.",6,
    "Les yeux, derrière les paupières. Laisse-les se reposer, sans rien regarder.",5,
    "La mâchoire. On y garde souvent beaucoup de tension. Laisse les dents se séparer un peu.",6,
    "Si ton esprit part ailleurs, ce n'est pas grave. Remarque où il est allé, et reviens à la zone du corps où on en était.",6]},
   {n:'Les épaules et les mains',s:[
    "Les épaules. Elles portent souvent le stress de la journée. Laisse-les descendre d'un ou deux centimètres.",6,
    "Les bras, du haut jusqu'aux coudes… puis jusqu'aux poignets.",5,
    "Les mains. La paume, le dos de la main, chaque doigt. Sens-tu de la chaleur, des picotements, une pulsation ? Ou rien de particulier ? Tout est bien.",7]},
   {n:'Le ventre et le dos',s:[
    "La poitrine, qui bouge avec la respiration.",5,
    "Le ventre. Laisse-le libre, sans le rentrer. Il se gonfle et se dégonfle tout seul.",6,
    "Le dos, du haut jusqu'en bas. S'il y a une tension, respire vers elle, comme si le souffle venait l'adoucir.",7]},
   {n:'Les jambes',s:[
    "Le bassin, et son poids sur le siège ou le sol.",5,
    "Les cuisses… les genoux… les mollets.",5,
    "Les pieds. Le talon, la plante, chaque orteil. Laisse les jambes devenir lourdes et tranquilles.",7]},
   {n:'Le corps entier',s:[
    "Maintenant, sens le corps entier, d'un seul tenant, qui respire. Comme un seul grand espace de sensations.",8]}
  ],
  hold:{n:'Présence au corps',every:34,lines:[
   "Le corps entier, qui respire. Rien à changer.",
   "Si une zone attire ton attention, une tension, une démangeaison, observe-la un instant, puis reviens au corps entier.",
   "Si tu remarques une pensée, ce n'est pas un échec. Reviens simplement aux sensations.",
   "Tes épaules sont-elles remontées ? Laisse-les redescendre, doucement.",
   "Sens ta mâchoire, ton front. Laisse-les s'adoucir à l'expiration.",
   "Les mains, les pieds, le ventre. Tout le corps est là, présent."]},
  end:{n:'Retour',s:[
   "Commence à revenir doucement. Approfondis la respiration.",4,
   "Bouge un peu les doigts, les épaules. Remarque les sons autour de toi.",5,
   "Quand tu le sens, ouvre les yeux. Merci d'avoir pris ce temps pour toi.",3,['b',3]]}
 },

 /* ---------- Relâchement profond (contracter puis relâcher), 15 min ---------- */
 md15:{min:15,
  parts:[
   {n:'Installation',s:[
    "Bonjour. Pendant quinze minutes, on va relâcher les tensions du corps, une zone après l'autre.",
    "La méthode est simple. Tu serres un groupe de muscles environ cinq secondes, sans te faire mal. Puis tu relâches tout, d'un coup.",2,
    "Après le relâchement, prends le temps de sentir la différence. C'est ce contraste qui apprend au corps à se détendre.",3,
    "Si une zone est douloureuse ou blessée, saute-la simplement, et contente-toi de respirer.",3,
    "Installe-toi confortablement, en position assise ou allongée, et ferme les yeux.",4]},
   {n:'Respirer',s:[
    "Trois respirations pour commencer : inspire sur quatre temps, expire sur six.",1,
    ['br',4,6,3],
    "Laisse maintenant la respiration redevenir naturelle.",4]},
   {n:'Les mains et les bras',s:[
    "Les mains. Serre les poings, fort… encore… tiens…",5,
    "Et relâche. Ouvre les mains. Sens la chaleur qui arrive dans les doigts.",8,
    "Les bras. Plie les coudes et contracte les biceps, comme pour montrer tes muscles… tiens…",5,
    "Et relâche. Laisse les bras retomber, lourds.",8]},
   {n:'Les épaules',s:[
    "Les épaules. Monte-les vers les oreilles… plus haut… tiens…",5,
    "Et laisse-les tomber, d'un coup. Respire.",8,
    "Encore une fois. Monte les épaules… tiens…",5,
    "Et relâche. Sens le poids qui descend dans les bras.",8]},
   {n:'Le visage',s:[
    "Le front. Lève les sourcils très haut, comme pour exprimer la surprise… tiens…",5,
    "Et relâche. Le front devient lisse.",7,
    "Les yeux et le nez. Plisse les yeux, fronce le nez… tiens…",5,
    "Et relâche.",6,
    "La mâchoire. Serre les dents, sans forcer… tiens…",5,
    "Et relâche. Laisse la bouche s'entrouvrir. La langue se pose.",8]},
   {n:'Le ventre et le dos',s:[
    "Le ventre. Rentre-le et contracte-le, comme pour te protéger… tiens…",5,
    "Et relâche. Laisse-le redevenir souple, et respirer librement.",8,
    "Le dos. Rapproche les omoplates, comme pour les faire se toucher… tiens…",5,
    "Et relâche. Le dos s'élargit.",7]},
   {n:'Les jambes',s:[
    "Les fesses et les cuisses. Contracte-les… tiens…",5,
    "Et relâche.",7,
    "Les mollets. Tire les pointes de pied vers toi… tiens…",5,
    "Et relâche.",7,
    "Les pieds. Recroqueville les orteils… tiens…",5,
    "Et relâche. Tes jambes sont lourdes et tranquilles.",8]},
   {n:'Le corps relâché',s:[
    "Maintenant, tout le corps est relâché. Parcours-le avec l'attention, de la tête aux pieds.",6,
    "S'il reste une tension quelque part, respire vers elle. Et à l'expiration, laisse-la fondre.",7,
    "Reviens à la respiration lente. Inspire sur quatre temps… expire sur six. Laisse l'expiration emporter ce qui reste.",8]}
  ],
  hold:{n:'Repos',every:38,lines:[
   "Profite de ce relâchement. Le corps est lourd et calme.",
   "Si une pensée arrive, c'est normal. Laisse-la passer, et reviens à la sensation du corps relâché.",
   "Sens tes mains, ouvertes et chaudes. Tes épaules, basses.",
   "Ta mâchoire est-elle à nouveau serrée ? Laisse-la se desserrer.",
   "Inspire tranquillement… et laisse l'expiration être un peu plus longue.",
   "Rien à faire. Juste sentir ce corps au repos."]},
  end:{n:'Retour',s:[
   "Doucement, on va revenir. Garde le corps détendu, et réveille l'esprit.",4,
   "Respire plus profondément. Bouge les doigts, les pieds, la tête.",5,
   "Étire-toi, si tu en as envie.",5,
   "Quand tu le sens, ouvre les yeux. Ton corps se souviendra de ce relâchement.",3,['b',3]]}
 }
};

/* ---------- Minutage ----------
   Durée estimée d'une phrase dite par la voix : environ 14 caractères par seconde à vitesse normale,
   plus une petite pause entre les morceaux (la voix dit une phrase à la fois, et marque les « … »).
   Sans voix, la même durée laisse le temps de lire le texte à l'écran. */
const sayParts=t=>(t.match(/[^.!?…]+[.!?…]*/g)||[t]).map(x=>x.trim()).filter(Boolean);
const sayDur=(t,rate)=>Math.max(2.5,t.length/14/(rate||1)+sayParts(t).length*.45+.5);
const BR_WORDS=[['Inspire par le nez…','Et souffle, tout doucement…'],['Inspire…','Expire…']];
/* Transforme une séance en repères minutés : [seconde, …]
   [t,'texte'] voix et texte · [t,'v','mot'] voix seule · [t,n,force] bols · [t,'br',ins,ex,cycles] respiration guidée
   [t,'^',durée] réveil · [t,'sec','nom',i,total] début d'une étape */
function seanceCues(id,rate){
 const sc=SEANCES[id],len=sc.min*60,out=[];
 const lay=(steps,t,o)=>{
  for(const s of steps){
   if(typeof s==='number')t+=s;
   else if(typeof s==='string'){o.push([t,s]);t+=sayDur(s,rate)}
   else if(s[0]==='b'){o.push([t,s[1],s[2]]);t+=1.5+(s[1]-1)*2.4}
   else if(s[0]==='^')o.push([t,'^',s[1]]);
   else if(s[0]==='br'){
    const[,ins,ex,n]=s;o.push([t,'br',ins,ex,n]);
    for(let k=0;k<n;k++){const w=BR_WORDS[k?1:0];o.push([t+k*(ins+ex),'v',w[0]]);o.push([t+k*(ins+ex)+ins,'v',w[1]])}
    t+=n*(ins+ex)+1;
   }
  }
  return t;
 };
 const nsec=sc.parts.length+2;let t=0;
 sc.parts.forEach((p,i)=>{out.push([t,'sec',p.n,i+1,nsec]);if(i){out.push([t,1,.6]);t+=3.5}else{out.push([t,1]);t+=4}t=lay(p.s,t,out)});
 // le retour est calé sur la fin ; on mesure d'abord sa durée
 const tail=[];const tl=lay(sc.end.s,0,tail)+3.5,t0=Math.max(t+6,len-tl-1);
 // le repos : un rappel doux toutes les `every` secondes, jamais trop près du retour
 const h=sc.hold;out.push([t,'sec',h.n,sc.parts.length+1,nsec]);
 let k=0,ht=t+Math.min(h.every,14);
 while(ht+sayDur(h.lines[k%h.lines.length],rate)<t0-8){
  if(h.bowl&&k&&k%h.bowl===0){out.push([ht,1,.45]);ht+=4}
  out.push([ht,h.lines[k%h.lines.length]]);ht+=h.every;k++;
 }
 out.push([t0,'sec',sc.end.n,nsec,nsec]);out.push([t0,1,.8]);
 tail.forEach(c=>{c[0]+=t0+3.5;out.push(c)});
 return out.sort((a,b)=>a[0]-b[0]);
}
