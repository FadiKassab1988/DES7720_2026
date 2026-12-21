// VU OU LU · Une bande sonore construite à partir des événements du jeu.
// Les sources sont synthétisées dans le navigateur. Aucun fichier son à charger.
const niveauSon = 0.42; // Volume général, entre 0 et 1.

function creerInstruments(contexte) {
    const volume = contexte.createGain();
    volume.gain.value = niveauSon;
    volume.connect(contexte.destination);

    // Une brève réserve de bruit. Chaque froissement en lit un morceau différent.
    const bruit = contexte.createBuffer(1, contexte.sampleRate, contexte.sampleRate);
    const donnees = bruit.getChannelData(0);
    for (let i = 0; i < donnees.length; i++) donnees[i] = 2 * Math.random() - 1;

    function note(sortie, debut, frequence, duree, force) {
        const oscillateur = contexte.createOscillator();
        oscillateur.frequency.value = frequence;
        const enveloppe = contexte.createGain();
        enveloppe.gain.setValueAtTime(0, debut);
        enveloppe.gain.linearRampToValueAtTime(force, debut + 0.004);
        enveloppe.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
        oscillateur.connect(enveloppe).connect(sortie);
        oscillateur.start(debut);
        oscillateur.stop(debut + duree);
    }

    function texture(sortie, debut, duree, frequence, force) {
        const source = contexte.createBufferSource();
        source.buffer = bruit;
        const filtre = contexte.createBiquadFilter();
        filtre.type = "bandpass";
        filtre.frequency.setValueAtTime(frequence, debut);
        filtre.frequency.exponentialRampToValueAtTime(frequence * 0.54, debut + duree);
        filtre.Q.value = 0.95;
        const enveloppe = contexte.createGain();
        enveloppe.gain.setValueAtTime(0, debut);
        enveloppe.gain.linearRampToValueAtTime(force, debut + duree * 0.13);
        enveloppe.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
        source.connect(filtre).connect(enveloppe).connect(sortie);
        source.start(debut, Math.random() * 0.5, duree);
    }

    let derniereChute = -1;
    function chute(x, photo, intensite, debut = contexte.currentTime) {
        // En rafale, un seul son par tranche de 110 ms suffit.
        if (debut - derniereChute < 0.11) return;
        derniereChute = debut;
        const stereo = contexte.createStereoPanner();
        stereo.pan.value = Math.max(-0.8, Math.min(0.8, (x - 0.5) * 1.45));
        stereo.connect(volume);
        const force = 0.62 + 0.33 * intensite;
        if (photo) {
            // Le double déclic d’un obturateur.
            texture(stereo, debut, 0.052, 3200, force * 0.7);
            note(stereo, debut, 440, 0.056, force * 0.26);
            texture(stereo, debut + 0.077, 0.084, 1850, force * 0.65);
            note(stereo, debut + 0.077, 225, 0.075, force * 0.27);
        } else {
            // Le papier glisse, puis se froisse en trois petits plis.
            const timbre = 1650 + Math.random() * 850 + 700 * intensite;
            texture(stereo, debut, 0.31, timbre, force * 0.45);
            for (let i = 0; i < 3; i++) {
                const pli = debut + 0.036 + i * 0.035 + Math.random() * 0.025;
                texture(stereo, pli, 0.056 + Math.random() * 0.04, timbre * 1.65, force * 0.22);
            }
        }
    }

    function reponse(juste, debut = contexte.currentTime) {
        // Un intervalle ascendant ou descendant, à volume modéré.
        note(volume, debut, juste ? 523.25 : 329.63, 0.48, 0.21);
        note(volume, debut + 0.125, juste ? 783.99 : 246.94, 0.65, 0.18);
    }

    return { chute, reponse, volume };
}

const sonJeu = (() => {
    const bouton = document.getElementById("son");
    let contexte;
    let instruments;
    let actif = false;

    function reglerVolume() {
        if (!instruments) return;
        const gain = instruments.volume.gain;
        gain.setTargetAtTime(actif && !document.hidden ? niveauSon : 0, contexte.currentTime, 0.009);
    }

    function afficherEtatSon() {
        bouton.setAttribute("aria-pressed", String(actif));
        bouton.title = actif ? "Couper le son (S)" : "Activer le son (S)";
    }

    async function basculerSon() {
        if (actif) {
            actif = false;
            reglerVolume();
            afficherEtatSon();
            return;
        }
        try {
            // L’autorisation de démarrer le son vient du clic ou de la touche S.
            if (!contexte) {
                const Contexte = window.AudioContext || window.webkitAudioContext;
                contexte = new Contexte();
                instruments = creerInstruments(contexte);
            }
            if (contexte.state !== "running") await contexte.resume();
            actif = true;
            reglerVolume();
            afficherEtatSon();
            instruments.chute(0.5, false, 0.2);
        } catch {
            actif = false;
            reglerVolume();
            afficherEtatSon();
            bouton.title = "Son indisponible";
            bouton.setAttribute("aria-label", bouton.title);
            bouton.disabled = true;
        }
    }

    bouton.addEventListener("click", basculerSon);
    document.addEventListener("keydown", evenement => {
        if (evenement.repeat || evenement.ctrlKey || evenement.altKey || evenement.metaKey) return;
        if (document.getElementById("rubriques").open) return;
        if (evenement.key.toLowerCase() === "s") bouton.click();
    });
    document.addEventListener("visibilitychange", reglerVolume);
    window.addEventListener("pagehide", () => {
        actif = false;
        reglerVolume();
        afficherEtatSon();
        contexte?.suspend();
    });

    return {
        chute(x, photo, intensite) {
            if (actif && !document.hidden) instruments.chute(x, photo, intensite);
        },
        reponse(juste) {
            if (actif && !document.hidden) instruments.reponse(juste);
        }
    };
})();
