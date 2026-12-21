// FOCUS — Atelier d’expériences interactives 1 — Fadi Kassab
// Les cinq textes et leurs questions sont dans niveaux.js.
const dureeInterlude = 3;
const dureeEjection = 0.9;
const pointsParNiveau = 20;
const delaiSortie = 0.15; // Tolérer un bref écart en fin de ligne.
const tempsAffiche = document.getElementById("temps");
const noteAffichee = document.getElementById("note");
const choixReponses = document.getElementById("reponses");
const continuer = document.getElementById("continuer");

let niveau = 1;
let tempsRestant = 0;
let pauseRestante = 0;
let note = 0;
const resultatsNiveaux = [];
let nombreEcarts = 0;
let tempsHorsCadre = 0;
let nombreTitres = 0;
let dureeEcart = 0;
let consigne = "";

function afficherNiveau(numero) {
    document.getElementById("libelle-niveau").textContent = "Niveau " + numero;
    // Le premier point est déjà rempli dans l’illustration Figma.
    document.querySelectorAll(".points i").forEach((point, index) => {
        point.classList.toggle("atteint", index + 2 <= numero);
    });
}

function nouvellePartie() {
    niveau = 1;
    resultatsNiveaux.length = 0;
    tempsRestant = pauseRestante = note = 0;
    nombreEcarts = tempsHorsCadre = nombreTitres = 0;
    afficherNiveau(niveau);
    afficherTemps(niveaux[0].duree);
    noteAffichee.textContent = "Note 0/100";
    choixReponses.replaceChildren();
    article = lecture = null;
    viderPluie();
}

function afficherTemps(restant) {
    const centiemes = Math.ceil(Math.max(0, restant) * 100);
    const minutes = Math.floor(centiemes / 6000);
    const s = String(Math.floor(centiemes / 100) % 60).padStart(2, "0");
    const cs = String(centiemes % 100).padStart(2, "0");
    tempsAffiche.textContent = minutes + ":" + s + ":" + cs;
}

// Un décompte hors chronomètre précède chaque lecture.
function annoncerNiveau(numero) {
    niveau = numero;
    const palier = niveaux[niveau - 1];
    afficherNiveau(niveau);
    tempsRestant = palier.duree;
    pauseRestante = dureeInterlude;
    document.getElementById("prochain-niveau").textContent = "Niveau " + niveau;
    document.getElementById("duree-annoncee").textContent = palier.duree + " s";
    document.getElementById("ambiance").textContent = palier.ambiance;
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
    afficherTemps(tempsRestant);
    preparerManchettes();
    placerArticle();
    commencerLecture();
}

function surArticle(position) {
    const x = (position.x + 1) * width / 2;
    const y = (position.y + 1) * height / 2;
    return abs(x - lecture.x) <= lecture.largeur / 2 + lecture.tolerance &&
        abs(y - lecture.y) <= (lecture.hauteur + lecture.bande) / 2 + lecture.tolerance;
}

function compterTemps(secondes, position) {
    const dt = min(secondes, tempsRestant);
    tempsRestant -= dt;
    afficherTemps(tempsRestant);
    if (tempsRestant <= 0) {
        tempsEjection = 0;
        changerPhase("ejection");
    }

    // Le regard règle les distractions. Le score est attribué après la lecture.
    const palier = niveaux[niveau - 1];
    const dansCadre = position && surArticle(position);
    if (position && !dansCadre) {
        const avant = dureeEcart;
        dureeEcart += dt;
        if (avant < delaiSortie && dureeEcart >= delaiSortie) {
            nombreEcarts++;
            tempsHorsCadre += dureeEcart;
        } else if (avant >= delaiSortie) tempsHorsCadre += dt;
    } else dureeEcart = 0;

    consigne = !position && !modeSouris ? "YEUX HORS CHAMP" :
        dureeEcart >= delaiSortie ? "REVENEZ AU CADRE" : "À RETENIR";
    if (tempsRestant <= 0) return;

    // Une pluie de fond subsiste même quand on lit. Les écarts l’accélèrent.
    mesurerMouvement(dt, position, dansCadre);
    attentePluie -= dt;
    if (attentePluie <= 0) {
        ajouterPluie();
        attentePluie = palier.delai;
    }
    if (dureeEcart >= delaiSortie) {
        attenteEcart -= dt * (1 + 2.8 * intensitePluie);
        if (attenteEcart <= 0) {
            ajouterPluie();
            attenteEcart = 0.78;
        }
    } else attenteEcart = 0;
}

