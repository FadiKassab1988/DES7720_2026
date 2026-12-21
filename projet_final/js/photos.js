// FOCUS · Le navigateur charge les photos directement chez les éditeurs.
// Seules quelques images sont préparées à l’avance. Aucun fichier à importer.
let album = null;

async function chargerPhotos(sujets, lieu) {
    const serie = { liens: [], pretes: [], enCours: 0 };
    album = serie;
    let articles = [];
    try {
        const params = new URLSearchParams({ sujet: sujets.join(","), ville: lieu });
        const reponse = await fetch("api/photos?" + params);
        if (reponse.ok) articles = (await reponse.json()).photos;
    } catch { /* Sur un serveur statique, essayer les flux directs. */ }
    if (!articles.length && serie === album) {
        const id = selection[Math.floor(Math.random() * selection.length)];
        articles = await completer(id);
    }
    // Donner la priorité à la ville et ne jamais répéter une même photo dans le lot.
    const vues = new Set();
    for (const info of articles) {
        if (!info.photo?.startsWith("https://") || vues.has(info.photo)) continue;
        vues.add(info.photo);
        serie.liens.push(info);
    }
    preparerPhotos(serie);
}

function preparerPhotos(serie) {
    // Un changement de sujets invalide la sélection précédente.
    if (serie !== album) return;
    while (serie.liens.length && serie.pretes.length + serie.enCours < 8) {
        const info = serie.liens.shift();
        const photo = new Image();
        photo.referrerPolicy = "no-referrer";
        photo.decoding = "async";
        serie.enCours++;
        photo.onload = photo.onerror = () => {
            serie.enCours--;
            if (photo.naturalWidth >= 180 && photo.naturalHeight >= 90) {
                serie.pretes.push({ ...info, image: photo });
            }
            preparerPhotos(serie);
        };
        photo.src = info.photo;
    }
}

function prochainePhoto(occupes, enVol) {
    if (!album) return;
    let index = album.pretes.findIndex(info => !occupes.has(info.titre));
    if (index < 0) index = album.pretes.findIndex(info => !enVol.has(info.titre));
    if (index < 0) return;
    const [info] = album.pretes.splice(index, 1);
    // Recycler le lien en fin de lot sans conserver toutes les photos en mémoire.
    const { image, ...lien } = info;
    album.liens.push(lien);
    preparerPhotos(album);
    return info;
}
