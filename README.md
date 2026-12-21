# DES7720_2026
Dépôt pour le cours d'atelier d'expériences interactives 1

# VU OU LU · Option 2 · Le regard

Fadi Kassab · Atelier 1 · DESS en design d’expériences interactives · UQAM

> Je lis un court extrait dans un cadre fixe. Les nouvelles que j’ai choisies viennent distraire mon regard. Quand tout disparaît, que reste-t-il de ma lecture ?

[Journal de bord](#journal-de-bord) · [Maquette Figma](https://www.figma.com/design/j9mGNi6U0mGNHp96eXf2PA/Atelier-1---Projet-final?node-id=18-3) · [Lancer le jeu](#lancer-cette-version-en-local) · [Démonstration en classe](#démonstration-en-classe)

## Journal de bord

### 29 novembre 2026 — OVERLOAD, un jeu typographique

Au départ, je voulais créer un jeu typographique. Je me suis inspiré d’un geste que je fais presque sans y penser quand je lis un article en ligne. À peine la première phrase commencée, je dois déjà fermer une fenêtre publicitaire pour dégager le texte.

J’ai appelé le projet **OVERLOAD**. Dans ma [première maquette](https://www.figma.com/design/j9mGNi6U0mGNHp96eXf2PA/Atelier-1---Projet-final?node-id=1-2), je partais d’une grille inspirée du style typographique suisse, avec du noir sur du blanc et beaucoup d’espace vide. Jusqu’où pouvais-je défaire cette grille, en jouant uniquement sur la taille et la répétition des caractères, pour arriver à une composition presque baroque ?

### Premiers essais — Plus je repousse les lettres, plus il en tombe

J’ai utilisé p5.js pour animer une pluie de lettres, de chiffres et de signes de ponctuation. Avec HandPose, la webcam détectait mes mains. Plus je les agitais pour dégager l’écran, plus la pluie s’intensifiait. Pour retrouver un peu de calme, il fallait ralentir.

J’ai glissé mes premières captures de manchettes parmi les lettres. Je pouvais laisser passer une lettre sans hésiter. Par contre, dès que je lisais les premiers mots d’une manchette, j’avais envie de connaître la suite. **Et si le but du jeu était de réussir à finir sa lecture ?**

### D’OVERLOAD à FOCUS — Suivre une seule manchette

J’ai renommé le jeu **FOCUS**. Le joueur devait suivre une manchette des yeux pendant que ses mains accéléraient la chute des autres. Dans Figma, j’ai placé le chronomètre à gauche, les cinq points de progression au centre et la note à droite. J’ai aussi dû préciser comment commencer. À l’écran, les deux consignes ressemblaient à des boutons, comme s’il fallait choisir entre fixer l’article et bouger les mains.

Au début, la manchette suivait mes yeux. Mais pour lire, il faut justement bouger les yeux ! Si le texte suit chaque déplacement, je passe mon temps à le rattraper. J’ai donc utilisé toute la largeur et la hauteur de la manchette comme zone de lecture. Elle se déplaçait seulement quand mon regard dépassait un bord.

### Deuxième version — Laisser une trace du regard

Je me suis demandé ce qui se passerait si le simple fait de regarder ailleurs suffisait à encombrer l’écran. J’ai conservé la première version et créé une deuxième option où la main servait uniquement à lancer la partie. Après avoir suivi cinq points de calibrage, je pouvais commencer à lire. Dès que mon regard quittait le cadre, la pluie commençait.

J’ai remplacé les caractères isolés par une série de 17 captures. Je tenais à ce que les manchettes restent visibles quand je revenais au centre. Elles s’arrêtaient au bas de l’écran, se chevauchaient et finissaient par former une texture typographique. À la fin du niveau, tout le collage glissait vers le bas pour libérer la page suivante.

J’ai aussi expérimenté avec la couleur. Plus je restais dans le cadre, plus le fond devenait jaune. Au premier écart, il revenait au blanc.

| Première version de FOCUS | Essai avec le fond jaune |
| --- | --- |
| ![Les deux consignes de départ demandent de fixer l’article et de bouger les mains.](docs/journal/consignes.png) | ![Une manchette entourée de jaune pendant que les points s’accumulent.](docs/journal/fond-jaune.png) |

### 13 décembre 2026 — Les commentaires reçus

On m’a fait remarquer que le jaune faisait mal aux yeux et que les mêmes captures revenaient trop souvent dans les collages. On m’a aussi proposé de faire passer les nouvelles **devant** la manchette à lire. Jusqu’ici, je lui avais réservé la meilleure place à l’écran. En la protégeant autant, j’enlevais une partie de la difficulté que je cherchais à créer.

Un commentaire m’a particulièrement fait réfléchir. **Comment savoir si la personne a vraiment lu la manchette ?** Je donnais des points pour le temps passé dans le cadre. Je pouvais très bien regarder le coin de ce cadre jusqu’à la fin du décompte et obtenir une excellente note.

### 15 décembre 2026 — Le jeu ne fonctionne pas comme je l’avais imaginé

J’ai remis le fond et la manchette en blanc. Pour varier les collages, j’ai commencé à remplacer mes captures par des nouvelles récupérées en ligne. J’ai d’abord exploré les manchettes de Radio-Canada, puis élargi la recherche à plusieurs médias en fonction de la ville et des sujets choisis par le joueur.

Je n’étais toujours pas satisfait du jeu. J’ai pris du recul et repensé à l’écran de sélection. La friction qui m’intéressait le plus commençait peut-être avant même la première chute.

Si je coche « Culture » parce que j’ai envie de sortir à Montréal, comment ignorer la manchette qui annonce un festival près de chez moi ? J’ai moi-même demandé à la voir. **Je deviens en quelque sorte le créateur de ma propre distraction.**

J’ai reformulé ma problématique autour de cette contradiction.

> Comment maintenir notre attention sur une information lorsque plusieurs autres, tout aussi susceptibles de nous intéresser, sollicitent simultanément notre regard ?

### Reprise du projet — Qu’est-ce que j’ai retenu ?

J’ai gardé le collage, le suivi du regard et les deux polices de ma maquette, League Gothic et PP Neue Montreal Mono. Le changement le plus important arrive une fois l’écran vide. À la fin de chaque niveau, une question porte sur un détail de la manchette qui vient de disparaître.

Au premier niveau, on lit la manchette fictive « À Montréal, les transports en commun seront gratuits tous les dimanches de juillet ». Quinze secondes plus tard, la question apparaît. **Quel jour pourra-t-on voyager gratuitement ?** Je peux très bien me souvenir que le transport est gratuit à Montréal et hésiter entre samedi et dimanche. C’est ce petit moment d’hésitation que je veux provoquer.

| Pendant les 15 secondes de lecture | Une fois le collage disparu |
| --- | --- |
| ![Des photos et des titres en noir et blanc recouvrent en partie la manchette fictive sur les transports à Montréal.](docs/journal/lecture.png) | ![La première question propose quatre jours de la semaine, sans montrer la manchette.](docs/journal/question.png) |

J’ai écrit cinq manchettes fictives pour que chaque question ait une réponse précise dans le texte. Pour les distractions, j’ai gardé l’API qui va chercher des titres dans les fils d’actualité. J’y ai ajouté les photos des articles quand elles sont disponibles. Même en noir et blanc, un visage au milieu de tous ces mots peut attirer le regard.

Chaque bonne réponse vaut 20 points. Le [bilan à 60/100](docs/journal/bilan.png) montre trois bonnes réponses sur cinq et l’un des trois visages de mon fichier SVG. Les écarts du regard apparaissent à part. Je peux donc avoir regardé ailleurs plusieurs fois et quand même obtenir 100/100. À l’inverse, je peux avoir fixé la manchette pendant toute la lecture et me tromper de jour.

### 21 décembre 2026 — Où j’en suis

Aujourd’hui, la manchette reste fixe au centre. J’ai raccourci les lectures à 15, 20 ou 25 secondes selon le niveau. J’ai aussi réintroduit une pluie légère dès le départ. Si rien ne bouge tant que je lis, qu’est-ce qui pourrait me donner envie de regarder ailleurs ?

Quand une autre nouvelle attire mon regard, elle grossit et d’autres titres tombent plus vite. Quand je reviens au centre, la pluie ralentit. Le collage garde donc une trace à la fois du temps qui passe et de mes écarts.

J’ai d’abord exploré le son dans une version séparée, puis je l’ai intégré au jeu. Le joueur peut l’activer ou le couper avec le haut-parleur en haut à droite. Dans cet [extrait de dix secondes](docs/journal/essai-sonore.wav), on entend le papier se froisser du côté où tombe le texte et un déclic pour les photos. Quand la question arrive, le silence revient. Un bruit à gauche suffirait-il à me faire regarder à gauche, même si je sais que je dois continuer à lire au centre ?

### Dernier essai — Est-ce que j’ai lu plus loin que le titre ?

Lire une seule manchette me semblait trop facile. J’ai écrit cinq brèves un peu absurdes. Le titre annonce par exemple qu’un canard a pris le bus. Pour savoir qui l’a fait descendre, il faut aller jusqu’à la dernière phrase. Comme le jeu choisit entre trois questions à la fin du niveau, je ne sais jamais à l’avance si je dois retenir un lieu, un personnage ou ce qui s’est passé.

J’ai aussi voulu que le jeu réagisse avec humour à ma curiosité. Si je regarde une photo de trop près, elle fait un bond, m’interpelle et peut en attirer d’autres. Quand je reviens au texte, le collage glisse sous la dernière ligne. Je peux reprendre ma lecture, mais j’ai perdu du temps.

Pour le prochain essai en classe, j’aimerais comparer deux manches de difficulté semblable, l’une avec le son et l’autre sans. Je changerais la manchette entre les deux pour éviter qu’on se souvienne déjà de la réponse. Avant de montrer le bilan, je poserais une dernière question au joueur. **De quelle autre nouvelle te souviens-tu ?** Peut-être que la manchette qu’il racontera le mieux sera justement celle qu’il devait ignorer.

---

## Lancer cette version en local

Sur Mac, double-cliquez sur **Lancer FOCUS.command** et laissez le Terminal ouvert pendant la partie. Vous pouvez aussi exécuter cette commande depuis le dossier `projet_final_regard` avec Python 3.9 ou plus récent.

```sh
python3 serveur.py
```

Ouvrez [VU OU LU · Le regard](http://127.0.0.1:8077/) ou [la version souris](http://127.0.0.1:8077/?souris). Pour fermer le serveur, utilisez **Ctrl+C** dans le Terminal. Un simple serveur de fichiers ne fournit pas l’API de recherche. La [première version](http://127.0.0.1:8076/) peut fonctionner en parallèle depuis le dossier `projet_final`.

## Démonstration en classe

1. Ouvrez [VU OU LU](http://127.0.0.1:8077/) et cliquez sur **Types d’articles à choisir ↗**. Écrivez par exemple **Montréal**, ou essayez **Me localiser**. Cliquez sur **Tout décocher**, cochez **Culture** et **Sports**, puis validez. L’accueil affiche le nombre de titres et de sources. Survolez cette ligne pour lire les noms des médias.
2. Cliquez sur **Commencer!** et autorisez la caméra. Une fois la caméra activée, agitez une main pour lancer le calibrage. Suivez les cinq points de calibrage en gardant la tête stable. Vous pouvez ensuite poser les mains.
3. Le point de calibrage reste quatre secondes au centre, puis trois secondes dans chacune des quatre directions. Le jeu annonce ensuite la durée de lecture de chaque niveau. À la fin du décompte, le logo sort par le haut de l’écran et la lecture commence.
4. Lisez le titre et l’extrait au centre. Dès le premier niveau, des nouvelles et des photos tombent devant le cadre blanc. Regardez un titre en périphérie. Il grossit, tremble et peut déclencher deux autres chutes. Revenez au centre pour ralentir les arrivées. Le collage reste au sol.
5. À la fin du temps de lecture, tout sort par le bas. Répondez à la question en cliquant sur un des quatre choix ou avec les touches **1 à 4**. Prenez le temps nécessaire.
6. La correction montre la réponse attendue, la phrase qui la justifie ou une explication, et la note sur 20. Cliquez sur le bouton du niveau suivant ou appuyez sur **Entrée**. Après la cinquième question, choisissez **Voir mon bilan**.
7. Le bilan donne la note sur 100, les points de chaque niveau et les observations sur le regard. Vous pouvez rejouer ou quitter.

Pour jouer [à la souris](http://127.0.0.1:8077/?souris), choisissez vos sujets, puis cliquez sur **Commencer** ou appuyez sur **Entrée**. Le pointeur simule le regard, sans maintenir de bouton.

## D’où viennent les titres ?

Les **cinq extraits à lire sont fictifs** et portent cette mention. Chaque brève de [niveaux.js](js/niveaux.js) a trois questions possibles. Le jeu en tire une par niveau, puis mélange ses quatre choix. Si on rejoue sans recharger la page, les trois questions de chaque niveau passent une fois avant un nouveau tirage.

Seules les distractions viennent du fil d’actualité. Le jeu utilise une petite API locale en Python, sans clé ni compte. Pour voir la réponse brute, ouvrez [un exemple pour les sports à Montréal](http://127.0.0.1:8077/api/manchettes?ville=Montr%C3%A9al&sujet=sports). L’API interroge les flux RSS de [Google Actualités](https://news.google.com/), qui regroupent plusieurs publications. Ces flux peuvent changer ou devenir temporairement indisponibles.

- Le lieu est facultatif. Effacer le champ rétablit le fil général. Pour préciser une ville qui a des homonymes, ajoutez une région après une virgule, par exemple **Laval, Québec**.
- La recherche utilise les mots-clés de chaque rubrique choisie et demande les actualités des 30 derniers jours. Quand les huit sujets sont cochés, le jeu demande un seul fil général. Le serveur réutilise ses réponses par périodes de dix minutes.
- Un titre local doit mentionner le lieu avant la virgule, sans tenir compte des accents. Ce filtre peut manquer des titres qui parlent seulement d’un quartier ou retenir une ville homonyme. Le média peut venir de toute région.
- Le jeu retire les doublons. À partir de six titres locaux, les manchettes sans photo viennent de cette sélection. En dessous de six, le jeu peut intégrer des nouvelles des mêmes rubriques sans contrainte de lieu. L’accueil indique cet élargissement.
- Le jeu tente d’afficher une photo dès la première chute, puis une fois sur deux et plus souvent encore en pleine rafale. La photo reste associée à son titre et à son média. Le serveur tire au hasard les articles illustrés des rubriques choisies et privilégie le lieu demandé. Certaines photos peuvent venir d’autres régions. Le navigateur charge les images directement chez les éditeurs, sans les ajouter au dossier `assets`. En cas d’échec, la pluie de texte continue.
- Si le fil est trop court, le serveur consulte aussi [La Presse](https://www.lapresse.ca/actualites/rss) et [Le Monde](https://www.lemonde.fr/rss_full.xml). En cas de panne, le navigateur peut reprendre la sélection en mémoire ou consulter directement [Radio-Canada](https://ici.radio-canada.ca/info/rss/culture/en-continu) et [franceinfo](https://www.franceinfo.fr/culture.rss). Les exemples inventés de dernier recours portent la mention **Démo**.

## Localisation et confidentialité

**Me localiser** demande l’autorisation du navigateur. VU OU LU compare la position aux villes du fichier local [villes.tsv](assets/villes.tsv) et suggère la plus proche dans un rayon approximatif de 50 km. Cette proposition est modifiable. La saisie manuelle fonctionne même si la permission est refusée.

VU OU LU ne transmet ni la position GPS ni les images de la caméra au serveur. Le nom de lieu validé, l’édition francophone et les mots-clés servent à la recherche sur Google Actualités. L’édition est canadienne par défaut. La détection peut aussi choisir la France, la Belgique ou la Suisse. Les préférences et le dernier fil sont conservés dans l’onglet avec `sessionStorage`, ce qui permet de changer de mode avec **M**.

Le répertoire des villes est un extrait adapté de [GeoNames, cities5000](https://download.geonames.org/export/dump/readme.txt), sous [licence CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Le fichier conserve une sélection de localités, les codes pays et les coordonnées arrondies. Certains noms sont traduits en français.

## La friction à expliquer en classe

« Je choisis les sujets qui m’intéressent avant de commencer. Ces mêmes sujets vont ensuite me distraire. Dès que mon regard quitte l’extrait central, j’ajoute du bruit à l’écran. Je vois la trace de mes écarts dans le collage, puis je vérifie ce que j’ai retenu quand tout disparaît. »

## Durée et note

| Niveau | Lecture | Extrait fictif | Distractions |
| --- | --- | --- | --- |
| 1 | 15 s | Un canard prend le bus | Pluie légère |
| 2 | 15 s | Concerts de minuit à Sherbrooke | Pluie plus rapide en périphérie |
| 3 | 20 s | Un film à dormir debout | Pluie régulière |
| 4 | 20 s | La course la plus lente de Québec | Superpositions plus fréquentes |
| 5 | 25 s | Un chef-d’œuvre disparaît deux fois | Pluie la plus dense |

Les cinq lectures durent **1 min 35 s** au total. Le décompte de trois secondes, l’éjection de 0,9 seconde, les questions et les corrections sont hors chronomètre.

Chaque bonne réponse rapporte **20 points**. Une erreur rapporte **0 point**. Trois bonnes réponses donnent **60/100**. Chaque réponse est définitive. En cas d’arrêt anticipé, seules les réponses données sont comptées.

Le bilan indique aussi le nombre de sorties du cadre d’au moins 0,15 seconde, le temps cumulé de ces sorties et le nombre de manchettes lancées. Ces données n’influencent pas la note. La caméra estime la direction du regard. Les questions portent sur les détails retenus.

## Comment le code fonctionne

- [niveaux.js](js/niveaux.js) contient cinq brèves et quinze questions. Les paramètres de pluie règlent le délai entre deux titres, la limite en vol et la vitesse.
- [focus.js](js/focus.js) gère les lectures, la pluie, le collage et les points. `compterTemps()` fait avancer le chronomètre et augmente la pluie pendant un écart. `animerPluie()` agrandit la manchette regardée. `animerEjection()` libère l’écran avant `poserQuestion()`. Seule la fonction `repondre()` accorde des points.
- [main.js](js/main.js) coordonne les écrans et les commandes. HandPose détecte le geste initial. FaceMesh estime la direction des yeux à partir des cinq repères de calibrage. La boucle `draw()` affiche l’extrait derrière les distractions animées.
- [manchettes.js](js/manchettes.js) gère le formulaire, la recherche de ville et le chargement des distractions avec `fetch()`. La fonction `composerTitre()` compose le texte en noir et blanc dans un canevas en mémoire.
- [son.js](js/son.js) utilise l’API Web Audio pour synthétiser le froissement du papier, le déclic des photos et les deux notes de la correction. Les sons des chutes suivent la position des manchettes de gauche à droite.
- [photos.js](js/photos.js) prépare jusqu’à huit photos en mémoire pour éviter d’interrompre l’animation.
- [serveur.py](serveur.py) sert les fichiers du jeu et fournit les données de l’API locale via `/api/manchettes` et `/api/photos`. Il lit les liens d’images fournis par les éditeurs dans les [flux RSS](https://www.rssboard.org/rss-specification) et les [balises Media RSS](https://www.rssboard.org/media-rss).

## Commandes

- **S** ou le haut-parleur en haut à droite active ou coupe les effets sonores. Le jeu démarre en silence.
- **1 à 4** ou un clic valide une réponse. **Entrée** permet de continuer après la correction.
- **D** affiche le regard estimé, le nombre de titres en vol et au sol, l’intensité et un aperçu vidéo en mode caméra.
- **R** ou **Recommencer** relance le niveau 1 sur fond blanc, à zéro point. Le calibrage reste valable tant que la caméra est active.
- **Échap** ou **Arrêter** coupe la caméra et affiche la note obtenue.
- **Rejouer** lance une nouvelle partie. **Quitter** revient au titre avec la caméra coupée.
- **C** suspend le chronomètre pour refaire le calibrage pendant la lecture. **M** recharge le jeu dans l’autre mode.

La dernière position connue reste valide pendant 0,35 seconde pour tolérer un clignement. Une perte du suivi ne compte pas comme un écart. Après environ 12 secondes sans suivi en lecture ou en calibrage, la partie s’arrête. Les questions et les corrections restent affichées jusqu’à une action du joueur.

## Dépendances

Le logo animé utilise les éléments SVG de `assets/logo/` et les animations de [accueil.css](css/accueil.css). Space Grotesk se trouve dans `fonts/` et League Gothic dans `assets/`. La page charge p5.js en ligne. Le mode caméra charge aussi ml5.js, HandPose et FaceMesh. Le navigateur analyse la vidéo localement, sans utiliser le micro ni enregistrer la vidéo.
