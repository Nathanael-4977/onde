# Onde

Sons de concentration générés en direct dans le navigateur (Web Audio), sans fichier audio ni serveur.

- **Playlists** : concentration profonde (dont nappes ambient et piano électrique), esprit agité (bruits brun, rose, vert, violet), mémoire, lecture (dont piano feutré), créativité, chill & lo-fi (6 morceaux : batterie feutrée et swinguée, Rhodes ou piano feutré, vinyle), chill pop & beats (6 morceaux pop, boom-bap, trap cloud et afro qui suivent une vraie forme couplet / refrain / pont), bruits de la nature, sport et énergie, méditation et NSDR, pause, détente du soir.
- **Minuteur** Pomodoro (25/5, 50/10, 90/20 ou libre), objectif de session et bilan, carillon de recentrage (toutes les 10, 15 ou 20 min).
- **Juste 5 minutes** : quand la motivation manque, 5 minutes sans pression ni objectif, puis on choisit de continuer ou non.
- **Pensées** : touche T (ou bouton « Pensées ») pour noter une pensée qui distrait sans quitter sa tâche. Les notes reviennent au bilan de fin de session et dans un journal (à traiter, copier, effacer).
- **Méditation et NSDR** : micro-siestes de 10, 15 ou 20 min et méditations de 5, 10 ou 15 min, écrites pour débuter : consignes concrètes et fréquentes, respirations guidées, rappels doux pendant le repos, réveil progressif. Voix française la plus naturelle de l'appareil (synthèse vocale du navigateur), ou guide visuel et bols sans voix.
- **Sport et énergie** : échauffement doux ou progressif (92 à 124 BPM), cardio, haute intensité, fractionné réglable (30/15, 45/15 ou Tabata 20/10, la musique change entre effort et récupération), gainage et retour au calme ; sans minuteur.
- **Pause active** : yeux (20-20-20), nuque, épaules, respiration (cohérence cardiaque, carré, 4-7-8)… Touche P pour respirer à tout moment.
- **Mixeur** : ajoute pluie, feu, vagues, café… par-dessus le son, enregistre tes mélanges. Bouton « Surprise » : 9 ambiances toutes prêtes (Cabane sous l'orage, Café pluvieux, Nuit près du feu…) avec leur paysage. Changement de son en fondu enchaîné de 2 s. Confort d'écoute : chaleur (adoucit les aigus des bruits) et mouvement doux (le vent, les vagues, les oiseaux glissent lentement d'une enceinte à l'autre).
- **Mode nuit** : son pour s'endormir qui baisse doucement (12 sons, dont tous les bruits de la nature), réveil progressif avec lever de soleil.
- **Paysages** : 23 décors peints, dont 6 nuits sombres pour un deuxième écran (sommets sous les étoiles, lac alpin, observatoire, vallée brumeuse, canyon sous le croissant, sapins sous la pluie). Bouton paysage en haut (touche B) : change le décor en fondu sans couper la musique. Sinon : un par playlist, au hasard, ou selon l'heure de la journée.
- **Écran de nuit** : mode Zen (seulement le paysage, le cadran et l'objectif), luminosité réglable, lumière chaude (toujours ou le soir), aura douce autour du cadran qui suit le tempo.
- **Mini-lecteur flottant** (Chrome et Edge sur ordinateur, touche W) : une petite fenêtre toujours au-dessus des autres avec le temps, le son en cours, lecture/pause, son suivant, muet et un champ pour noter une pensée. Le bouton n'apparaît pas sur les navigateurs qui ne le permettent pas.
- **Statistiques** : minutes par jour, heures de concentration, sons préférés, objectifs, mur des réalisations. Bouton pour les remettre à zéro (dans « Tes données »).
- **Tes données** : sauvegarde complète en .json (export, puis import en fusionnant ou en remplaçant), tableau des sessions en CSV.
- Installable (PWA), plein écran, fonctionne hors ligne.

Raccourcis : Espace lecture/pause, S démarrer vite, T noter une pensée, P pause active, M couper le son, N son suivant, F plein écran, Z mode Zen, ? afficher la liste des raccourcis (aussi le bouton « Raccourcis » en haut de l'écran), Échap fermer.

Tout reste dans le navigateur (localStorage) : aucune donnée n'est envoyée. La voix des séances guidées est celle de l'appareil.

## Fichiers

- `js/donnees.js` : playlists, ambiances, paysages par playlist, fiches de la science.
- `js/seances.js` : textes et déroulé des séances guidées.
- `js/sons.js` : moteur audio (Web Audio).
- `js/paysages.js` : paysages peints.
- `js/app.js` : minuteur, interface, statistiques. Petit bus d'événements (`hook` / `emit`) pour les modules suivants.
- `js/flottant.js` : mini-lecteur flottant (Document Picture-in-Picture).
- `js/pensees.js`, `js/voix.js`, `js/sauvegarde.js` : journal des pensées, voix et séances guidées, sauvegarde et mur des réalisations.

Le format de sauvegarde (`{app:'onde', format, exported, st}`) est versionné et pourra servir à une future synchronisation.

Site : https://nathanael-4977.github.io/onde/
