// VU OU LU — Atelier d’expériences interactives 1 — Fadi Kassab
// Une main lance le calibrage. Le regard influence la pluie. Les réponses donnent les points.

let modeSouris = new URLSearchParams(location.search).has("souris");
const experience = document.getElementById("experience");
const intro = document.getElementById("intro");
const preparation = document.getElementById("preparation");
const reessayer = document.getElementById("reessayer");
const titreCamera = document.getElementById("titre-camera");
const interlude = document.getElementById("interlude");
const question = document.getElementById("question");
const correction = document.getElementById("correction");
const gesteDepart = document.getElementById("geste-depart");
const etat = document.getElementById("etat");
const bandeau = document.getElementById("bandeau");
const resultat = document.getElementById("resultat");
const video = document.createElement("video");

// Les consignes expliquent le jeu. Seul « Commencer » lance la partie.
const regles = intro.querySelectorAll(".regle");
function montrerAide(active = null) {
    for (const regle of regles) {
        regle.querySelector(".aide").hidden = regle !== active;
        regle.querySelector("button").setAttribute("aria-expanded", String(regle === active));
    }
}
for (const regle of regles) {
    const bouton = regle.querySelector("button");
    regle.addEventListener("pointerenter", e => {
        if (e.pointerType === "mouse") montrerAide(regle);
    });
    regle.addEventListener("pointerleave", e => {
        if (e.pointerType === "mouse" && !bouton.matches(":focus-visible")) montrerAide();
    });
    bouton.addEventListener("focus", () => {
        if (bouton.matches(":focus-visible")) montrerAide(regle);
    });
    bouton.addEventListener("blur", () => {
        if (bouton.getAttribute("aria-expanded") === "true") montrerAide();
    });
    bouton.addEventListener("click", e => {
        const ouvert = bouton.getAttribute("aria-expanded") === "true";
        montrerAide(ouvert && e.pointerType !== "mouse" ? null : regle);
    });
}
document.addEventListener("pointerdown", e => {
    if (!e.target.closest(".regle") && intro.querySelector(".aide:not([hidden])")) montrerAide();
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !intro.hidden) montrerAide();
});

let phase = "intro";
let mains = [];
let regard = { x: 0, y: 0 }; // De -1 à +1 sur chaque axe, zéro au centre.
let dernierRegard = 0;
let dernierePresence = 0;
let dernierInstant = 0;
let pointeurPresent = false;
let diagnostic = false;
let cameraPrete = false;
let cameraEnCours = false;
let sessionCamera = 0;
let modeles;

if (!window.p5) {
    etat.querySelector("a").hidden = true;
    afficherEtat("Impossible de charger p5.js. Vérifiez la connexion et rechargez la page.");
}

function hauteurJeu() {
    // Le chronomètre et les commandes ont une zone réservée hors du canevas.
    return max(1, windowHeight - bandeau.offsetHeight);
}

function setup() {
    pixelDensity(1);
    createCanvas(windowWidth, hauteurJeu()).parent(experience);
    // Si le canevas ne prend pas en charge les filtres, le CSS assure le noir et blanc.
    experience.classList.toggle("photos-monochromes", !("filter" in drawingContext));
    frameRate(60);
    nouvellePartie();

    // La permission de caméra est demandée après « Commencer ».
    reessayer.addEventListener("click", recommencer);
    document.getElementById("avec-souris").addEventListener("click", evenement => {
        evenement.preventDefault();
        arreterCamera();
        activerSouris();
        recommencer();
    });
    for (const bouton of document.querySelectorAll("#lancer, #recommencer, #rejouer")) {
        bouton.addEventListener("click", recommencer);
    }
    document.getElementById("arreter").addEventListener("click", () => terminerPartie(false));
    document.getElementById("quitter").addEventListener("click", retourAccueil);
    document.addEventListener("visibilitychange", () => {
        // Ne pas décompter le temps passé dans un autre onglet.
        dernierInstant = performance.now();
        regardPrecedent = null;
        if (phase === "calibrage") {
            debutPoint = dernierePresence = dernierInstant;
            mesures = [];
        }
    });

    if (modeSouris) activerSouris();
}

function activerSouris() {
    modeSouris = true;
    document.getElementById("condition").textContent = "Sortir le pointeur du cadre intensifie le bruit.";
    experience.addEventListener("pointermove", simulerRegard);
    experience.addEventListener("pointerdown", simulerRegard);
    experience.addEventListener("pointerleave", () => { pointeurPresent = false; });
}