// QUESTION — la manchette et le collage ont entièrement quitté l’écran.
function poserQuestion() {
    viderPluie();
    article = lecture = null;
    const palier = niveaux[niveau - 1];
    document.getElementById("numero-question").textContent = "Question " + niveau + " sur " + niveaux.length;
    const intitule = document.getElementById("intitule");
    intitule.textContent = palier.question.replace(" ?", " ?");
    choixReponses.replaceChildren();
    // Mélanger à chaque partie pour éviter de mémoriser la position du bouton.
    const options = shuffle([palier.reponse, ...palier.autres]);
    options.forEach((texte, index) => {
        const bouton = document.createElement("button");
        bouton.className = "pilule";
        bouton.textContent = texte;
        bouton.dataset.numero = index + 1;
        bouton.setAttribute("aria-keyshortcuts", String(index + 1));
        bouton.addEventListener("click", () => repondre(texte));
        choixReponses.append(bouton);
    });
    changerPhase("question");
    intitule.focus();
}

function repondre(choix) {
    if (phase !== "question") return; // Une seule réponse par niveau.
    const palier = niveaux[niveau - 1];
    const juste = choix === palier.reponse;
    sonFocus.reponse(juste);
    const gain = juste ? pointsParNiveau : 0;
    resultatsNiveaux.push(gain);
    note += gain;
    noteAffichee.textContent = "Note " + note + "/100";
    const verdict = document.getElementById("verdict");
    verdict.textContent = juste ? "Bonne réponse" : "Réponse incorrecte";
    document.getElementById("note-niveau").textContent = gain + "/" + pointsParNiveau;
    document.getElementById("detail-niveau").textContent = juste ? palier.reponse :
        "Réponse attendue · " + palier.reponse;
    document.getElementById("rappel-titre").textContent = "« " + palier.titre + " »";
    continuer.textContent = niveau === niveaux.length ? "Voir mon bilan" : "Passer au niveau " + (niveau + 1);
    changerPhase("correction");
    verdict.focus();
}

function continuerPartie() {
    if (phase !== "correction") return;
    if (niveau === niveaux.length) terminerPartie(true);
    else annoncerNiveau(niveau + 1);
}
continuer.addEventListener("click", continuerPartie);

function afficherEmoji() {
    const emoji = document.getElementById("emoji-resultat");
    // Un arrêt avant la première réponse ne donne pas encore de résultat.
    emoji.hidden = resultatsNiveaux.length === 0;
    if (emoji.hidden) return;

    // Chaque visage occupe une fenêtre de 400 × 400 dans le même SVG.
    const visage = note >= 80 ? { x: -920, nom: "Visage souriant" } :
        note >= 40 ? { x: 0, nom: "Visage perplexe" } :
        { x: -460, nom: "Visage triste" };
    emoji.alt = visage.nom;
    emoji.src = "assets/emojis.svg#svgView(viewBox(" + visage.x + ",0,400,400))";
}

