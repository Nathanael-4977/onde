/* Onde : les données (playlists, ambiances du mixeur, sons de nuit, exercices de pause, science). */

/* Chaque son est une liste de couches ; t = type de couche, voir js/sons.js.
   kind : work (travail), break (pause), soir (sans minuteur), nature (travail ou pause). */
const PL=[
 {id:'focus',name:'Concentration profonde',short:'Focus',c:'#ff7f5c',kind:'work',ev:'Bonne',goal:'Travail long : code, rédaction, exercices difficiles.',
  why:'Musique sans paroles dont le volume pulse environ 16 fois par seconde (modulation bêta), le principe de Brain.fm.',
  tracks:[
   {id:'f1',name:'Flux bêta',desc:'Nappes chaudes, pulsation 16 Hz',L:[{t:'music',root:50,scale:'dorian',bpm:62,timbre:'warm',am:16,pluck:.45,g:1.6},{t:'noise',c:'brown',g:.07}]},
   {id:'f2',name:'Granit rose',desc:'Plus sombre et lent, 14 Hz',L:[{t:'music',root:45,scale:'minor',bpm:54,timbre:'soft',am:14,pluck:.3},{t:'waves',g:.18,per:11}]},
   {id:'f3',name:'Atelier sous la pluie',desc:'Notes de verre et pluie, 16 Hz',L:[{t:'music',root:53,scale:'lydian',bpm:70,timbre:'glass',am:16,pluck:.75},{t:'rain',g:.22}]}
  ]},
 {id:'agite',name:'Esprit agité',short:'Esprit agité',c:'#f2c14e',kind:'work',ev:'Bonne',goal:'Quand tu décroches sans cesse : fatigue, bruit autour, TDAH.',
  why:'Un bruit régulier masque les distractions. Chez les personnes qui ont du mal à se concentrer, il améliore légèrement l\'attention.',
  tracks:[
   {id:'a1',name:'Bruit brun',desc:'Grave, comme une cascade lointaine',L:[{t:'noise',c:'brown',g:.55}]},
   {id:'a2',name:'Bruit rose',desc:'Plus clair, comme une pluie régulière',L:[{t:'noise',c:'pink',g:.32,lp:9000}]},
   {id:'a3',name:'Brun et pluie',desc:'Les deux mélangés',L:[{t:'noise',c:'brown',g:.38},{t:'rain',g:.25}]}
  ]},
 {id:'memo',name:'Mémoire et apprentissage',short:'Mémoire',c:'#7cc6fe',kind:'work',ev:'Modérée',goal:'Réviser, apprendre par cœur, les langues.',
  why:'Battements gamma (40 Hz) et bêta. La méta-analyse la plus citée trouve un effet sur la mémoire, mais les études restent inégales.',
  tracks:[
   {id:'m1',name:'Gamma 40 Hz',desc:'Battement sur nappe douce',bin:1,L:[{t:'bin',car:220,beat:40,g:.09},{t:'music',root:52,scale:'major',bpm:58,timbre:'soft',am:0,pluck:.25,g:.55},{t:'noise',c:'pink',g:.05}]},
   {id:'m2',name:'Bêta 18 Hz',desc:'Battement et bruit rose',bin:1,L:[{t:'bin',car:200,beat:18,g:.1},{t:'noise',c:'pink',g:.14,lp:6000}]},
   {id:'m3',name:'Pulsation 40 Hz',desc:'La musique pulse à 40 Hz',L:[{t:'music',root:48,scale:'mixo',bpm:60,timbre:'warm',am:40,amd:.35,pluck:.35},{t:'noise',c:'brown',g:.06}]}
  ]},
 {id:'lect',name:'Lecture et écriture',short:'Lecture',c:'#f4a6c0',kind:'work',ev:'Solide',goal:'Lire, écrire, prendre des notes.',
  why:'Les paroles entendues gênent la compréhension de ce qu\'on lit. Un fond régulier sans voix masque les bruits autour.',
  tracks:[
   {id:'l1',name:'Pluie douce',desc:'Pluie fine sur le toit',L:[{t:'rain',g:.6},{t:'noise',c:'brown',g:.1}]},
   {id:'l2',name:'Feu de bois',desc:'Crépitements et braises',L:[{t:'fire',g:1}]},
   {id:'l3',name:'Bibliothèque',desc:'Souffle feutré, piano lointain',L:[{t:'noise',c:'pink',g:.3,lp:2200},{t:'music',root:55,scale:'major',bpm:50,timbre:'glass',am:0,pluck:.2,g:.55}]}
  ]},
 {id:'crea',name:'Créativité',short:'Créativité',c:'#c9a7ff',kind:'work',ev:'Modérée',goal:'Chercher des idées, dessiner, brainstormer.',
  why:'Un fond sonore modéré, comme dans un café, favorise la pensée abstraite. Les ondes alpha accompagnent la rêverie créative.',
  tracks:[
   {id:'c1',name:'Alpha 10 Hz',desc:'Battement et nappes claires',bin:1,L:[{t:'bin',car:210,beat:10,g:.08},{t:'music',root:50,scale:'lydian',bpm:56,timbre:'soft',am:0,pluck:.4,g:.6}]},
   {id:'c2',name:'Rumeur de café',desc:'Brouhaha moyen et tasses',L:[{t:'cafe',g:1}]},
   {id:'c3',name:'Océan',desc:'Vagues qui vont et viennent',L:[{t:'waves',g:.85,per:9}]}
  ]},
 {id:'nature',name:'Bruits de la nature',short:'Nature',c:'#9fd46e',kind:'nature',scn:'aube',ev:'Bonne',goal:'Pluie, orage, forêt, mer ou feu de camp, pour travailler comme pour la pause.',
  why:'Les sons naturels reposent l\'attention et aident à récupérer après un stress, mieux que les bruits de la ville.',
  tracks:[
   {id:'n1',name:'Orage au loin',desc:'Pluie battante et tonnerre qui roule',scn:'orage',L:[{t:'rain',g:.55},{t:'thunder',g:.7},{t:'noise',c:'brown',g:.08}]},
   {id:'n2',name:'Forêt au matin',desc:'Oiseaux, ruisseau et vent dans les feuilles',scn:'aube',L:[{t:'birds',g:.6},{t:'stream',g:2},{t:'wind',g:.7}]},
   {id:'n3',name:'Bord de mer',desc:'Vagues, vent du large et goélands',scn:'mer',L:[{t:'waves',g:.95,per:9},{t:'wind',g:.22},{t:'gulls',g:.5}]},
   {id:'n4',name:'Nuit d\'été',desc:'Grillons et brise tiède',scn:'ete',L:[{t:'crickets',g:3},{t:'wind',g:.3},{t:'noise',c:'brown',g:.1}]},
   {id:'n5',name:'Feu de camp',desc:'Bois qui crépite sous les étoiles',scn:'feu',L:[{t:'fire',g:1},{t:'crickets',g:.9,far:1},{t:'wind',g:.12}]},
   {id:'n6',name:'Vent dans la neige',desc:'Rafales feutrées en montagne',scn:'neige',L:[{t:'wind',g:.9,howl:1},{t:'noise',c:'brown',g:.12}]}
  ]},
 {id:'pause',name:'Pause',short:'Pause',c:'#6fd6c1',kind:'break',ev:'Bonne',goal:'Récupérer entre deux sessions.',
  why:'Respirer lentement, environ 6 fois par minute, calme le cœur. Les sons de nature reposent l\'attention mieux que le bruit de la ville.',
  tracks:[
   {id:'p1',name:'Respiration guidée',desc:'Inspire quand le son monte',L:[{t:'breath',root:196,in:5,ex:5,g:.035},{t:'noise',c:'pink',g:.03,lp:3000}]},
   {id:'p2',name:'Forêt et ruisseau',desc:'Eau, vent et oiseaux',L:[{t:'stream',g:1.3},{t:'wind',g:.4},{t:'birds',g:.18}]},
   {id:'p3',name:'Vagues lentes',desc:'Océan calme et nappes',L:[{t:'waves',g:.55,per:12},{t:'music',root:47,scale:'major',bpm:46,timbre:'soft',am:0,pluck:.12,g:.4}]}
  ]},
 {id:'soir',name:'Détente du soir',short:'Soirée',c:'#8fa5ff',kind:'soir',ev:'Préliminaire',goal:'Décrocher après une journée de travail.',
  why:'Bruits graves et battements lents (delta). Les effets sur le sommeil viennent surtout d\'études en laboratoire, avec des sons mieux synchronisés.',
  tracks:[
   {id:'s1',name:'Bruit rose de nuit',desc:'Doux et étouffé',L:[{t:'noise',c:'pink',g:.42,lp:1800}]},
   {id:'s2',name:'Delta 2 Hz',desc:'Battement très lent',bin:1,L:[{t:'bin',car:140,beat:2,g:.1},{t:'noise',c:'brown',g:.25}]},
   {id:'s3',name:'Océan la nuit',desc:'Vagues lointaines',L:[{t:'waves',g:.8,per:13,far:1},{t:'noise',c:'brown',g:.2}]}
  ]}
];
/* « Mes mélanges » : remplie à partir des mélanges enregistrés (voir js/app.js). */
const MIXPL={id:'mix',name:'Mes mélanges',short:'Mélanges',c:'#ffb86b',kind:'work',scn:'desert',tracks:[]};