function simulerRegard(e) {
    pointeurPresent = e.clientY < height;
    if (!pointeurPresent) return;
    regard.x = constrain(2 * e.clientX / width - 1, -1, 1);
    regard.y = constrain(2 * e.clientY / height - 1, -1, 1);
}


// DÉROULEMENT DE LA PARTIE

function changerPhase(nom) {
    if (phase === "intro") montrerAide();
    phase = nom;
    experience.dataset.phase = nom;
    intro.hidden = nom !== "intro";
    preparation.hidden = nom !== "preparation";
    interlude.hidden = nom !== "interlude";
    question.hidden = nom !== "question";
    correction.hidden = nom !== "correction";
    resultat.hidden = nom !== "resultat";
    document.getElementById("minuteur").hidden = nom !== "lecture" && nom !== "ejection";
    if (document.activeElement?.closest("[hidden]")) document.activeElement.blur();
    dernierInstant = performance.now();
}

function recommencer() {
    if (chargementTitres || menuSujets.open) return;
    nouvellePartie();
    mains = [];
    afficherEtat("");
    if (modeSouris || (cameraPrete && reperes.length === points.length)) {
        annoncerNiveau(1);
    } else if (cameraPrete) {
        commencerCalibrage();
    } else {
        changerPhase("preparation");
        reessayer.hidden = true;
        titreCamera.textContent = "Activez la caméra";
        demarrerCamera();
    }
}

function commencerLecture() {
    regardPrecedent = null;
    if (!modeSouris) regard = { x: 0, y: 0 };
    dernierePresence = performance.now();
    changerPhase("lecture");
}

function terminerPartie(complete) {
    if (phase === "resultat") return;
    arreterCamera();
    changerPhase("resultat");
    const fin = document.getElementById("fin");
    fin.textContent = complete ? "Qu’avez-vous retenu ?" : "Partie arrêtée";
    document.getElementById("note-finale").textContent = note + "/100";
    afficherBilan();
    document.getElementById("invitation").textContent =
        note === 100 ? "Sans faute ! Encore une partie ?" : "Une autre partie ?";
    fin.focus();
}

function retourAccueil() {
    arreterCamera();
    nouvellePartie();
    changerPhase("intro");
    // Après « Quitter », la caméra reste coupée jusqu’à une nouvelle demande.
}

function regardDetecte(maintenant) {
    // Conserver la dernière position pendant un bref clignement.
    return modeSouris ? pointeurPresent : maintenant - dernierRegard < 350;
}

function draw() {
    const maintenant = performance.now();
    const secondes = (maintenant - dernierInstant) / 1000;
    dernierInstant = maintenant;
    if (document.hidden) return;

    // Le fond blanc et le petit logo sont sous le canevas de la pluie.
    clear();
    if (phase === "preparation" && cameraPrete) {
        const depart = mains.some(main => maintenant - main.temps < 450 && main.vitesse > 0.12);
        if (depart) commencerCalibrage();
    }
    if (phase === "calibrage") dessinerPoint();
    if (phase === "interlude") {
        attendreNiveauSuivant(secondes);
    } else if (phase === "ejection") {
        animerEjection(secondes);
    } else if (phase === "lecture") {
        // Le temps réel régit la partie. Seul le pas de l’animation est limité.
        const position = regardDetecte(maintenant) ? regard : null;
        compterTemps(secondes, position);
        if (phase === "lecture") {
            const dt = min(secondes, 0.06);
            dessinerArticle(0);
            animerPluie(dt, position);
        } else if (phase === "ejection") animerEjection(0);
    }

    if (!modeSouris && (phase === "calibrage" || phase === "lecture")) {
        if (maintenant - dernierRegard < 450) dernierePresence = maintenant;
        else if (maintenant - dernierePresence > 12000) terminerPartie(false);
    }
    if (diagnostic && phase !== "resultat") afficherDiagnostic();
}


// CAMÉRA ET MODÈLES

function afficherEtat(message) {
    etat.querySelector("span").textContent = message;
    etat.hidden = !message;
    experience.classList.toggle("en-direct", !message && !modeSouris);
}

