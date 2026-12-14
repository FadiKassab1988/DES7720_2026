// FOCUS — Atelier d’expériences interactives 1 — Fadi Kassab

const pasDuree = 20;
const dureeInterlude = 3;
const pointsParNiveau = 20;
const delaiSortie = 0.15; // Tolérer une brève sortie en bout de ligne.
const intervallePluie = 0.65;
const monteeCouleur = 5; // Secondes de lecture pour atteindre la couleur maximale.
const retourBlanc = 0.4;
const niveaux = [
    // Les numéros renvoient aux fichiers PNG du dossier assets/images.
    { article: 2, images: 4,  rafale: 12, rythme: 0.70 },
    { article: 6, images: 7,  rafale: 13, rythme: 0.85 },
    { article: 1, images: 10, rafale: 14, rythme: 1.00 },
    { article: 2, images: 13, rafale: 15, rythme: 1.15 },
    { article: 6, images: 16, rafale: 16, rythme: 1.35 }
];

let niveau = 1;
let tempsJoue = 0;
let debutNiveau = 0;
let niveauAnnonce = 1;
let tempsValide = 0;
let tempsValideNiveau = 0;
const tempsNiveauxTermines = [];
let pauseRestante = 0;
let noteNiveau = 0;
let note = 0;
let intensiteFocus = 0;
let consigne = "";
const tempsAffiche = document.getElementById("temps");
const noteAffichee = document.getElementById("note");

// 20, 40, 60, 80 puis 100 secondes. Chaque niveau vaut toujours 20 points.
function dureeNiveau(numero) {
    return pasDuree * numero;
}

function secondesParPoint(numero) {
    return dureeNiveau(numero) / pointsParNiveau;
}

function texteDuree(secondes) {
    const minutes = Math.floor(secondes / 60);
    const reste = secondes % 60;
    if (!minutes) return reste + " s";
    return minutes + " min" + (reste ? " " + reste + " s" : "");
}

function afficherNiveau(numero) {
    document.getElementById("libelle-niveau").textContent = "Niveau " + numero;
    // Le premier point est déjà rempli dans l’illustration Figma.
    document.querySelectorAll(".points i").forEach((point, index) => {
        point.classList.toggle("atteint", index + 2 <= numero);
    });
}

function nouvellePartie() {
    niveau = 1;
    tempsNiveauxTermines.length = 0;
    debutNiveau = tempsJoue = tempsValide = tempsValideNiveau = 0;
    note = noteNiveau = pauseRestante = 0;
    consigne = "";
    afficherNiveau(niveau);
    afficherTemps(dureeNiveau(niveau));
    noteAffichee.textContent = "Note 0/100";
    preparerManchettes();
    reinitialiser();
}

// Les fractions de seconde se cumulent dans un même niveau.
// Corriger les petites erreurs d’arrondi à la limite d’une seconde.
function secondesEntieres(temps) {
    return Math.floor(temps + 1e-8);
}

function pointsPour(temps, numero) {
    return Math.floor(secondesEntieres(temps) / secondesParPoint(numero));
}

function afficherBilan() {
    const scores = document.getElementById("scores");
    scores.replaceChildren();
    const tempsParNiveau = [...tempsNiveauxTermines, tempsValideNiveau];
    tempsParNiveau.forEach((temps, index) => {
        const ligne = document.createElement("li");
        const titre = document.createElement("span");
        const duree = document.createElement("span");
        const points = document.createElement("strong");
        titre.textContent = "Niveau " + (index + 1);
        duree.textContent = secondesEntieres(temps) + "/" + dureeNiveau(index + 1) + " s";
        points.textContent = pointsPour(temps, index + 1) + "/" + pointsParNiveau;
        ligne.append(titre, duree, points);
        scores.append(ligne);
    });
    document.getElementById("resume").textContent =
        "Temps de focus sur la durée du niveau · 20 points par niveau";
}