function afficherBilan() {
    afficherEmoji();
    const bonnes = resultatsNiveaux.filter(gain => gain > 0).length;
    const libelle = bonnes > 1 ? " bonnes réponses" : " bonne réponse";
    const compte = resultatsNiveaux.length;
    document.getElementById("resume").textContent = compte ?
        bonnes + libelle + " sur " + compte : "Aucune question terminée";
    const ecarts = nombreEcarts + (nombreEcarts > 1 ? " écarts" : " écart");
    const pluie = nombreTitres + (nombreTitres > 1 ? " titres tombés" : " titre tombé");
    document.getElementById("statistiques").textContent =
        ecarts + " · " + tempsHorsCadre.toLocaleString("fr-CA", { maximumFractionDigits: 1 }) + " s hors du cadre · " + pluie;
    const scores = document.getElementById("scores");
    scores.replaceChildren();
    resultatsNiveaux.forEach((gain, index) => {
        const ligne = document.createElement("li");
        const titre = document.createElement("span");
        const points = document.createElement("strong");
        titre.textContent = "Niveau " + (index + 1);
        points.textContent = gain + "/" + pointsParNiveau;
        ligne.append(titre, points);
        scores.append(ligne);
    });
}

const images = [];   // Titres en vol.
const collage = [];  // Morceaux déjà posés, du plus ancien au plus récent.
let reserves = [];
let article;
let lecture;
let numeroChute = 0;
let poussee = 0;
let tempsEjection = 0;
let attentePluie = 0;
let attenteEcart = 0;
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
    // Seul le texte écrit pour le niveau peut servir de cible.
    article = { titre: niveaux[niveau - 1].titre, source: "Manchette fictive", sujet: "Niveau " + niveau };
    article.papier = composerTitre(article, "focus");
    reserves = titresDisponibles().filter(info => !niveaux.some(n => info.titre === n.titre));
    // La première manchette entre immédiatement, même si le regard reste au centre.
    attentePluie = 0;
    consigne = "À RETENIR";
}

function viderPluie() {
    images.length = collage.length = 0;
    mouvement = intensitePluie = vent = 0;
    numeroChute = poussee = tempsEjection = 0;
    regardPrecedent = null;
    dureeEcart = attenteEcart = attentePluie = 0;
}

function placerArticle() {
    const rapport = article.papier.height / article.papier.width;
    const largeur = min(width * 0.87, max(460, width * 0.45), height * 0.55 / rapport);
    lecture = {
        largeur, hauteur: largeur * rapport, bande: width < 600 ? 22 : 30,
        x: width / 2, y: height / 2,
        tolerance: modeSouris ? 0.5 : min(12, min(width, height) * 0.02)
    };
}

// Les fragments au sol libèrent des places pour les prochains titres.
function ajouterPluie() {
    const palier = niveaux[niveau - 1];
    const limite = palier.limite;
    if (images.length >= limite || !reserves.length) return;
    // Le deuxième élément puis un sur trois peut être une photo d’article.
    const enVol = new Set(images.map(image => image.titre));
    const occupes = new Set([...enVol, ...collage.map(piece => piece.titre)]);
    let info = numeroChute % 3 === 1 ? prochainePhoto(occupes) : null;
    if (!info) {
        const libres = reserves.filter(info => !enVol.has(info.titre));
        if (!libres.length) return;
        const nouveaux = libres.filter(info => !occupes.has(info.titre));
        info = random(nouveaux.length ? nouveaux : libres);
    }
    const styles = ["noir", "mono", "affiche", "medium", "negatif", "noir", "medium"];
    const image = {
        titre: info.titre,
        illustree: Boolean(info.image),
        photo: composerTitre(info, info.image ? "photo" : styles[numeroChute % styles.length]),
        ordre: numeroChute++,
        alignement: random(0.08, 0.92)
    };
    placerCapture(image);
    image.y = -image.hauteur;
    images.push(image);
    sonFocus.chute(image.x / width, image.illustree, intensitePluie);
    nombreTitres++;
}

