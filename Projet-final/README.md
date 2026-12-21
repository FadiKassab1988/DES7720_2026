# FOCUS · Essai sonore

Cette copie se lance indépendamment du jeu original. Sur Mac, double-cliquez sur **Lancer FOCUS.command** ou ouvrez le Terminal dans ce dossier et lancez `python3 serveur.py`. Gardez le Terminal ouvert pendant la partie.

Ouvrez le [mode souris](http://127.0.0.1:8078/?souris) ou le [mode caméra](http://127.0.0.1:8078/). Le jeu charge p5.js et les flux de nouvelles en ligne.

## Écouter et comparer

1. Cliquez sur **Activer le son** ou appuyez sur **S**. Un bref froissement confirme l’activation. Un clic ou une touche permet de démarrer le son dans le navigateur. [Conseils de Mozilla sur Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices#autoplay_policy).
2. Commencez une partie, puis restez dans le cadre. Écoutez de quel côté arrive chaque titre. Une photo déclenche un double déclic.
3. Portez votre regard vers deux coins. Les arrivées se rapprochent et deviennent plus audibles. Le retour au centre calme la pluie.
4. Le silence accompagne la question. Après le choix, deux notes montent pour une bonne réponse et descendent pour une erreur. Le son n’a aucun effet sur la note.
5. Pour comparer les sensations, utilisez **S** pendant la lecture. Le son est coupé par défaut à chaque nouvelle ouverture.

## Reprendre les sons dans le projet d’origine

Ces changements sont déjà intégrés dans cette copie. Pour les reporter ailleurs, voici les points de branchement.

1. Copiez [son.js](js/son.js) dans le dossier `js`. Dans `index.html`, ajoutez cette ligne avant celle qui charge `focus.js`.

   ```html
   <script src="js/son.js" defer></script>
   ```

2. Dans `index.html`, juste après la balise ouvrante `<main id="experience" …>`, placez le bouton.

   ```html
   <button id="son" aria-keyshortcuts="s" aria-pressed="false">Activer le son (S)</button>
   ```

   Copiez le bloc commençant au commentaire « Le son est facultatif » à la fin de [style.css](css/style.css) dans votre feuille de style.

3. Dans [focus.js](js/focus.js), ajoutez dans `ajouterPluie()`, juste après `images.push(image);`, l’appel suivant. Ce moment correspond à l’arrivée d’une vraie distraction, une seule fois.

   ```js
   sonFocus.chute(image.x / width, image.illustree, intensitePluie);
   ```

   Le premier paramètre place le son à gauche ou à droite. Le deuxième distingue une photo d’un titre. Le troisième règle la force du son en fonction du mouvement.

4. Dans `repondre()`, juste après `const juste = choix === palier.reponse;`, ajoutez la ligne suivante.

   ```js
   sonFocus.reponse(juste);
   ```

## Ajuster l’ambiance

Dans `js/son.js`, la constante `niveauSon` règle le volume général. Essayez `0.25` pour un rendu discret. Dans `chute()`, le délai de `0.11` seconde évite que les sons se superposent trop vite. Augmentez-le à `0.20` pour espacer les effets. Le code crée les sons avec Web Audio, sans micro ni fichiers audio externes.

Les cinq manchettes centrales sont fictives. Les distractions utilisent des flux de presse. La liste locale de villes incluse est un extrait adapté de [GeoNames](https://www.geonames.org/) sous [licence CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Les coordonnées du répertoire ont été arrondies et certains noms traduits en français.