/* Ambiances du mixeur : elles s'ajoutent par-dessus le son en cours. */
const AMB=[
 {id:'rain',n:'Pluie',L:[{t:'rain',g:.6}]},
 {id:'thunder',n:'Orage',L:[{t:'thunder',g:.7}]},
 {id:'waves',n:'Vagues',L:[{t:'waves',g:.9,per:10}]},
 {id:'stream',n:'Ruisseau',L:[{t:'stream',g:1}]},
 {id:'wind',n:'Vent',L:[{t:'wind',g:.6}]},
 {id:'birds',n:'Oiseaux',L:[{t:'birds',g:.4}]},
 {id:'crickets',n:'Grillons',L:[{t:'crickets',g:2.8}]},
 {id:'fire',n:'Feu de bois',L:[{t:'fire',g:1}]},
 {id:'cafe',n:'Café',L:[{t:'cafe',g:1}]},
 {id:'brown',n:'Bruit brun',L:[{t:'noise',c:'brown',g:.5}]},
 {id:'pink',n:'Bruit rose',L:[{t:'noise',c:'pink',g:.3,lp:8000}]}
];

/* Mode nuit : sons préparés en fichier pour continuer écran éteint. */
const NUIT={
 dodo:[
  {id:'pluie',n:'Pluie douce',L:[{t:'rain',g:.5},{t:'noise',c:'brown',g:.15}],lp:6000},
  {id:'brun',n:'Bruit brun',L:[{t:'noise',c:'brown',g:.6}]},
  {id:'rose',n:'Bruit rose étouffé',L:[{t:'noise',c:'pink',g:.45,lp:1600}]},
  {id:'ocean',n:'Océan la nuit',L:[{t:'waves',g:.8,per:13,far:1},{t:'noise',c:'brown',g:.2}]},
  {id:'ete',n:'Nuit d\'été',L:[{t:'crickets',g:.45,far:1},{t:'wind',g:.12},{t:'noise',c:'brown',g:.1}],lp:7000},
  {id:'feu',n:'Feu de cheminée',L:[{t:'fire',g:.8},{t:'noise',c:'brown',g:.1}]},
  {id:'none',n:'Aucun son'}
 ],
 reveil:[
  {id:'aube',n:'Aube en forêt',L:[{t:'birds',g:.3},{t:'stream',g:.55},{t:'music',root:55,scale:'major',bpm:52,timbre:'soft',am:0,pluck:.3,g:.55}]},
  {id:'douce',n:'Musique douce',L:[{t:'music',root:52,scale:'lydian',bpm:56,timbre:'glass',am:0,pluck:.5,g:.9},{t:'noise',c:'pink',g:.03,lp:3000}]},
  {id:'carillon',n:'Carillon dans le vent',L:[{t:'chimes',g:.7},{t:'wind',g:.15}]}
 ]
};