function afficherTemps(restant) {
    // Minutes, secondes et centièmes, y compris pour les niveaux de plus d’une minute.
    const centiemes = Math.ceil(Math.max(0, restant) * 100);
    const minutes = Math.floor(centiemes / 6000);
    const s = String(Math.floor(centiemes / 100) % 60).padStart(2, "0");
    const cs = String(centiemes % 100).padStart(2, "0");
    tempsAffiche.textContent = minutes + ":" + s + ":" + cs;
}

// Le même cadre sert à la lecture et au calcul des points.
// Dans le cadre, le dépassement vaut zéro sur les deux axes.
function depassement(regard) {
    const dx = (regard.x + 1) * width / 2 - lecture.x;
    const dy = (regard.y + 1) * height / 2 - lecture.y;
    const demiLargeur = lecture.largeur / 2;
    const demiHauteur = (lecture.hauteur + lecture.bande) / 2;
    return {
        x: dx - constrain(dx, -demiLargeur, demiLargeur),
        y: dy - constrain(dy, -demiHauteur, demiHauteur)
    };
}

function surArticle(regard) {
    const ecart = depassement(regard);
    return abs(ecart.x) <= lecture.tolerance && abs(ecart.y) <= lecture.tolerance;
}

// Adoucir les deux extrémités du fondu entre le blanc et le jaune vif (#FFEB00).
// Seul le fond du canevas change de couleur, avant le dessin des captures.
function dessinerFond() {
    const t = intensiteFocus;
    const progression = t * t * (3 - 2 * t);
    background(255, lerp(255, 235, progression), lerp(255, 0, progression));
}

function compterTemps(secondes, regard) {
    const finNiveau = debutNiveau + dureeNiveau(niveau);
    const intervalle = min(secondes, finNiveau - tempsJoue);
    tempsJoue += intervalle;

    // Retrouver le texte rapporte des points et arrête les nouveaux ajouts.
    // Tout ce qui est déjà tombé continue de circuler.
    const dansCadre = regard && surArticle(regard);
    mesurerMouvement(intervalle, regard, dansCadre);
    // La couleur réagit au regard actuel. Les points déjà gagnés restent acquis.
    const variation = dansCadre ? intervalle / monteeCouleur : -intervalle / retourBlanc;
    intensiteFocus = constrain(intensiteFocus + variation, 0, 1);
    if (dansCadre) {
        consigne = "FOCUS MAINTENU";
        tempsValide += intervalle;
        tempsValideNiveau += intervalle;
        attentePluie = delaiSortie;
    } else {
        consigne = regard || modeSouris ? "FIXEZ L’ARTICLE" : "YEUX HORS CHAMP";
        // Un écart isolé garde le délai de lecture. Des écarts répétés le raccourcissent.
        attentePluie -= intervalle * (1 + 3 * intensitePluie ** 2);
        if (attentePluie <= 0) {
            ajouterPluie();
            attentePluie = intervallePluie;
        }
    }
    // Chaque niveau vaut 20 points. Les cinq notes s’additionnent sur 100.
    const points = pointsPour(tempsValideNiveau, niveau);
    if (noteNiveau !== points) {
        note += points - noteNiveau;
        noteNiveau = points;
        noteAffichee.textContent = "Note " + note + "/100";
    }

    afficherTemps(finNiveau - tempsJoue);
    if (tempsJoue < finNiveau) return;
    if (niveau === niveaux.length) return terminerPartie(true);

    annoncerNiveau(niveau + 1);
}