// La cible reste au centre et passe toujours derrière la pluie.
function dessinerArticle(decalage) {
    const f = lecture;
    const bande = f.bande;
    const ctx = drawingContext;
    ctx.save();
    ctx.translate(round(f.x - f.largeur / 2), round(f.y - (f.hauteur + bande) / 2 + decalage));
    ctx.fillStyle = "#000";
    ctx.fillRect(-2, -2, f.largeur + 4, f.hauteur + bande + 4);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, f.largeur, bande - 1);
    ctx.fillStyle = "#000";
    ctx.font = '500 ' + round(bande * 0.56) + 'px "PP Neue Montreal Mono", monospace';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("FOCUS", 10, bande / 2);
    ctx.textAlign = "right";
    ctx.font = '400 ' + round(bande * 0.46) + 'px "PP Neue Montreal Mono", monospace';
    ctx.fillText(consigne, f.largeur - 10, bande / 2, f.largeur - 85);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(article.papier, 0, bande, f.largeur, f.hauteur);
    ctx.restore();
}

// PLUIE — les titres sortent des colonnes quand le regard s'agite.
function placerCapture(image) {
    const colonnes = niveau <= 2 ? [0, 2] : width < height ? [0, 1] : width > 2 * height ? [0, 3, 1, 2] : [0, 2, 1];
    const colonne = colonnes[image.ordre % colonnes.length];
    const espace = width / (niveau <= 2 ? 3 : colonnes.length);
    const rapport = image.photo.height / image.photo.width;
    image.colonne = colonne;
    const hauteurMax = height * (image.illustree ? 0.32 : 0.22);
    image.largeur = min(espace * (0.74 + 0.32 * image.alignement), hauteurMax / rapport);
    image.hauteur = image.largeur * rapport;
    image.x = (colonne + 0.5) * espace + (image.alignement - 0.5) * espace * 0.43;
}

function demiHauteur(p) {
    return (abs(sin(p.angle)) * p.largeur + cos(p.angle) * p.hauteur) / 2;
}

function trajectoire(image) {
    const t = constrain((intensitePluie - 0.15) / 0.85, 0, 1);
    const progression = (image.y + image.hauteur) / (height + image.hauteur);
    const force = t * t * (3 - 2 * t) * (1 - 0.50 * progression);
    const vague = sin(4.8 * progression + image.ordre * 2.4);
    const angle = 0.18 * (image.alignement - 0.5) + force * (0.28 * vague + 0.18 * vent);
    const taille = 1 + force * (0.35 + 0.65 * image.alignement);
    const largeur = image.largeur * taille;
    const hauteur = image.hauteur * taille;
    const derive = width * (0.22 * vague + 0.13 * vent);
    const x = lerp(image.x, image.x * 0.7 + width * 0.15 + derive, force);
    const pose = { original: image, photo: image.photo, titre: image.titre, x, largeur, hauteur, angle };
    const marge = demiHauteur(pose);
    pose.y = lerp(-marge, height + marge, progression);
    return pose;
}

// COLLAGE — chercher un appui sous le titre. Une partie du papier recouvre
// le morceau précédent pour garder des mots et des bouts de lignes visibles.
function niveauAppui(p) {
    let appui = height - demiHauteur(p);
    for (const bas of collage) {
        const recouvrement = (p.largeur + bas.largeur) / 2 - abs(p.x - bas.x);
        if (recouvrement < 0.36 * min(p.largeur, bas.largeur)) continue;
        const chevauchement = min(p.hauteur, bas.hauteur) * (0.28 + 0.22 * intensitePluie);
        const bord = bas.y - bas.hauteur / 2 + chevauchement;
        appui = min(appui, bord - p.hauteur / 2);
    }
    return appui;
}

