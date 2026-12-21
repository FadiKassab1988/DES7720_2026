// FOCUS · Les nouvelles de l’API alimentent uniquement la pluie.
const rubriques = {
    culture: "Culture", sports: "Sports", science: "Sciences", techno: "Techno",
    societe: "Société", environnement: "Environnement", international: "International", economie: "Économie"
};
const menuSujets = document.getElementById("rubriques");
const boutonSujets = document.getElementById("sujets");
const champVille = document.getElementById("ville");
const localiser = document.getElementById("localiser");
const repere = document.getElementById("repere");
const tous = Object.keys(rubriques);
let selection = tous;
let ville = "";
let pays = "CA";
let fil = [];
let chargementTitres = null;

const choixSujets = tous.map(id => {
    const label = document.createElement("label");
    const caseSujet = document.createElement("input");
    caseSujet.type = "checkbox";
    caseSujet.value = id;
    label.append(caseSujet, rubriques[id]);
    document.getElementById("options").append(label);
    return caseSujet;
});
// Démonstration clairement identifiée si un flux et sa copie locale sont indisponibles.
const exemples = {
    culture: ["Pourquoi les salles de quartier nous manquent-elles ?", "La ville racontée par ses affiches"],
    sports: ["Le dernier tour de piste avant la nuit", "Le sport amateur au cœur des quartiers"],
    science: ["Comment notre cerveau suit-il une ligne de texte ?", "Que voit-on dans le ciel de décembre ?"],
    techno: ["Combien de notifications recevons-nous chaque jour ?", "Qui choisit les titres de votre fil ?"],
    societe: ["Un café, un journal et cinq minutes de silence", "Quand le métro devient un salon de lecture"],
    environnement: ["Où vont les feuilles mortes de la ville ?", "Une rivière retrouve ses berges"],
    international: ["Une journée dans les gares du monde", "Comment traduit-on les nouvelles du jour ?"],
    economie: ["Que coûte la fabrication d’un journal ?", "Les petits commerces à l’heure du numérique"]
};

function titresDisponibles() {
    // La copie évite de stocker les images du jeu dans le fil de nouvelles.
    return fil.map(info => ({ ...info }));
}

function titresDemo() {
    const amorces = ["", "Grand angle · ", "En images · "];
    return selection.flatMap(id => amorces.flatMap(debut => exemples[id].map(titre =>
        ({ titre: debut + titre, sujet: rubriques[id], source: "Démo" }))));
}

function uniques(titres) {
    const vus = new Set();
    return titres.filter(info => {
        const cle = info.titre.toLocaleLowerCase("fr-CA").replace(/[^\p{L}\p{N}]/gu, "");
        if (vus.has(cle)) return false;
        vus.add(cle);
        return true;
    });
}

// Le petit serveur Python fait la recherche RSS et renvoie les titres avec leur média.
async function chercherTitres(id, signal) {
    const params = new URLSearchParams({ ville, pays, sujet: id });
    const reponse = await fetch("api/manchettes?" + params, { signal });
    if (!reponse.ok) throw new Error("Fil indisponible");
    const donnees = await reponse.json();
    return donnees.titres.map(info => ({ ...info, sujet: rubriques[id] || "Actualités" }));
}

// Même sur un serveur statique, le navigateur peut lire ces deux médias directement.
async function completer(id, signal) {
    const rubriqueFR = { science: "sciences", techno: "internet", international: "monde" }[id] || id;
    const sources = [
        ["Radio-Canada", "https://ici.radio-canada.ca/info/rss/" + id + "/en-continu"],
        ["franceinfo", "https://www.franceinfo.fr/" + rubriqueFR + ".rss"]
    ];
    const simplifier = texte => texte.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const lieu = simplifier(ville.split(",")[0]);
    const groupes = await Promise.all(sources.map(async ([source, url]) => {
        try {
            const reponse = await fetch(url, { signal, credentials: "omit" });
            if (!reponse.ok) return [];
            const xml = new DOMParser().parseFromString(await reponse.text(), "application/xml");
            return [...xml.querySelectorAll("item")].map(item => {
                const titre = (item.querySelector("title")?.textContent || "").replace(/\s+/g, " ").trim();
                const photo = item.querySelector('enclosure[type^="image/"]')?.getAttribute("url");
                const local = Boolean(lieu) && (" " + simplifier(titre) + " ").includes(" " + lieu + " ");
                return { titre, photo, source, sujet: rubriques[id], local };
            }).filter(info => info.titre.length > 9 && info.titre.length <= 210);
        } catch { return []; }
    }));
    return groupes.flat();
}