// Le premier départ et les quatre transitions sont hors chronomètre.
function annoncerNiveau(numero) {
    niveauAnnonce = numero;
    afficherNiveau(numero);
    pauseRestante = dureeInterlude;
    document.getElementById("rappel-niveau").hidden = numero === 1;
    if (numero > 1) {
        document.getElementById("niveau-termine").textContent = "Niveau " + niveau + " terminé";
        document.getElementById("note-niveau").textContent = noteNiveau + "/" + pointsParNiveau;
        document.getElementById("detail-niveau").textContent =
            secondesEntieres(tempsValideNiveau) + " s de focus sur " + dureeNiveau(niveau) + " s";
    }
    document.getElementById("prochain-niveau").textContent = "Niveau " + numero;
    document.getElementById("duree-annoncee").textContent = texteDuree(dureeNiveau(numero));
    document.getElementById("valeur-point").textContent =
        secondesParPoint(numero) + " s de focus = 1 point";
    afficherDecompte();
    changerPhase("interlude");
}

function afficherDecompte() {
    document.getElementById("decompte").textContent = "Départ dans " + Math.ceil(pauseRestante) + " s";
}

function attendreNiveauSuivant(secondes) {
    const avant = Math.ceil(pauseRestante);
    pauseRestante -= secondes;
    if (pauseRestante > 0) {
        if (Math.ceil(pauseRestante) !== avant) afficherDecompte();
        return;
    }
    if (niveauAnnonce === 1) return commencerLecture();
    tempsNiveauxTermines.push(tempsValideNiveau);
    niveau = niveauAnnonce;
    debutNiveau = tempsJoue;
    noteNiveau = tempsValideNiveau = 0;
    attentePluie = delaiSortie;
    consigne = "";
    afficherTemps(dureeNiveau(niveau));
    const precedent = article;
    preparerManchettes();
    lecture.x = width / 2;
    lecture.y = height / 2;
    placerArticle(false);

    // Si la prochaine manchette tombe déjà, échanger les deux captures.
    const doublon = images.find(image => image.photo === article);
    if (doublon) {
        doublon.photo = precedent;
        redimensionnerPluie(height);
    }
    commencerLecture();
}

const manchettes = Array.from(document.querySelectorAll("#manchettes img"));
const images = [];
let article;
let lecture;
let attentePluie = delaiSortie;
let regardPrecedent = null;
let mouvement = 0;
let intensitePluie = 0;
let vent = 0;

// Une traversée de l'écran vaut 1. Les déplacements rapprochés se cumulent.
// Dans le cadre de lecture, on peut suivre une ligne sans nourrir la pluie.
function mesurerMouvement(dt, position, dansCadre) {
    mouvement *= exp(-dt / 1.5);
    if (!position || dansCadre || !regardPrecedent) {
        regardPrecedent = position ? { ...position } : null;
    } else {
        const dx = position.x - regardPrecedent.x;
        const dy = position.y - regardPrecedent.y;
        const distance = Math.hypot(dx, dy) / 2;
        // Garder le même repère tant que l'écart ressemble à un tremblement.
        if (distance > (modeSouris ? 0.008 : 0.035)) {
            mouvement = min(1.15, mouvement + 0.72 * distance);
            regardPrecedent = { ...position };
        }
    }
    // Accélérer en douceur et orienter la chute vers le côté regardé.
    const cible = constrain((mouvement - 0.12) / 0.98, 0, 1);
    intensitePluie = lerp(intensitePluie, cible, 1 - exp(-dt / 0.18));
    const direction = position && !dansCadre ? position.x : 0;
    vent = lerp(vent, direction, 1 - exp(-dt / 0.32));
}

function preparerManchettes() {
    const choisie = manchettes[niveaux[niveau - 1].article - 1];
    article = choisie?.naturalWidth ? choisie : manchettes.find(photo => photo.naturalWidth);
}

function reinitialiser() {
    images.length = 0;
    mouvement = intensitePluie = vent = 0;
    regardPrecedent = null;
    attentePluie = delaiSortie;
    placerArticle(true);
}

