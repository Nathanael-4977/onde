/* Onde : les données (playlists, ambiances du mixeur, sons de nuit, exercices de pause, science). */

/* Chaque son est une liste de couches ; t = type de couche, voir js/sons.js.
   kind : work (travail), break (pause), soir (sans minuteur), nature (travail ou pause),
   sport (sans minuteur, compté à part), medit (séance guidée à durée fixe : gd = script de js/seances.js). */
const NSDRL=[{t:'noise',c:'pink',g:.16,lp:1100},{t:'waves',g:.32,per:15,far:1}];
const MEDL=[{t:'drone',root:98,g:.05,lp:600,per:12},{t:'noise',c:'pink',g:.08,lp:1400}];
const PL=[
 {id:'focus',name:'Concentration profonde',short:'Focus',c:'#ff7f5c',kind:'work',ev:'Bonne',goal:'Travail long : code, rédaction, exercices difficiles.',
  why:'Musique sans paroles dont le volume pulse environ 16 fois par seconde (modulation bêta), le principe de Brain.fm.',
  tracks:[
   {id:'f1',name:'Flux bêta',desc:'Nappes chaudes, pulsation 16 Hz',L:[{t:'music',root:50,scale:'dorian',bpm:62,timbre:'warm',am:16,pluck:.45,g:1.6},{t:'noise',c:'brown',g:.07}]},
   {id:'f2',name:'Granit rose',desc:'Plus sombre et lent, 14 Hz',L:[{t:'music',root:45,scale:'minor',bpm:54,timbre:'soft',am:14,pluck:.3},{t:'waves',g:.18,per:11}]},
   {id:'f3',name:'Atelier sous la pluie',desc:'Notes de verre et pluie, 16 Hz',L:[{t:'music',root:53,scale:'lydian',bpm:70,timbre:'glass',am:16,pluck:.75},{t:'rain',g:.22}]},
   {id:'f4',name:'Nappes ambrées',desc:'Longs accords qui se fondent, 16 Hz',L:[{t:'ambient',root:48,scale:'dorian',cl:14,lp:1000,am:16,g:4},{t:'noise',c:'brown',g:.05}]},
   {id:'f5',name:'Rhodes en orbite',desc:'Piano électrique feutré, 14 Hz',L:[{t:'keys',k:'rhodes',root:52,scale:'mixo',bpm:64,am:14,amd:.4,g:4},{t:'noise',c:'pink',g:.04,lp:3000}]}
  ]},
 {id:'agite',name:'Esprit agité',short:'Esprit agité',c:'#f2c14e',kind:'work',ev:'Bonne',goal:'Quand tu décroches sans cesse : fatigue, bruit autour, TDAH.',
  why:'Un bruit régulier masque les distractions. Chez les personnes qui ont du mal à se concentrer, il améliore légèrement l\'attention.',
  tracks:[
   {id:'a1',name:'Bruit brun',desc:'Grave, comme une cascade lointaine',L:[{t:'noise',c:'brown',g:.55}]},
   {id:'a2',name:'Bruit rose',desc:'Plus clair, comme une pluie régulière',L:[{t:'noise',c:'pink',g:.32,lp:9000}]},
   {id:'a3',name:'Brun et pluie',desc:'Les deux mélangés',L:[{t:'noise',c:'brown',g:.38},{t:'rain',g:.25}]},
   {id:'a4',name:'Bruit vert',desc:'Médiums doux, comme une cascade proche ou un ventilateur',L:[{t:'noise',c:'green',g:.5}]},
   {id:'a5',name:'Bruit violet',desc:'Aigus marqués : à garder bas, ou avec la chaleur du mixeur',L:[{t:'noise',c:'violet',g:.26,lp:9000}]}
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
   {id:'l3',name:'Bibliothèque',desc:'Souffle feutré, piano lointain',L:[{t:'noise',c:'pink',g:.3,lp:2200},{t:'music',root:55,scale:'major',bpm:50,timbre:'glass',am:0,pluck:.2,g:.55}]},
   {id:'l4',name:'Piano feutré',desc:'Accords doux et pluie fine',L:[{t:'keys',k:'felt',root:55,scale:'major',bpm:52,sp:.14,lp:1400,g:3},{t:'rain',g:.18}]}
  ]},
 {id:'crea',name:'Créativité',short:'Créativité',c:'#c9a7ff',kind:'work',ev:'Modérée',goal:'Chercher des idées, dessiner, brainstormer.',
  why:'Un fond sonore modéré, comme dans un café, favorise la pensée abstraite. Les ondes alpha accompagnent la rêverie créative.',
  tracks:[
   {id:'c1',name:'Alpha 10 Hz',desc:'Battement et nappes claires',bin:1,L:[{t:'bin',car:210,beat:10,g:.08},{t:'music',root:50,scale:'lydian',bpm:56,timbre:'soft',am:0,pluck:.4,g:.6}]},
   {id:'c2',name:'Rumeur de café',desc:'Brouhaha moyen et tasses',L:[{t:'cafe',g:1}]},
   {id:'c3',name:'Océan',desc:'Vagues qui vont et viennent',L:[{t:'waves',g:.85,per:9}]},
   {id:'c4',name:'Rhodes du soir',desc:'Piano électrique et accords rêveurs',L:[{t:'keys',k:'rhodes',root:50,scale:'lydian',bpm:58,sp:.12,g:3.2},{t:'noise',c:'brown',g:.06}]},
   {id:'c5',name:'Nappes boréales',desc:'Accords lumineux et vagues lointaines',L:[{t:'ambient',root:50,scale:'lydian',cl:16,lp:1200,g:3.2},{t:'waves',g:.3,per:13,far:1}]}
  ]},
 {id:'lofi',name:'Chill & Lo-fi',short:'Lo-fi',c:'#e0a46e',kind:'work',scn:'jour',ev:'Préliminaire',goal:'Travail tranquille, tâches répétitives, fin de journée : un rythme lent et feutré qui tient compagnie.',
  why:'Une musique instrumentale sans paroles, au tempo lent et sans surprise, aide surtout l\'humeur et la constance sur les tâches répétitives. Les preuves restent modestes : prends-la si elle te plaît, et baisse-la pour les tâches les plus difficiles.',
  tracks:[
   {id:'lf1',name:'Fin d\'après-midi',desc:'Rhodes doré, batterie douce, 80 BPM',scn:'focus',L:[{t:'lofi',k:'rhodes',root:50,bpm:80,sw:.14,vin:.5,lp:3200,
     ch:[[0,[4,7,11,14]],[-3,[7,11,12,16]],[-10,[5,9,12,16]],[-5,[5,11,16,19]]],g:1.5}]},
   {id:'lf2',name:'Nuit pluvieuse au bureau',desc:'Piano feutré, pluie à la fenêtre, 72 BPM',scn:'lect',L:[{t:'lofi',k:'felt',root:53,bpm:72,sw:.18,vin:.35,lp:2400,rim:1,kick:'x.......x.x.....',hat:'x...x.x.x...x.x.',
     ch:[[0,[3,7,10,14]],[-4,[8,12,15,19]],[-7,[3,7,8,12]],[-5,[4,10,13,19]]],g:1.25},{t:'rain',g:.14,far:1}]},
   {id:'lf3',name:'Studio calme',desc:'Rhodes en boucle, deux accords qui se balancent, 84 BPM',scn:'memo',L:[{t:'lofi',k:'rhodes',root:55,bpm:84,sw:.12,vin:.3,lp:3400,bpc:2,kick:'x..x....x.......',bass:'x.....x...x.....',
     ch:[[0,[3,7,10,14]],[5,[9,12,15,19]],[0,[3,7,10,14]],[-4,[8,12,15,19]]],g:1.15}]},
   {id:'lf4',name:'Vinyle d\'hiver',desc:'Piano feutré, balais, feu de cheminée, 70 BPM',scn:'neige',L:[{t:'lofi',k:'felt',root:52,bpm:70,sw:.16,vin:.8,lp:2600,brush:1,kick:'x.......x.......',hat:'x.x.x.x.x.x.x.x.',
     ch:[[5,[9,12,16,19]],[4,[7,11,14,16]],[-3,[4,7,11,12]],[0,[4,7,11,14]]],g:1.35},{t:'fire',g:.22}]},
   {id:'lf5',name:'Café du matin',desc:'Rhodes clair, shaker, salle qui s\'éveille, 85 BPM',scn:'jour',L:[{t:'lofi',k:'rhodes',root:53,bpm:85,sw:.1,vin:.25,lp:3800,shk:1,kick:'x.....x.x.......',
     ch:[[0,[4,7,11,14]],[4,[7,11,14,16]],[5,[9,12,16,19]],[5,[8,12,14,17]]],g:.95},{t:'cafe',g:.18}]},
   {id:'lf6',name:'Minuit sur la ville',desc:'Piano feutré en mineur, pluie lointaine, 74 BPM',scn:'soir',L:[{t:'lofi',k:'felt',root:48,bpm:74,sw:.16,vin:.45,lp:2500,kick:'x......x..x.....',
     ch:[[0,[3,7,10,14]],[-4,[3,7,8,12]],[3,[7,10,14,17]],[-2,[2,5,7,12]]],g:1.45},{t:'rain',g:.1,far:1},{t:'noise',c:'brown',g:.05}]}
  ]},
 {id:'beats',name:'Chill Pop & Beats',short:'Beats',c:'#6fc3df',kind:'work',scn:'desert',ev:'Préliminaire',goal:'Pour chiller sur l\'ordi : échecs, jeux calmes, tâches légères. Du groove, sans paroles.',
  why:'Sans paroles, un groove régulier rend les tâches légères plus agréables et aide à rester dessus. Pour un travail exigeant, préfère les playlists de concentration : un rythme marqué et les changements de partie attirent davantage l\'attention.',
  tracks:[
   {id:'bt1',name:'Matin indie',desc:'Pop douce, guitare, 104 BPM',scn:'jour',L:[{t:'groove',style:'pop',inst:'gtr',lead:'bell',root:52,bpm:104,
     ch:[[0,[7,12,16,19]],[7,[7,11,14,19]],[-3,[9,12,16,19]],[5,[9,12,17,21]]],g:1.1}]},
   {id:'bt2',name:'Néons doux',desc:'Pop électro, Rhodes et pluck, 98 BPM',scn:'crea',L:[{t:'groove',style:'pop',inst:'rhodes',lead:'plk',pad:1,root:50,bpm:98,
     ch:[[-3,[9,12,16,19]],[5,[9,12,17,19]],[0,[9,12,14,16]],[7,[7,11,14,19]]],g:1.05}]},
   {id:'bt3',name:'Bitume tranquille',desc:'Boom-bap mélancolique, 88 BPM',scn:'focus',L:[{t:'groove',style:'boombap',inst:'rhodes',lead:'bell',minor:1,root:53,bpm:88,sw:.13,
     ch:[[0,[3,7,10,14]],[5,[8,12,15,19]],[-4,[8,12,15,19]],[-5,[4,10,13,19]]],g:1.1},{t:'noise',c:'brown',g:.03}]},
   {id:'bt4',name:'Nuages à 3 h',desc:'Cloud trap, nappes et 808, 140 BPM (70 ressenti)',scn:'desert',L:[{t:'groove',style:'trap',inst:'pad',lead:'bell',minor:1,root:49,bpm:140,bpc:2,plp:1400,
     ch:[[0,[3,7,10,14]],[-4,[8,12,15,19]],[3,[7,10,14,15]],[-2,[10,14,17,22]]],g:.95}]},
   {id:'bt5',name:'Brume dorée',desc:'Trap chill lumineuse, Rhodes, 136 BPM (68 ressenti)',scn:'memo',L:[{t:'groove',style:'trap',inst:'rhodes',lead:'plk',pad:1,root:52,bpm:136,bpc:2,
     ch:[[0,[4,7,11,14]],[4,[7,11,14,16]],[-3,[7,12,16,19]],[5,[9,12,16,19]]],g:1.1}]},
   {id:'bt6',name:'Soleil de juillet',desc:'Afro-pop, marimba et percussions, 102 BPM',scn:'mer',L:[{t:'groove',style:'afro',inst:'mrb',lead:'plk',root:55,bpm:102,sw:.05,
     ch:[[0,[4,7,11,14]],[-3,[7,12,16,19]],[5,[9,12,14,17]],[7,[11,14,17,19]]],g:1.05}]}
  ]},
 {id:'nature',name:'Bruits de la nature',short:'Nature',c:'#9fd46e',kind:'nature',scn:'aube',ev:'Bonne',goal:'Pluie, orage, forêt, mer ou feu de camp, pour travailler comme pour la pause.',
  why:'Les sons naturels reposent l\'attention et aident à récupérer après un stress, mieux que les bruits de la ville.',
  tracks:[
   {id:'n1',name:'Orage au loin',desc:'Pluie battante et tonnerre qui roule',scn:'orage',L:[{t:'rain',g:.55},{t:'thunder',g:.7},{t:'noise',c:'brown',g:.08}]},
   {id:'n2',name:'Forêt au matin',desc:'Oiseaux, ruisseau et vent dans les feuilles',scn:'aube',L:[{t:'birds',g:.6},{t:'stream',g:2},{t:'wind',g:.7}]},
   {id:'n3',name:'Bord de mer',desc:'Vagues, vent du large et goélands',scn:'mer',L:[{t:'waves',g:.95,per:9},{t:'wind',g:.22},{t:'gulls',g:.5}]},
   {id:'n4',name:'Nuit d\'été',desc:'Grillons et brise tiède',scn:'ete',L:[{t:'crickets',g:3},{t:'wind',g:.3},{t:'noise',c:'brown',g:.1}]},
   {id:'n5',name:'Feu de camp',desc:'Bois qui crépite sous les étoiles',scn:'feu',L:[{t:'fire',g:1},{t:'crickets',g:.9,far:1},{t:'wind',g:.12}]},
   {id:'n6',name:'Vent dans la neige',desc:'Rafales feutrées en montagne',scn:'neige',L:[{t:'wind',g:.9,howl:1},{t:'noise',c:'brown',g:.12}]},
   {id:'n7',name:'Clairière ambrée',desc:'Nappe douce, oiseaux et ruisseau',scn:'aube',L:[{t:'ambient',root:45,scale:'major',cl:16,lp:800,pv:.016,g:3},{t:'birds',g:.35},{t:'stream',g:1}]}
  ]},
 {id:'sport',name:'Sport et énergie',short:'Sport',c:'#ff8a6b',kind:'sport',ev:'Solide',goal:'Échauffement, cardio, fractionné réglable, gainage et retour au calme : un rythme régulier pour caler tes mouvements.',
  why:'Une musique rythmée réduit la sensation d\'effort et rend l\'exercice plus agréable. Caler ses pas ou ses répétitions sur le tempo aide à tenir plus longtemps.',
  tracks:[
   {id:'sp1',name:'Échauffement doux',desc:'100 BPM, une montée en douceur',L:[{t:'beat',bpm:100,root:45,scale:'dorian',prog:[0,3,4,3],sw:.06,arpLp:1300,g:.9}]},
   {id:'sp6',name:'Échauffement progressif',desc:'De 92 à 124 BPM en 7 minutes',L:[{t:'beat',ramp:[92,124,420],root:45,scale:'dorian',prog:[0,3,4,3],arpLp:1400,g:.9}]},
   {id:'sp2',name:'Cardio',desc:'125 BPM, pour tenir l\'effort',L:[{t:'beat',bpm:125,root:43,scale:'minor',prog:[0,5,3,4],open:1,arpLp:1700,g:.9}]},
   {id:'sp3',name:'Haute intensité',desc:'140 BPM, pour le fractionné',L:[{t:'beat',bpm:140,root:41,scale:'minor',prog:[0,5,6,4],h16:1,open:1,bass:'.xxx.xxx.xxx.xxx',arpLp:2200,bassLp:1200,g:.85}]},
   {id:'sp5',name:'Fractionné',desc:'Effort et récupération réglables : 30/15, 45/15 ou Tabata',L:[{t:'beat',bpm:132,root:43,scale:'minor',prog:[0,5,3,4],hiit:1,open:1,h16:1,arpLp:2000,bassLp:1100,g:.85}]},
   {id:'sp4',name:'Gainage',desc:'Un temps par seconde, un tintement toutes les 10 s',L:[{t:'beat',bpm:120,root:45,scale:'dorian',prog:[0,3],kick:'x.......x.......',hat:'....x.......x...',clap:'-',bass:'......x.......x.',arp:'x...x...x...x...',tick10:1,arpLp:1100,g:.9}]},
   {id:'sp7',name:'Retour au calme',desc:'84 BPM pour les étirements, une cloche toutes les 30 s',L:[{t:'beat',bpm:84,root:45,scale:'major',prog:[0,4,5,3],kick:'x...............',hat:'-',clap:'-',bass:'x.......x.......',arp:'x.....x.....x...',padAlways:1,tickEvery:30,tickF:880,tickA:.045,kv:.55,arpLp:900,g:1.6},{t:'waves',g:.2,per:12,far:1}]}
  ]},
 {id:'medit',name:'Méditation et NSDR',short:'Méditation',c:'#b8cba6',kind:'medit',ev:'Bonne',goal:'Micro-sieste, repos profond guidé (NSDR) ou méditation : pour recharger la vigilance ou relâcher la pression.',
  why:'Une sieste de 10 à 20 minutes restaure la vigilance sans laisser groggy ; la méditation diminue le stress. Une voix calme guide la séance et des bols tintent aux transitions.',
  tracks:[
   {id:'g1',name:'Micro-sieste',desc:'10 min · repos profond, réveil en douceur',gd:'ns10',L:NSDRL},
   {id:'g2',name:'Repos profond (NSDR)',desc:'15 min · le corps, puis une longue détente',gd:'ns15',L:NSDRL},
   {id:'g3',name:'Grande récupération',desc:'20 min · NSDR complet',gd:'ns20',L:NSDRL},
   {id:'g4',name:'Ancrage sur le souffle',desc:'5 min · méditation guidée',gd:'md5',L:MEDL},
   {id:'g5',name:'Scan corporel',desc:'10 min · méditation guidée',gd:'md10',L:MEDL},
   {id:'g6',name:'Relâchement profond',desc:'15 min · contracter, puis relâcher',gd:'md15',L:MEDL}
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
/* Mélanges « Surprise » du mixeur : 2 ou 3 ambiances qui vont ensemble, jamais deux bruits colorés à la fois,
   volumes modérés, mesurés : jamais plus fort qu'un son seul. mt : volume du son principal ; scn : paysage ;
   nat : le son de nature qui va avec (si le son en cours est déjà un son de nature, la surprise passe à celui-là). */
const SURPRISES=[
 {id:'orage',nat:'n1',n:'Cabane sous l\'orage',amb:{rain:.74,thunder:.6,fire:.38},mt:.65,scn:'orage'},
 {id:'foret',nat:'n2',n:'Matin en forêt',amb:{birds:.74,stream:.54,wind:.34},mt:.75,scn:'aube'},
 {id:'cafe',n:'Café pluvieux',amb:{cafe:.7,rain:.48},mt:.8,scn:'lect'},
 {id:'feu',nat:'n5',n:'Nuit près du feu',amb:{fire:.74,crickets:.5,wind:.22},mt:.7,scn:'feu'},
 {id:'neige',nat:'n6',n:'Vent sur la neige',amb:{wind:.74,brown:.36},mt:.75,scn:'neige'},
 {id:'mer',nat:'n3',n:'Bord de mer calme',amb:{waves:.7,wind:.26},mt:.75,scn:'mer'},
 {id:'ete',nat:'n4',n:'Nuit d\'été',amb:{crickets:.6,stream:.36,wind:.24},mt:.75,scn:'ete'},
 {id:'sousbois',nat:'n2',n:'Pluie dans les sous-bois',amb:{rain:.54,stream:.36,birds:.3},mt:.75,scn:'pause'},
 {id:'plage',nat:'n3',n:'Feu sur la plage',amb:{waves:.58,fire:.48,wind:.18},mt:.7,scn:'soir'}
];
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
 {id:'pink',n:'Bruit rose',L:[{t:'noise',c:'pink',g:.3,lp:8000}]},
 {id:'green',n:'Bruit vert',L:[{t:'noise',c:'green',g:.45}]},
 {id:'violet',n:'Bruit violet',L:[{t:'noise',c:'violet',g:.2,lp:9000}]}
];

/* Mode nuit : sons préparés en fichier pour continuer écran éteint. */
const NUIT={
 dodo:[
  {id:'pluie',n:'Pluie douce',L:[{t:'rain',g:.5},{t:'noise',c:'brown',g:.15}],lp:6000},
  {id:'brun',n:'Bruit brun',L:[{t:'noise',c:'brown',g:.6}]},
  {id:'rose',n:'Bruit rose étouffé',L:[{t:'noise',c:'pink',g:.45,lp:1600}]},
  {id:'vert',n:'Bruit vert',L:[{t:'noise',c:'green',g:.5}]},
  {id:'ocean',n:'Océan la nuit',L:[{t:'waves',g:.8,per:13,far:1},{t:'noise',c:'brown',g:.2}]},
  {id:'ete',n:'Nuit d\'été',L:[{t:'crickets',g:.45,far:1},{t:'wind',g:.12},{t:'noise',c:'brown',g:.1}],lp:7000},
  {id:'feu',n:'Feu de cheminée',L:[{t:'fire',g:.8},{t:'noise',c:'brown',g:.1}]},
  {id:'orage',n:'Orage au loin',L:[{t:'rain',g:.5},{t:'thunder',g:.5,far:1},{t:'noise',c:'brown',g:.1}],lp:5000},
  {id:'foret',n:'Forêt au matin',L:[{t:'birds',g:.35},{t:'stream',g:1.6},{t:'wind',g:.45}],lp:7000},
  {id:'mer',n:'Bord de mer',L:[{t:'waves',g:.9,per:10},{t:'wind',g:.2},{t:'gulls',g:.15}],lp:6500},
  {id:'neige',n:'Vent dans la neige',L:[{t:'wind',g:.85,howl:1},{t:'noise',c:'brown',g:.15}],lp:6000},
  {id:'clairiere',n:'Clairière ambrée',L:[{t:'ambient',root:45,scale:'major',cl:16,lp:700,pv:.016,g:2.6},{t:'stream',g:.8},{t:'birds',g:.15}]},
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
 orage:'Orage',aube:'Aube',mer:'Côte de granit rose',ete:'Nuit d\'été',feu:'Feu de camp',neige:'Neige',desert:'Voie lactée',
 jour:'Collines au grand jour',sport:'Sommets au lever du jour',medit:'Étang dans la brume',
 cimes:'Sommets sous les étoiles',alpin:'Lac alpin de nuit',observ:'Observatoire',vallee:'Vallée brumeuse',canyon:'Canyon sous le croissant',sapins:'Sapins sous la pluie'};
/* Groupes du menu rapide des paysages */
const SCNG=[['Nuit',['cimes','alpin','observ','canyon','sapins','soir','memo','desert','crea','ete','neige','feu','orage','medit']],
 ['Crépuscule et jour',['vallee','focus','agite','mer','lect','aube','pause','jour','sport']]];

/* Niveau de preuve ; g = groupe d'affichage (0 bien établi, 1 mitigé, 2 non prouvé). */
const LV={Solide:100,Bonne:75,'Modérée':50,'Mitigé':35,'Préliminaire':25,'Non prouvé':6};
const SCIG=[['Bien établi','Des effets mesurés dans de nombreuses études, souvent résumées par des méta-analyses.'],
 ['Mitigé, subjectif ou préliminaire','Des résultats qui varient d\'une étude à l\'autre, peu d\'études, ou une affaire de goût.'],
 ['Non prouvé','Aucune preuve sérieuse. Onde ne s\'en sert pas.']];
const SCI=[
 {g:0,n:'Pas de paroles',lv:'Solide',e:'Les mots entendus gênent la lecture et la mémoire de travail, même quand on n\'y prête pas attention.',r:[['Salamé et Baddeley, 1982','Disruption of short-term memory by unattended speech'],['Perham et Currie, 2014','Does listening to preferred music improve reading comprehension performance']]},
 {g:0,n:'Pauses régulières',lv:'Solide',e:'Les micro-pauses redonnent de l\'énergie et réduisent la fatigue ; une courte coupure relance l\'attention. Bouger pendant la pause aide davantage que rester assis.',r:[['Albulescu et al., 2022','Give me a break! A systematic review and meta-analysis on the efficacy of micro-breaks'],['Ariga et Lleras, 2011','Brief and rare mental breaks keep you focused']]},
 {g:0,n:'Micro-sieste et repos profond',lv:'Solide',e:'Une sieste de 10 à 20 minutes améliore la vigilance et les performances pendant une à trois heures, sans la lourdeur d\'une sieste plus longue. Le repos profond guidé (NSDR, yoga nidra) a été moins étudié, mais va dans le même sens pour la détente.',r:[['Brooks et Lack, 2006','A brief afternoon nap following nocturnal sleep restriction: which nap duration is most recuperative?'],['Dutheil et al., 2021','Effects of a short daytime nap on the cognitive performance: a systematic review and meta-analysis']]},
 {g:0,n:'Musique rythmée et effort',lv:'Solide',e:'Sur plus de cent études, la musique réduit un peu l\'effort ressenti, améliore l\'humeur et les performances physiques. L\'effet grandit quand on cale ses mouvements sur le tempo, et avec une musique qu\'on aime : les rythmes générés ici agissent surtout par la cadence.',r:[['Terry et al., 2020','Effects of music in exercise and sport: a meta-analytic review'],['Karageorghis et Priest, 2012','Music in the exercise domain: a review and synthesis']]},
 {g:0,n:'Musique modulée en bêta',lv:'Bonne',e:'Une pulsation rapide du volume (16 Hz) améliore l\'attention soutenue, surtout chez les personnes qui ont du mal à se concentrer. Études financées en partie par Brain.fm.',r:[['Woods et al., 2024','Rapid modulation in music supports attention in listeners with attentional difficulties']]},
 {g:0,n:'Noter ses pensées parasites',lv:'Bonne',e:'Une tâche en suspens continue d\'occuper l\'esprit. Noter ce qu\'on fera plus tard libère l\'attention pour la tâche en cours, et écrire ce qui tourne dans la tête soulage la mémoire de travail.',r:[['Masicampo et Baumeister, 2011','Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals'],['Klein et Boals, 2001','Expressive writing can increase working memory capacity']]},
 {g:0,n:'Juste 5 minutes pour démarrer',lv:'Bonne',e:'On repousse surtout les tâches qui paraissent pénibles ou floues. Rendre le premier pas tout petit, et décider précisément quand le faire, aide nettement à passer à l\'action. La « règle des 5 minutes » elle-même n\'a pas été testée telle quelle.',r:[['Steel, 2007','The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure'],['Gollwitzer et Sheeran, 2006','Implementation intentions and goal achievement: a meta-analysis of effects and processes']]},
 {g:0,n:'Bruit brun ou rose',lv:'Bonne',e:'Petit effet positif sur l\'attention chez les personnes avec TDAH ; pas d\'effet net chez les autres.',r:[['Söderlund et al., 2007','Listen to the noise: noise is beneficial for cognitive performance in ADHD'],['Nigg et al., 2024','Meta-analysis: effects of white and pink noise in attention-deficit/hyperactivity disorder']]},
 {g:0,n:'Respiration lente',lv:'Bonne',e:'Respirer autour de 6 fois par minute augmente la variabilité cardiaque et diminue le stress.',r:[['Lehrer et Gevirtz, 2014','Heart rate variability biofeedback: how and why does it work'],['Zaccaro et al., 2018','How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing']]},
 {g:0,n:'Méditation guidée',lv:'Bonne',e:'Les programmes de méditation réduisent un peu l\'anxiété et le stress. Une séance isolée détend sur le moment ; un effet durable demande une pratique régulière.',r:[['Goyal et al., 2014','Meditation programs for psychological stress and well-being: a systematic review and meta-analysis']]},
 {g:0,n:'Sons de nature',lv:'Bonne',e:'Écouter la nature restaure l\'attention et accélère la récupération après un stress.',r:[['Van Hedger et al., 2019','Of cricket chirps and car horns: the effect of nature sounds on cognitive performance'],['Alvarsson et al., 2010','Stress recovery during exposure to nature sound and environmental noise']]},
 {g:1,n:'Carillon de recentrage',lv:'Modérée',e:'L\'esprit vagabonde près de la moitié du temps. Un signal régulier qui invite à vérifier si l\'on est toujours sur sa tâche augmente le temps passé dessus, surtout dans des études avec des élèves qui ont du mal à se concentrer. Peu d\'études chez les adultes au travail.',r:[['Killingsworth et Gilbert, 2010','A wandering mind is an unhappy mind'],['Amato-Zech et al., 2006','Increasing on-task behavior in the classroom: extension of self-monitoring strategies']]},
 {g:1,n:'Bruit de fond modéré',lv:'Modérée',e:'Un niveau sonore moyen (environ 70 dB, un café) favorise la créativité ; plus fort, il la diminue.',r:[['Mehta, Zhu et Cheema, 2012','Is noise always bad? Exploring the effects of ambient noise on creative cognition']]},
 {g:1,n:'Battements binauraux et monauraux',lv:'Modérée',e:'Effets moyens sur la mémoire, l\'attention et l\'anxiété, mais résultats très variables d\'une étude à l\'autre. La version monaurale, qui marche sur enceintes, fait réagir le cerveau plus fortement que la binaurale.',r:[['Garcia-Argibay et al., 2019','Efficacy of binaural auditory beats in cognition, anxiety, and pain perception: a meta-analysis'],['Ingendoh et al., 2023','Binaural beats to entrain the brain? A systematic review of the effects of binaural beat stimulation on brain oscillatory activity'],['Schwarz et Taylor, 2005','Human auditory steady state responses to binaural and monaural beats']]},
 {g:1,n:'Brun, rose, vert ou violet',lv:'Mitigé',e:'Le bruit rose est le plus étudié, mais aucune couleur n\'est meilleure qu\'une autre pour tout le monde : c\'est surtout une question de confort. Les noms « vert » et « violet » viennent des applications, pas de la recherche. Le bruit violet, riche en aigus, se garde à volume bas ; le réglage Chaleur du mixeur adoucit tous les bruits.',r:[['Nigg et al., 2024','Meta-analysis: effects of white and pink noise in attention-deficit/hyperactivity disorder']]},
 {g:1,n:'Mouvement doux du son',lv:'Mitigé',e:'Certains trouvent un son qui bouge un peu plus vivant et moins lassant ; d\'autres le trouvent distrayant. Aucune étude ne montre d\'effet sur la concentration : c\'est une affaire de goût.',r:[]},
 {g:1,n:'Stimulation 40 Hz',lv:'Préliminaire',e:'Améliore la mémoire chez la souris ; les essais chez l\'humain commencent à peine.',r:[['Martorell et al., 2019','Multi-sensory gamma stimulation ameliorates Alzheimer\'s-associated pathology and improves cognition']]},
 {g:1,n:'Bruit rose et sommeil',lv:'Préliminaire',e:'Des sons synchronisés avec le sommeil profond renforcent la mémoire. Un bruit continu n\'a pas le même effet démontré, mais il masque les bruits qui réveillent.',r:[['Ngo et al., 2013','Auditory closed-loop stimulation of the sleep slow oscillation enhances memory']]},
 {g:2,n:'Fréquences « miracles » (432, 528, 963 Hz)',lv:'Non prouvé',e:'Ces fréquences dites « Solfeggio » ou « de guérison » n\'ont aucun effet démontré par rapport à l\'accord habituel à 440 Hz. L\'étude la plus citée est une petite étude pilote de 33 personnes, qui ne permet pas de conclure. Onde ne les utilise pas.',r:[['Calamassi et Pomponi, 2019','Music tuned to 440 Hz versus 432 Hz and the health effects: a double-blind cross-over pilot study']]}
];
const MODES={'25':[25,5],'50':[50,10],'90':[90,20],libre:null};
/* Fractionné : secondes d'effort et de récupération */
const HIIT={'30-15':[30,15],'45-15':[45,15],'20-10':[20,10]};
const INT={douce:.55,moyenne:1,forte:1.45};