/* Pause active : s = étapes [secondes, consigne] ; br = respiration [secondes, temps], répétée c fois. */
const EXO=[
 {id:'yeux',n:'Repos des yeux',d:'Regarde un point à au moins 6 mètres, par la fenêtre si tu peux. Laisse tes yeux se détendre et cligne doucement.',s:[[20,'Regarde au loin']]},
 {id:'nuque',n:'Nuque',d:'Assis bien droit, épaules basses. Va lentement, sans forcer.',s:[[15,'Penche la tête vers l\'épaule droite'],[15,'Puis vers l\'épaule gauche'],[15,'Menton vers la poitrine, nuque longue']]},
 {id:'coh',n:'Cohérence cardiaque',d:'Six respirations par minute : 5 secondes pour inspirer, 5 pour expirer. Suis le cercle.',br:[[5,'Inspire'],[5,'Expire']],c:12},
 {id:'eau',n:'Un verre d\'eau',d:'Lève-toi et va boire un grand verre d\'eau. Même une légère soif fait baisser l\'attention.',s:[]},
 {id:'epaules',n:'Épaules',d:'Pour relâcher le haut du dos, tendu par l\'écran.',s:[[6,'Monte les épaules vers les oreilles'],[4,'Relâche d\'un coup'],[6,'Monte encore'],[4,'Relâche'],[15,'Fais des cercles vers l\'arrière']]},
 {id:'marche',n:'Marcher',d:'Bouger relance la circulation et l\'attention. Va jusqu\'à une fenêtre, monte un escalier.',s:[[120,'Marche, sans ton téléphone']]},
 {id:'carre',n:'Respiration carrée',d:'Quatre temps égaux. Elle aide à retrouver son calme ; l\'armée l\'enseigne pour les moments de stress.',br:[[4,'Inspire'],[4,'Retiens'],[4,'Expire'],[4,'Retiens']],c:5},
 {id:'mains',n:'Poignets et mains',d:'Utile après beaucoup de clavier ou d\'écriture.',s:[[15,'Bras tendu, paume vers toi : tire doucement les doigts'],[15,'Même chose avec l\'autre main'],[10,'Serre et ouvre les poings, vite']]},
 {id:'ferme',n:'Les yeux fermés',d:'Ferme les yeux et laisse passer les pensées, sans les suivre. Écoute seulement le son.',s:[[60,'Yeux fermés']]},
 {id:'dos',n:'Dos',d:'Debout, pieds écartés à la largeur du bassin.',s:[[15,'Mains sur les hanches, cambre doucement vers l\'arrière'],[20,'Penche-toi en avant, laisse pendre les bras et la tête'],[15,'Remonte lentement']]},
 {id:'478',n:'Respiration 4-7-8',d:'Une longue expiration ralentit le cœur. Si 7 temps c\'est trop, retiens moins longtemps.',br:[[4,'Inspire'],[7,'Retiens'],[8,'Expire']],c:4}
];