function placerArticle(chute) {
    if (!article) return;

    const rapport = article.naturalHeight / article.naturalWidth;
    const largeur = min(width * 0.8, max(440, width * 0.43), height * 0.52 / rapport);
    const hauteur = largeur * rapport;
    const bande = width < 600 ? 22 : 28;
    const x = chute ? width / 2 : constrain(lecture.x, largeur / 2 + 5, width - largeur / 2 - 5);
    const bord = (hauteur + bande) / 2 + 5;
    const y = chute ? -hauteur : constrain(lecture.y, bord, height - bord);
    lecture = {
        largeur, hauteur, bande, x, y,
        tolerance: modeSouris ? 0.5 : min(12, min(width, height) * 0.02),
        tempsDehors: { x: 0, y: 0 },
        age: chute ? 0 : 1
    };
}


// Les grands mouvements permettent une pluie dense dès le premier niveau.
// Si l'intensité baisse, aucune des captures déjà tombées n'est retirée.
function ajouterPluie() {
    const palier = niveaux[niveau - 1];
    const limite = round(lerp(palier.images, palier.rafale, intensitePluie));
    if (images.length >= limite) return;
    const libres = manchettes.filter(photo =>
        photo.naturalWidth && photo !== article && !images.some(image => image.photo === photo)
    );
    if (!libres.length) return;

    // D'abord un titre, puis un bouton. Ensuite, toutes les captures sont possibles.
    const type = ["titre", "bouton"][images.length];
    const choix = type ? libres.filter(photo => photo.dataset.type === type) : libres;
    const image = {
        photo: random(choix.length ? choix : libres),
        ordre: images.length,
        alignement: random(0.1, 0.9)
    };
    placerCapture(image);
    relancerEnHaut(image);
    images.push(image);
}

// FOCUS — une seule manchette horizontale, toujours au premier plan.

function glisser(axe, ecart, taille, limite, dt) {
    const f = lecture;
    const sens = Math.sign(ecart);
    const delai = delaiSortie;
    const distance = abs(ecart);
    // Une sortie brève en fin de ligne ou un changement de direction ne déplace rien.
    if (Math.sign(f.tempsDehors[axe]) !== sens) f.tempsDehors[axe] = 0;
    const enMouvement = abs(f.tempsDehors[axe]) >= delai;
    if (distance <= (enMouvement ? 0.5 : f.tolerance)) {
        f.tempsDehors[axe] = 0;
        return;
    }
    f.tempsDehors[axe] += sens * dt;
    if (abs(f.tempsDehors[axe]) < delai) return;

    // Ralentir à l’approche du regard. S’arrêter dès que le bord le rejoint.
    const pas = min(distance, (distance + 20) * (1 - exp(-dt / 0.24)), limite * dt * 0.5);
    const bord = taille / 2 + min(24, min(width, height) * 0.025);
    f[axe] = constrain(f[axe] + sens * pas, bord, limite - bord);
}

function suivreLecture(dt, regard) {
    const f = lecture;
    const bande = f.bande;

    // La manchette tombe au centre avant de répondre aux yeux.
    if (f.age < 0.9) {
        f.age = min(0.9, f.age + dt);
        const chute = 1 - (1 - f.age / 0.9) ** 2;
        f.y = lerp(-f.hauteur, height / 2, chute);
    } else {
        // Une perte du suivi immobilise l’article. Chaque axe réagit séparément.
        const ecart = regard ? depassement(regard) : { x: 0, y: 0 };
        glisser("x", ecart.x, f.largeur, width, dt);
        glisser("y", ecart.y, f.hauteur + bande, height, dt);
    }

    const ctx = drawingContext;
    ctx.save();
    ctx.translate(round(f.x - f.largeur / 2), round(f.y - (f.hauteur + bande) / 2));
    ctx.fillStyle = "#000";
    ctx.fillRect(-2, -2, f.largeur + 4, f.hauteur + bande + 4);
    ctx.fillStyle = "#fff";
    ctx.font = '500 ' + round(bande * 0.56) + 'px "PP Neue Montreal Mono", monospace';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("FOCUS", 10, bande / 2);
    ctx.textAlign = "right";
    ctx.font = '400 ' + round(bande * 0.46) + 'px "PP Neue Montreal Mono", monospace';
    const indication = consigne ? consigne + " · " + noteNiveau + "/" + pointsParNiveau : "";
    ctx.fillText(indication, f.largeur - 10, bande / 2, f.largeur - 85);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(article, 0, bande, f.largeur, f.hauteur);
    ctx.restore();
}


