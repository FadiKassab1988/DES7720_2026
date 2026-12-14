# FOCUS · Option 2 · Le regard

Atelier 1 · DESS en design d’expériences interactives · UQAM

> Dans la première version, mes mains accélèrent la pluie. Dans la deuxième, j’agite une main pour commencer, puis je peux la poser. Au début, il y a juste une manchette. Quand je regarde ailleurs, d’autres titres, des boutons et des rubriques se mettent à tomber. Quand je reviens au texte, je recommence à marquer des points. Les captures déjà apparues continuent de tomber. L’écran garde une trace de mes moments de distraction.

## Démonstration en classe

1. Ouvrez le [mode caméra](http://127.0.0.1:8077/), autorisez la webcam et attendez la consigne. Agitez une main pour lancer le calibrage. Gardez la tête stable et suivez le point noir des yeux dans ses cinq positions.
2. Lisez la manchette d’un bord à l’autre. Elle reste en place tant que votre regard est à l’intérieur du cadre. Le fond passe du blanc au jaune vif en cinq secondes.
3. Regardez vers un coin de l’écran. Le fond revient au blanc en 0,4 seconde au maximum. La manchette glisse vers votre regard, les points cessent de monter et la pluie commence.
4. Faites quelques allers-retours entre deux coins opposés. Plus les yeux parcourent de distance en peu de temps hors du cadre, plus la pluie s’intensifie. Les captures arrivent plus vite, grossissent, s’inclinent et se chevauchent.
5. Revenez au texte. Le jaune revient, la manchette s’immobilise et les points reprennent. Les captures ralentissent, retrouvent leurs colonnes et continuent de tomber en boucle, à pleine opacité.
6. Appuyez sur **D** pour montrer au public le regard estimé, le nombre de captures et l’intensité du mouvement. À 0 %, la pluie déjà présente garde sa vitesse de base. En mode caméra, ce diagnostic affiche aussi un aperçu vidéo. Appuyez de nouveau sur **D** pour le masquer.

Pour faire la même démonstration [à la souris](http://127.0.0.1:8077/?souris), cliquez sur **Commencer** ou appuyez sur **Entrée**, puis placez le pointeur au centre de l’écran. Le pointeur simule le regard. Déplacez-le sans maintenir de bouton.

## Durée et note

Chaque niveau vaut **20 points**. Le jeu mesure le temps pendant lequel le regard se trouve sur la manchette. La caméra estime une direction et ne peut pas déterminer si le texte a été compris.

| Niveau | Durée | Temps sur la manchette pour 1 point |
| --- | --- | --- |
| 1 | 20 s | 1 s |
| 2 | 40 s | 2 s |
| 3 | 1 min | 3 s |
| 4 | 1 min 20 s | 4 s |
| 5 | 1 min 40 s | 5 s |

Le temps se cumule au fil des retours sur le texte. Au niveau 2, par exemple, 30 secondes de lecture sur 40 rapportent **15/20**. Le jeu compte les tranches complètes dans chaque niveau. Les cinq notes s’additionnent sur 100.

Les cinq niveaux durent 5 minutes au total. Une annonce de 3 secondes précède chaque niveau, hors chronomètre. Elle indique la durée et le barème à venir, ainsi que le résultat du niveau précédent. La pluie continue derrière les annonces.

## Comment le code fonctionne

Le jaune s’intensifie tant que je garde les yeux sur l’article. La pluie garde la trace de mes distractions passées.

Dans `compterTemps()`, la variable `intensiteFocus` augmente de 0 à 1 pendant la lecture et redescend rapidement dès que je regarde ailleurs. `dessinerFond()` la traduit en couleur avant que le jeu dessine les captures. Les constantes `monteeCouleur` et `retourBlanc` règlent les deux durées en secondes, indépendamment du score.

- Dans [main.js](js/main.js), `demarrerCamera()` demande à HandPose de reconnaître les mains uniquement à l’accueil. Après le geste de départ, FaceMesh suit les iris. La fonction `suivreRegard()` utilise les cinq repères du calibrage pour estimer une position à l’écran.
- Dans [exercice_3.js](js/exercice_3.js), `depassement()` mesure à quelle distance le regard dépasse les bords de la manchette. Une marge allant jusqu’à 12 pixels en mode caméra absorbe de petites imprécisions. Après 0,15 seconde à l’extérieur, `glisser()` déplace la manchette vers le regard.
- `mesurerMouvement()` cumule les distances parcourues par les yeux hors de la manchette, horizontalement et verticalement. Les petits tremblements sont ignorés et les déplacements anciens pèsent de moins en moins. L’intensité monte quand les écarts s’enchaînent et redescend quand le regard se pose.
- `compterTemps()` additionne le temps passé dans le cadre. À faible intensité, une sortie déclenche la première capture en 0,15 seconde environ, puis une autre toutes les 0,65 seconde. À pleine intensité, la cadence est multipliée par quatre. Selon le niveau, la limite passe de 4, 7, 10, 13 ou 16 captures au calme à 12, 13, 14, 15 ou 16 en mouvement rapide. Si la limite redescend, les captures présentes restent en jeu.
- `ajouterPluie()` choisit un titre, puis un bouton, puis tire au hasard parmi les autres captures. La manchette à lire garde sa place au premier plan. Aucune capture ne se répète à l’écran.
- `placerCapture()` répartit les images dans deux à quatre colonnes. Leur vitesse de chute peut tripler. `trajectoire()` les écarte de leur colonne, les agrandit et les incline en fonction du mouvement. `fairePleuvoir()` les replace en haut après leur sortie par le bas. Seule une nouvelle partie vide la pluie.

## Commandes

- **R** ou **Recommencer** relance le niveau 1 sur fond blanc, à zéro point. Le calibrage reste valable tant que la caméra est active.
- **Échap** ou **Arrêter** coupe la caméra et affiche la note obtenue.
- **Rejouer** lance une nouvelle partie. **Quitter** revient au titre avec la caméra coupée.
- **C** suspend le chronomètre pour refaire le calibrage pendant la lecture. **M** recharge le jeu dans l’autre mode.

La dernière position connue reste valide pendant 0,35 seconde pour tolérer un clignement. Si les yeux restent hors champ, la manchette s’immobilise et la pluie augmente. Après environ 12 secondes sans suivi, la partie s’arrête.

## Lancer cette version en local

Dans le dossier `projet_final_regard`, lancez le serveur avec Python 3.

```sh
python3 -m http.server 8077 --bind 127.0.0.1
```

Ouvrez ensuite [FOCUS · Le regard](http://127.0.0.1:8077/). La [première version](http://127.0.0.1:8076/) peut fonctionner en parallèle sur le port 8076 depuis le dossier `projet_final`.

Les 17 captures se trouvent dans `assets/images/`, de `01.png` à `17.png`. La police League Gothic est dans `assets/`. La page charge p5.js en ligne. Le mode caméra charge aussi ml5.js, HandPose et FaceMesh. Le navigateur analyse la vidéo localement, sans son ni enregistrement.