/* Noms des paysages (réglage « Paysage »). */
const SCNN={focus:'Montagnes au couchant',agite:'Dunes dorées',memo:'Lac sous la lune',lect:'Pluie rose',crea:'Aurore boréale',pause:'Forêt de lumière',soir:'Océan de lune',
 orage:'Orage',aube:'Aube',mer:'Côte de granit rose',ete:'Nuit d\'été',feu:'Feu de camp',neige:'Neige',desert:'Voie lactée'};

const LV={Solide:100,Bonne:75,'Modérée':50,'Préliminaire':25};
const SCI=[
 {n:'Pas de paroles',lv:'Solide',e:'Les mots entendus gênent la lecture et la mémoire de travail, même quand on n\'y prête pas attention.',r:[['Salamé et Baddeley, 1982','Disruption of short-term memory by unattended speech'],['Perham et Currie, 2014','Does listening to preferred music improve reading comprehension performance']]},
 {n:'Pauses régulières',lv:'Solide',e:'Les micro-pauses redonnent de l\'énergie et réduisent la fatigue ; une courte coupure relance l\'attention. Bouger pendant la pause aide davantage que rester assis.',r:[['Albulescu et al., 2022','Give me a break! A systematic review and meta-analysis on the efficacy of micro-breaks'],['Ariga et Lleras, 2011','Brief and rare mental breaks keep you focused']]},
 {n:'Musique modulée en bêta',lv:'Bonne',e:'Une pulsation rapide du volume (16 Hz) améliore l\'attention soutenue, surtout chez les personnes qui ont du mal à se concentrer. Études financées en partie par Brain.fm.',r:[['Woods et al., 2024','Rapid modulation in music supports attention in listeners with attentional difficulties']]},
 {n:'Bruit brun ou rose',lv:'Bonne',e:'Petit effet positif sur l\'attention chez les personnes avec TDAH ; pas d\'effet net chez les autres.',r:[['Söderlund et al., 2007','Listen to the noise: noise is beneficial for cognitive performance in ADHD'],['Nigg et al., 2024','Meta-analysis: effects of white and pink noise in attention-deficit/hyperactivity disorder']]},
 {n:'Respiration lente',lv:'Bonne',e:'Respirer autour de 6 fois par minute augmente la variabilité cardiaque et diminue le stress.',r:[['Lehrer et Gevirtz, 2014','Heart rate variability biofeedback: how and why does it work'],['Zaccaro et al., 2018','How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing']]},
 {n:'Sons de nature',lv:'Bonne',e:'Écouter la nature restaure l\'attention et accélère la récupération après un stress.',r:[['Van Hedger et al., 2019','Of cricket chirps and car horns: the effect of nature sounds on cognitive performance'],['Alvarsson et al., 2010','Stress recovery during exposure to nature sound and environmental noise']]},
 {n:'Bruit de fond modéré',lv:'Modérée',e:'Un niveau sonore moyen (environ 70 dB, un café) favorise la créativité ; plus fort, il la diminue.',r:[['Mehta, Zhu et Cheema, 2012','Is noise always bad? Exploring the effects of ambient noise on creative cognition']]},
 {n:'Battements binauraux et monauraux',lv:'Modérée',e:'Effets moyens sur la mémoire, l\'attention et l\'anxiété, mais résultats très variables d\'une étude à l\'autre. La version monaurale, qui marche sur enceintes, fait réagir le cerveau plus fortement que la binaurale.',r:[['Garcia-Argibay et al., 2019','Efficacy of binaural auditory beats in cognition, anxiety, and pain perception: a meta-analysis'],['Ingendoh et al., 2023','Binaural beats to entrain the brain? A systematic review of the effects of binaural beat stimulation on brain oscillatory activity'],['Schwarz et Taylor, 2005','Human auditory steady state responses to binaural and monaural beats']]},
 {n:'Stimulation 40 Hz',lv:'Préliminaire',e:'Améliore la mémoire chez la souris ; les essais chez l\'humain commencent à peine.',r:[['Martorell et al., 2019','Multi-sensory gamma stimulation ameliorates Alzheimer\'s-associated pathology and improves cognition']]},
 {n:'Bruit rose et sommeil',lv:'Préliminaire',e:'Des sons synchronisés avec le sommeil profond renforcent la mémoire. Un bruit continu n\'a pas le même effet démontré, mais il masque les bruits qui réveillent.',r:[['Ngo et al., 2013','Auditory closed-loop stimulation of the sleep slow oscillation enhances memory']]}
];
const MODES={'25':[25,5],'50':[50,10],'90':[90,20],libre:null};
const INT={douce:.55,moyenne:1,forte:1.45};