// PLUIE — les colonnes servent de trajectoires de repos.
// Remplir les bords avant le centre pour dégager le début de la lecture.
function placerCapture(image) {
    const colonnes = width < height ? [0, 1] : width > 2 * height ? [0, 3, 1, 2] : [0, 2, 1];
    const colonne = colonnes[image.ordre % colonnes.length];
    const espace = width / colonnes.length;
    const photo = image.photo;
    const echelle = min(constrain(width / 2000, 0.42, 0.9),
        espace * 0.91 / photo.naturalWidth, height * 0.22 / photo.naturalHeight);

    image.colonne = colonne;
    image.largeur = photo.naturalWidth * echelle;
    image.hauteur = photo.naturalHeight * echelle;
    image.x = colonne * espace + (espace - image.largeur) * image.alignement;
}

// Garder l'espacement de base pour que les captures se séparent au retour au calme.
function relancerEnHaut(image) {
    let bas = 0;
    for (const autre of images) {
        if (autre !== image && autre.colonne === image.colonne) {
            bas = min(bas, autre.y - height * 0.035);
        }
    }
    image.y = bas - image.hauteur;
}

function fairePleuvoir(dt) {
    const vitesses = [0.26, 0.21, 0.30, 0.23];
    for (const image of images) {
        image.y += height * vitesses[image.colonne] * dt;
        if (image.y >= height) relancerEnHaut(image);
    }
}

function animerPluie(dt) {
    if (phase === "interlude") mesurerMouvement(dt, null, false);
    fairePleuvoir(dt * niveaux[niveau - 1].rythme * (1 + 2 * intensitePluie));
    const ctx = drawingContext;
    for (const image of images) {
        const pose = trajectoire(image);
        ctx.save();
        ctx.translate(pose.x, pose.y);
        ctx.rotate(pose.angle);
        ctx.drawImage(image.photo, -pose.largeur / 2, -pose.hauteur / 2, pose.largeur, pose.hauteur);
        ctx.restore();
    }
}

function trajectoire(image) {
    // Les petits écarts accélèrent la pluie. Les grands écarts croisent les trajectoires.
    const t = constrain((intensitePluie - 0.15) / 0.85, 0, 1);
    const force = t * t * (3 - 2 * t);
    const progression = (image.y + image.hauteur) / (height + image.hauteur);
    const vague = sin(4.8 * progression + image.ordre * 2.4);
    const angle = force * (0.24 * vague + 0.18 * vent);
    const taille = 1 + force * (0.35 + 0.85 * image.alignement);
    const largeur = image.largeur * taille;
    const hauteur = image.hauteur * taille;
    const depart = image.x + image.largeur / 2;
    const derive = width * (0.22 * vague + 0.13 * vent);
    const x = lerp(depart, depart * 0.7 + width * 0.15 + derive, force);

    // Même agrandie et inclinée, l'image sort entièrement avant de remonter.
    const marge = (abs(sin(angle)) * largeur + abs(cos(angle)) * hauteur) / 2;
    const y = lerp(-marge, height + marge, progression);
    return { x, y, largeur, hauteur, angle };
}

function redimensionnerPluie(ancienneHauteur) {
    // Replacer du bas vers le haut, sans superposition quand le nombre de colonnes change.
    const limites = [];
    for (const image of [...images].sort((a, b) => b.y - a.y)) {
        placerCapture(image);
        image.y *= height / ancienneHauteur;
        const bas = limites[image.colonne];
        if (bas !== undefined) image.y = min(image.y, bas - image.hauteur);
        limites[image.colonne] = image.y - height * 0.035;
    }
}