function decrireSource(mention) {
    const sujets = selection.length === tous.length ? "Tous les sujets" :
        selection.length <= 2 ? selection.map(id => rubriques[id]).join(" + ") : selection.length + " sujets";
    const sources = [...new Set(fil.map(info => info.source))];
    const locaux = fil.filter(info => info.local).length;
    const origine = sources.length + (sources.length > 1 ? " sources" : " source");
    let bilan = fil.length + " titres · " + origine;
    if (fil.some(info => info.source === "Démo")) {
        bilan = "Titres de démonstration";
    } else if (ville && locaux < fil.length) {
        bilan = locaux ? locaux + (locaux === 1 ? " titre local" : " titres locaux") + " sur " + fil.length :
            "Aucun titre local · recherche élargie";
        bilan += " · " + origine;
    }
    const statut = document.getElementById("source");
    statut.textContent = [ville, sujets, bilan, mention].filter(Boolean).join(" · ");
    statut.title = sources.sort().join(" · ");
    statut.classList.toggle("personnalise", Boolean(ville) || selection.length !== tous.length);
    boutonSujets.title = statut.textContent;
}

async function chargerFil() {
    // Une validation plus récente annule les requêtes de la sélection précédente.
    chargementTitres?.abort();
    const controle = new AbortController();
    chargementTitres = controle;
    const { signal } = controle;
    const minuterie = setTimeout(() => controle.abort(), 8500);
    const depart = document.getElementById("lancer");
    depart.disabled = true;
    const statut = document.getElementById("source");
    statut.textContent = ville ? "Recherche de titres · " + ville + "…" : "Chargement des titres…";
    statut.title = "";
    const sujets = selection.length === tous.length ? ["tous"] : selection;
    chargerPhotos(sujets, ville); // Indépendant du chargement des titres.
    const resultats = await Promise.all(sujets.map(id => chercherTitres(id, signal).catch(() => null)));
    if (controle !== chargementTitres) return clearTimeout(minuterie);

    let titres = uniques(resultats.filter(Boolean).flat());
    let mention = "";
    const indisponible = resultats.every(liste => !liste);
    if (indisponible && copieDuFil) {
        titres = copieDuFil;
        mention = "En mémoire";
    } else if (titres.length < 6) {
        // Garder assez de titres différents pour alimenter la pluie.
        const groupes = await Promise.all(selection.map(id => completer(id, signal)));
        if (controle !== chargementTitres) return clearTimeout(minuterie);
        titres = uniques(titres.concat(groupes.flat()));
        if (indisponible) mention = "API locale indisponible";
    } else if (resultats.some(liste => !liste?.length)) {
        mention = "Certains sujets sans résultat";
    }

    clearTimeout(minuterie);
    if (ville) {
        const locaux = titres.filter(info => info.local);
        // Dès que possible, limiter la partie entière au lieu demandé.
        // Sinon, garder chaque résultat local et compléter la pluie.
        if (locaux.length >= 6) titres = locaux;
        else if (copieDuFil?.filter(info => info.local).length >= 6) {
            titres = copieDuFil;
            mention = "En mémoire";
        }
    }
    fil = titres.length < 6 ? titres.concat(titresDemo()) : titres;
    if (titres.length >= 6 && titres !== copieDuFil) memoriser(titres);
    decrireSource(mention);
    chargementTitres = null;
    depart.disabled = false;
}

// Un seul fil, limité à l’onglet, pour changer de mode ou recharger la démo.
let copieDuFil = null;
function memoriser(titres) {
    copieDuFil = titres;
    try {
        sessionStorage.setItem("focus.fil", JSON.stringify({ selection, ville, pays, titres }));
    } catch { /* Le stockage est facultatif. */ }
}
try {
    const copie = JSON.parse(sessionStorage.getItem("focus.fil"));
    if (copie?.selection?.length && copie.selection.every(id => tous.includes(id))) {
        selection = copie.selection;
        ville = copie.ville;
        pays = copie.pays;
        copieDuFil = copie.titres;
    }
} catch { /* Première visite. */ }

// La position précise reste dans ce navigateur. On cherche la ville la plus proche
// dans un extrait local de GeoNames, puis on laisse le joueur corriger le résultat.
async function villeProche({ latitude, longitude }) {
    const reponse = await fetch("assets/villes.tsv");
    if (!reponse.ok) throw new Error("Liste indisponible");
    const echelle = Math.cos(latitude * Math.PI / 180);
    let distance = 50; // kilomètres
    let proche = null;
    for (const ligne of (await reponse.text()).split("\n")) {
        const [nom, code, lat, lon] = ligne.split("\t");
        if (Math.abs(lat - latitude) > 0.46) continue;
        const ecart = 111 * Math.hypot(lat - latitude, (lon - longitude) * echelle);
        if (ecart < distance) {
            proche = { nom, code };
            distance = ecart;
        }
    }
    return proche;
}

let rechercheLieu = 0;
function actualiserChoix() {
    const nombre = choixSujets.filter(el => el.checked).length;
    document.getElementById("valider").disabled = nombre === 0 || localiser.disabled;
    document.getElementById("toutes").textContent = nombre === tous.length ? "Tout décocher" : "Tout choisir";
}

function terminerLocalisation(message = "") {
    rechercheLieu++;
    localiser.disabled = false;
    repere.textContent = message;
    actualiserChoix();
}