function arreterCamera() {
    // Invalider également une demande de permission ou une analyse encore en attente.
    sessionCamera++;
    video.srcObject?.getTracks().forEach((piste) => piste.stop());
    video.srcObject = null;
    cameraPrete = cameraEnCours = false;
    gesteDepart.hidden = true;
    mains = [];
    reperes = [];
    mesures = [];
    dernierRegard = 0;
    afficherEtat("");
}

window.addEventListener("pagehide", arreterCamera);
window.addEventListener("pageshow", (e) => {
    if (e.persisted && !modeSouris) location.reload();
});

async function chargerModeles() {
    await chargerMl5();
    const gestes = ml5.handPose({ maxHands: 2, modelType: "lite", flipped: false });
    const visage = ml5.faceMesh({ maxFaces: 1, refineLandmarks: true, flipped: false });
    await Promise.all([gestes.ready, visage.ready]);
    return { gestes, visage };
}

async function demarrerCamera() {
    if (cameraEnCours) return;
    cameraEnCours = true;
    const session = ++sessionCamera;
    let delai;
    let erreur = "Caméra indisponible. Vérifiez son branchement et son utilisation.";

    function echec(message) {
        if (session !== sessionCamera) return;
        if (phase !== "preparation") {
            terminerPartie(false);
        } else {
            arreterCamera();
            reessayer.hidden = false;
            titreCamera.textContent = "Activez la caméra";
        }
        afficherEtat(message);
    }

    if (!navigator.mediaDevices?.getUserMedia) {
        echec("Caméra indisponible. Ouvrez le projet sur localhost ou en HTTPS.");
        return;
    }
    try {
        const flux = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
            audio: false
        });
        if (session !== sessionCamera) {
            flux.getTracks().forEach(piste => piste.stop());
            return;
        }
        video.muted = true;
        video.playsInline = true;
        video.srcObject = flux;
        flux.getVideoTracks()[0].onended = () => echec("Caméra déconnectée. Réessayez.");
        await video.play();
        if (session !== sessionCamera) return;
        video.width = video.videoWidth;
        video.height = video.videoHeight;

        afficherEtat("Chargement de HandPose et FaceMesh…");
        erreur = "Échec de HandPose ou FaceMesh. Vérifiez la connexion puis réessayez.";
        delai = setTimeout(() => echec("Les modèles ne répondent pas. Réessayez."), 35000);
        // Réutiliser les modèles entre deux parties, sans garder la caméra active.
        if (!modeles) modeles = chargerModeles();
        const { gestes, visage } = await modeles;

        while (session === sessionCamera) {
            // Après le geste de départ, seule l’analyse du visage continue.
            const resultats = phase === "preparation" ? await gestes.detect(video) : [];
            if (session !== sessionCamera) break;
            const visages = await visage.detect(video);
            if (session !== sessionCamera) break;
            if (!cameraPrete) {
                clearTimeout(delai);
                cameraPrete = true;
                gesteDepart.hidden = false;
                afficherEtat("");
                titreCamera.textContent = "Caméra activée";
            }
            if (phase === "preparation") suivreMains(resultats.map(centreMain));
            suivreRegard(visages[0]?.keypoints);
            await new Promise(requestAnimationFrame);
        }
    } catch (cause) {
        if (session === sessionCamera) {
            if (cause.name === "NotAllowedError") erreur = "Accès à la caméra refusé. Autorisez-le puis réessayez.";
            else modeles = null;
            echec(erreur);
            console.warn(erreur, cause);
        }
    } finally {
        clearTimeout(delai);
    }
}

// MAINS — la distance parcourue par seconde donne la vitesse du geste.

function centreMain(main) {
    // La base des quatre doigts est plus stable que le bout de l’index.
    const points = main.keypoints;
    const x = (points[5].x + points[9].x + points[13].x + points[17].x) / 4;
    const y = (points[5].y + points[9].y + points[13].y + points[17].y) / 4;

    // On inverse seulement l’axe horizontal, une seule fois.
    return {
        x: (1 - x / video.videoWidth) * width,
        y: y / video.videoHeight * height
    };
}