function fairePleuvoir(dt) {
    // La pile ne descend que sous la pression de nouvelles arrivées.
    const pas = poussee < 0.5 ? poussee : poussee * (1 - exp(-dt / 0.14));
    poussee -= pas;
    for (let i = collage.length - 1; i >= 0; i--) {
        const p = collage[i];
        p.y += pas;
        if (p.y - demiHauteur(p) >= height) collage.splice(i, 1);
    }
    const vitesses = [0.32, 0.27, 0.36, 0.30];
    const vitesse = height * niveaux[niveau - 1].rythme * (1 + 2 * intensitePluie);
    for (let i = images.length - 1; i >= 0; i--) {
        const image = images[i];
        image.y += dt * vitesse * vitesses[image.colonne];
        const pose = trajectoire(image);
        const appui = niveauAppui(pose);
        if (pose.y < appui) continue;
        // Figer l'angle et la taille à l'impact. Les gestes suivants ne les modifient plus.
        pose.y = min(height - demiHauteur(pose), max(appui, pose.y - height * 0.035));
        collage.push(pose);
        images.splice(i, 1);
        // Préserver une zone de lecture en faisant passer le bas du collage sous le bandeau.
        poussee = max(poussee, height * 0.56 - (pose.y - demiHauteur(pose)));
    }
}

function dessinerPapier(p, decalage = 0) {
    const ctx = drawingContext;
    ctx.save();
    ctx.translate(p.x, p.y + decalage);
    ctx.rotate(p.angle);
    const zoom = (p.original || p).zoom || 1;
    ctx.scale(zoom, zoom);
    ctx.drawImage(p.photo, -p.largeur / 2, -p.hauteur / 2, p.largeur, p.hauteur);
    ctx.restore();
}

// On vérifie le regard dans le repère incliné de la manchette.
function touchePapier(p, position) {
    const x = (position.x + 1) * width / 2 - p.x;
    const y = (position.y + 1) * height / 2 - p.y;
    const c = cos(p.angle), s = sin(p.angle);
    return abs(x * c + y * s) <= p.largeur / 2 && abs(y * c - x * s) <= p.hauteur / 2;
}

function animerPluie(dt, position) {
    fairePleuvoir(dt);
    // Chaque manchette regardée grossit et peut déclencher un seul titre supplémentaire.
    // Le dessin change d’échelle sans modifier les points d’appui du collage.
    const papiers = collage.concat(images.map(trajectoire));
    const cible = position && dureeEcart >= delaiSortie ?
        papiers.slice().reverse().find(p => touchePapier(p, position)) : null;
    for (const p of papiers) {
        const objet = p.original || p;
        const suivi = p === cible;
        objet.zoom = lerp(objet.zoom || 1, suivi ? 1.38 : 1, 1 - exp(-dt / 0.1));
        if (suivi && !objet.declenche && objet.zoom > 1.25) {
            objet.declenche = true;
            ajouterPluie();
        }
        dessinerPapier(p);
    }
}

// Tout sort par le bas en moins d'une seconde, sans fondu et hors chronomètre.
function animerEjection(secondes) {
    tempsEjection += secondes;
    if (tempsEjection >= dureeEjection) return poserQuestion();
    function sortie(retard) {
        const t = constrain((tempsEjection / dureeEjection - retard) / (1 - retard), 0, 1);
        // Un court mouvement de recul, puis une chute accélérée.
        return height * (1.95 * t * t * t - 0.035 * sin(PI * min(1, t * 4)));
    }
    dessinerArticle(sortie(0.17));
    for (const p of collage) dessinerPapier(p, sortie(0.12 * p.x / width));
    for (const image of images) dessinerPapier(trajectoire(image), sortie(0.08));
}

function redimensionnerPluie(ancienneLargeur, ancienneHauteur) {
    for (const image of images) {
        const progression = (image.y + image.hauteur) / (ancienneHauteur + image.hauteur);
        placerCapture(image);
        image.y = progression * (height + image.hauteur) - image.hauteur;
    }
    const echelle = min(width, height) / min(ancienneLargeur, ancienneHauteur);
    for (const p of collage) {
        p.x *= width / ancienneLargeur;
        p.y *= height / ancienneHauteur;
        p.largeur *= echelle;
        p.hauteur *= echelle;
    }
    poussee *= height / ancienneHauteur;
}