localiser.addEventListener("click", async () => {
    const demande = ++rechercheLieu;
    localiser.disabled = true;
    repere.textContent = "Recherche de la ville la plus proche…";
    actualiserChoix();
    try {
        const position = await new Promise((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 60000 }));
        if (demande !== rechercheLieu) return;
        const proche = await villeProche(position.coords);
        if (demande !== rechercheLieu) return;
        if (!proche) return terminerLocalisation("Aucune ville proche. Entrez votre ville ou votre région.");
        champVille.value = proche.nom;
        champVille.dataset.pays = ["CA", "FR", "BE", "CH"].includes(proche.code) ? proche.code : "CA";
        terminerLocalisation("Ville suggérée par GeoNames. Vous pouvez la modifier.");
    } catch (erreur) {
        if (demande !== rechercheLieu) return;
        const raison = erreur.code === 1 ? "Localisation refusée." : "Localisation indisponible.";
        terminerLocalisation(raison + " Entrez votre ville ou votre région.");
    }
});

boutonSujets.addEventListener("click", () => {
    champVille.value = ville;
    champVille.dataset.pays = pays;
    choixSujets.forEach(el => { el.checked = selection.includes(el.value); });
    actualiserChoix();
    menuSujets.showModal();
});
champVille.addEventListener("input", () => {
    champVille.dataset.pays = "CA";
    terminerLocalisation();
});
document.getElementById("fermer").addEventListener("click", () => menuSujets.close());
menuSujets.addEventListener("close", () => terminerLocalisation());
document.getElementById("toutes").addEventListener("click", () => {
    const cocher = !choixSujets.every(el => el.checked);
    choixSujets.forEach(el => { el.checked = cocher; });
    actualiserChoix();
});
menuSujets.addEventListener("change", actualiserChoix);
menuSujets.addEventListener("submit", evenement => {
    const lieu = champVille.value.trim().replace(/\s+/g, " ");
    if (lieu && (!/\p{L}/u.test(lieu.split(",")[0]) || /["<>:()]/.test(lieu))) {
        evenement.preventDefault();
        repere.textContent = "Écrivez un nom de ville ou de région, par exemple Montréal.";
        champVille.focus();
        return;
    }
    const choix = choixSujets.filter(el => el.checked).map(el => el.value);
    if (ville !== lieu || pays !== champVille.dataset.pays || selection.join() !== choix.join()) {
        ville = lieu;
        pays = champVille.dataset.pays;
        selection = choix;
        memoriser(null);
    }
    chargerFil();
});
chargerFil();

// Les deux familles de la maquette servent à la lecture et à la pluie.
function composerTitre(info, style) {
    const papier = document.createElement("canvas");
    papier.width = 1000;
    const ctx = papier.getContext("2d");
    const photo = info.image;
    const inverse = style === "noir" || style === "negatif";
    const affiche = Boolean(photo) || style === "noir" || style === "affiche";
    const graisse = style === "medium" ? "500 " : "400 ";
    const caracteres = affiche ? '"League Gothic", sans-serif' : '"PP Neue Montreal Mono", Menlo, monospace';
    const texte = affiche ? info.titre.toLocaleUpperCase("fr-CA") : info.titre;
    const marge = 22;
    const disponible = papier.width - 2 * marge;
    const mots = texte.split(" ");
    let taille = photo ? 76 : affiche ? 126 : 72;
    let lignes;
    // Garder les mots entiers et limiter les retours à la ligne.
    do {
        ctx.font = graisse + taille + "px " + caracteres;
        lignes = [];
        let ligne = "";
        for (const mot of mots) {
            const essai = ligne ? ligne + " " + mot : mot;
            if (ligne && ctx.measureText(essai).width > disponible && !/^[?!:;]$/.test(mot)) {
                lignes.push(ligne);
                ligne = mot;
            } else ligne = essai;
        }
        lignes.push(ligne);
        if (lignes.length <= 4 && lignes.length * taille < (photo ? 230 : 335)) break;
        taille -= 3;
    } while (taille > 32);
    const police = ctx.font;
    const pas = Math.round(taille * (affiche ? 1.02 : 1.12));
    const source = photo || style === "medium";
    const hauteurPhoto = photo ? Math.round(papier.width * photo.naturalHeight / photo.naturalWidth) : 0;
    papier.height = hauteurPhoto + lignes.length * pas + 2 * marge + (source ? 48 : 0);
    ctx.fillStyle = inverse ? "#111" : "#fff";
    ctx.fillRect(0, 0, papier.width, papier.height);
    if (photo) {
        ctx.save();
        ctx.filter = "grayscale(100%) contrast(115%)";
        ctx.drawImage(photo, 0, 0, papier.width, hauteurPhoto);
        ctx.restore();
    }
    ctx.fillStyle = inverse ? "#fff" : "#101010";
    ctx.font = police;
    ctx.textBaseline = "middle";
    lignes.forEach((ligne, i) => ctx.fillText(ligne, marge, hauteurPhoto + marge + (i + 0.49) * pas, disponible));
    if (source) {
        ctx.font = '500 ' + (photo ? 34 : 24) + 'px "PP Neue Montreal Mono", monospace';
        const credit = photo ? info.source : info.source + "  /  " + info.sujet;
        ctx.fillText(credit.toUpperCase(), marge, papier.height - marge - 10, disponible);
    }
    return papier;
}