function suivreMains(positions) {
    const maintenant = performance.now();
    const echelle = min(width, height);
    const precedentes = mains.slice();

    mains = positions.map(({ x, y }) => {
        // Le modèle peut changer l’ordre des mains d’une image à l’autre.
        const distance = (main) => dist(x, y, main.x, main.y);
        precedentes.sort((a, b) => distance(a) - distance(b));
        const avant = precedentes.shift();
        if (!avant || (!modeSouris && distance(avant) > 0.55 * echelle)) {
            return { x, y, vitesse: 0, temps: maintenant };
        }

        const dt = max(0.001, (maintenant - avant.temps) / 1000);
        const lissage = 1 - exp(-dt / 0.055);
        const nouveauX = lerp(avant.x, x, lissage);
        const nouveauY = lerp(avant.y, y, lissage);
        // En fractions d’écran par seconde, pour garder la même sensibilité sur mobile.
        const trajet = dist(avant.x, avant.y, nouveauX, nouveauY) / echelle;
        const vitesse = lerp(avant.vitesse, trajet / dt, 1 - exp(-dt / 0.11));
        return { x: nouveauX, y: nouveauY, vitesse, temps: maintenant };
    });
}


// YEUX — position de l’iris par rapport aux coins de chaque œil.
// Cette mesure suit les yeux même si le visage se décale dans l’image.

function mesurerOeil(iris, gauche, droite, haut, bas) {
    const dx = droite.x - gauche.x;
    const dy = droite.y - gauche.y;
    const largeur = Math.hypot(dx, dy);
    // Ignorer les clignements et les visages trop éloignés.
    if (largeur < 12 || dist(haut.x, haut.y, bas.x, bas.y) < largeur * 0.1) return null;

    const x = iris.x - (gauche.x + droite.x) / 2;
    const y = iris.y - (gauche.y + droite.y) / 2;
    // Projeter sur les axes de l’œil et inverser l’horizontale pour l’effet miroir.
    return {
        x: -(x * dx + y * dy) / (largeur * largeur),
        y: (y * dx - x * dy) / (largeur * largeur)
    };
}

function suivreRegard(p) {
    if (!p) return;
    if (!p[473]) throw new Error("FaceMesh ne fournit pas les iris.");
    const a = mesurerOeil(p[468], p[33], p[133], p[159], p[145]);
    const b = mesurerOeil(p[473], p[362], p[263], p[386], p[374]);
    if (!a || !b) return; // La manchette garde sa place pendant un clignement.

    const mesure = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const maintenant = performance.now();
    const dt = min(0.15, (maintenant - dernierRegard) / 1000);
    dernierRegard = maintenant;

    if (phase === "calibrage") enregistrerPoint(mesure);
    else if (phase === "lecture") {
        const [centre, gauche, droite, haut, bas] = reperes;
        const x = mesure.x - centre.x;
        const y = mesure.y - centre.y;
        // Un minimum de course évite d’amplifier le bruit si un point a été manqué.
        const courseX = max(0.035, x < 0 ? centre.x - gauche.x : droite.x - centre.x);
        const courseY = max(0.022, y < 0 ? centre.y - haut.y : bas.y - centre.y);
        // Sur un petit écran, la manchette occupe plus de place. Réagir plus vite
        // pour que le lissage n'efface pas un aller-retour près du bord.
        const inertie = constrain(min(width, height) / 4200, 0.06, 0.13);
        const lissage = 1 - exp(-dt / inertie);
        // Les repères couvrent 80 % de la largeur et 76 % de la hauteur.
        // Laisser le regard aller au-delà des repères, jusqu’aux bords de l’écran.
        regard.x = lerp(regard.x, constrain(0.8 * x / courseX, -1, 1), lissage);
        regard.y = lerp(regard.y, constrain(0.76 * y / courseY, -1, 1), lissage);
    }
}


// CALIBRAGE — regarder successivement le centre, la gauche, la droite, le haut et le bas.

const points = [[0.5, 0.5], [0.1, 0.5], [0.9, 0.5], [0.5, 0.12], [0.5, 0.88]];
let reperes = [];
let mesures = [];
let debutPoint = 0;

function commencerCalibrage() {
    mains = [];
    changerPhase("calibrage");
    dernierePresence = performance.now();
    reperes = [];
    mesures = [];
    debutPoint = performance.now();
}

function dureePoint() {
    // Quatre secondes pour s’installer, puis trois secondes sur chaque côté.
    return reperes.length === 0 ? 4000 : 3000;
}

function enregistrerPoint(mesure) {
    const temps = performance.now() - debutPoint;
    // Laisser le temps aux yeux de rejoindre la cible avant de prendre les mesures.
    if (temps < dureePoint() - 1200) return;
    mesures.push(mesure);
    if (temps < dureePoint() || mesures.length < 5) return;

    function mediane(axe) {
        const valeurs = mesures.map(m => m[axe]).sort((a, b) => a - b);
        return valeurs[floor(valeurs.length / 2)];
    }
    reperes.push({ x: mediane("x"), y: mediane("y") });
    mesures = [];
    debutPoint = performance.now();
    if (reperes.length === points.length) {
        if (!lecture) annoncerNiveau(1);
        else commencerLecture(); // Après un recalibrage, le niveau reprend sans recommencer.
    }
}

function dessinerPoint() {
    const [px, py] = points[reperes.length];
    const temps = performance.now();
    const visible = temps - dernierRegard < 600;
    if (!visible) {
        // Reprendre ce point quand les yeux reviennent devant la caméra.
        debutPoint = temps;
        mesures = [];
    }
    const progression = min(1, (temps - debutPoint) / dureePoint());
    push();
    noStroke();
    fill(0);
    circle(width * px, height * py, 16);
    textAlign(CENTER, CENTER);
    textFont("PP Neue Montreal Mono", min(16, width / 25));
    textStyle(NORMAL);
    if (!visible) {
        text("PLACEZ VOTRE VISAGE FACE À LA CAMÉRA", width / 2, height * 0.68);
        text("M pour tester à la souris", width / 2, height * 0.68 + 25);
    } else if (reperes.length === 0) {
        text("SUIVEZ LE POINT DES YEUX", width / 2, height * 0.68);
        text("Gardez la tête immobile.", width / 2, height * 0.68 + 25);
    }
    noFill();
    stroke(0);
    strokeWeight(2);
    arc(width * px, height * py, 42, 42, -HALF_PI, -HALF_PI + TWO_PI * progression);
    pop();
}


// OUTILS DE TEST

function afficherDiagnostic() {
    const ctx = drawingContext;
    if (!modeSouris && video.readyState >= 2) {
        ctx.save();
        ctx.translate(220, 12);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, 208, 208 * video.videoHeight / video.videoWidth);
        ctx.restore();
    }

    push();
    fill(255);
    stroke(0);
    strokeWeight(2);
    for (const main of mains) circle(main.x, main.y, 32);
    if (phase === "lecture" && regardDetecte(performance.now())) {
        circle((regard.x + 1) * width / 2, (regard.y + 1) * height / 2, 16);
    }
    const largeurDiagnostic = min(310, width - 24);
    rect(12, height - 46, largeurDiagnostic, 34);
    noStroke();
    fill(0);
    textFont("PP Neue Montreal Mono", 13);
    const yeux = performance.now() - dernierRegard < 600 ? "suivis" : "perdus";
    const source = modeSouris ? "Souris" : "Yeux " + yeux;
    const valeur = round(intensitePluie * 100);
    text(source + " · " + images.length + " en vol · " + collage.length + " posés · " + valeur + " %", 22, height - 25);
    rect(12, height - 16, largeurDiagnostic * intensitePluie, 4);
    pop();
}

function keyPressed(e) {
    if (menuSujets.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const touche = e.key.toLowerCase();
    if (phase === "question" && /^[1-4]$/.test(touche)) {
        choixReponses.children[Number(touche) - 1].click();
        return;
    }
    if (phase === "correction" && touche === "enter" && e.target.tagName !== "BUTTON") {
        continuerPartie();
        return;
    }
    if (touche === "d") diagnostic = !diagnostic;
    if (touche === "m") location.search = modeSouris ? "" : "?souris";
    if (touche === "r") recommencer();
    if (touche === "c" && cameraPrete && phase === "lecture") commencerCalibrage();
    if (touche === "escape") {
        if (phase === "resultat" || phase === "preparation") retourAccueil();
        else if (phase !== "intro") terminerPartie(false);
    }
    if (touche === "enter" && e.target.tagName !== "BUTTON" && e.target.tagName !== "A" &&
        (phase === "intro" || phase === "resultat")) recommencer();
}

function windowResized() {
    const ancienneLargeur = width;
    const ancienneHauteur = height;
    resizeCanvas(windowWidth, hauteurJeu(), true);
    mains = [];
    regardPrecedent = null;
    if (lecture) {
        redimensionnerPluie(ancienneLargeur, ancienneHauteur);
        placerArticle();
    }
    if (phase === "calibrage") commencerCalibrage();
}
