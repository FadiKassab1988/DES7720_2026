"""FOCUS · Lance le jeu et transforme les flux RSS de Google Actualités en JSON."""

from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache, partial
from html import unescape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import random
import re
from time import monotonic
import unicodedata
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as XML


# Une recherche par rubrique. OR permet à « Sports » de couvrir plusieurs sports.
MOTS = {
    "tous": "",
    "culture": "culture OR arts OR théâtre OR cinéma OR musée OR concert OR festival OR musique",
    "sports": "sport OR hockey OR soccer OR football OR tennis OR basketball OR natation OR ski",
    "science": "sciences OR chercheurs OR biologie OR astronomie OR physique OR découverte OR laboratoire",
    "techno": 'technologie OR numérique OR "intelligence artificielle" OR cybersécurité OR informatique',
    "societe": "société OR logement OR éducation OR école OR santé OR transport OR justice OR immigration",
    "environnement": "environnement OR climat OR pollution OR biodiversité OR recyclage OR écologie",
    "international": "intitle:diplomatie OR intitle:ONU OR intitle:ambassade OR intitle:Ukraine OR intitle:OTAN OR intitle:réfugiés OR intitle:consulat OR intitle:humanitaire",
    "economie": "économie OR entreprises OR investissement OR emploi OR finances OR commerce OR inflation",
}
DOSSIER = Path(__file__).resolve().parent

# Rubriques équivalentes pour obtenir des titres directement chez deux éditeurs
# quand la recherche agrégée est limitée ou qu'une ville a peu de résultats.
RUBRIQUES = {
    "tous": ("actualites", ""), "culture": ("arts", "culture/"),
    "sports": ("sports", "sport/"), "science": ("actualites/sciences", "sciences/"),
    "techno": ("affaires/techno", "pixels/"), "societe": ("actualites", "societe/"),
    "environnement": ("actualites/environnement", "planete/"),
    "international": ("international", "international/"), "economie": ("affaires", "economie/"),
}


def normaliser(texte):
    # Pour comparer « Trois-Rivières » et « trois rivieres ».
    texte = unicodedata.normalize("NFD", texte.casefold())
    texte = "".join(c for c in texte if not unicodedata.combining(c))
    return " ".join(re.findall(r"\w+", texte))


def url_flux(ville, sujet, pays):
    edition = pays if pays in ("CA", "FR", "BE", "CH") else "CA"
    options = {"hl": "fr-" + edition, "gl": edition, "ceid": edition + ":fr"}
    recherche = ['"' + lieu.strip() + '"' for lieu in ville.split(",") if lieu.strip()]
    if MOTS[sujet]:
        recherche.append("(" + MOTS[sujet] + ")")
    chemin = "https://news.google.com/rss"
    if recherche:
        chemin += "/search"
        options["q"] = " ".join(recherche) + " when:30d"
    return chemin + "?" + urlencode(options)


def extraire(xml, ville, editeur=""):
    # Le nom du média est dans <source> et souvent aussi à la fin du titre.
    lieu = normaliser(ville.split(",")[0])
    deja_vus = set()
    par_source = {}
    for item in XML.fromstring(xml).findall("./channel/item"):
        source = editeur or unescape(item.findtext("source") or "").strip()
        titre = unescape(item.findtext("title") or "")
        titre = " ".join(titre.split()).removesuffix(" - " + source).removesuffix(" | " + source)
        cle = normaliser(titre)
        if not source or not 10 <= len(titre) <= 210 or cle in deja_vus:
            continue
        # Exiger le lieu dans la manchette elle-même, même si le média porte son nom.
        local = bool(lieu) and (" " + lieu + " ") in (" " + cle + " ")
        if lieu and not local and not editeur:
            continue
        deja_vus.add(cle)
        info = {"titre": titre, "source": source, "local": local}
        if editeur:
            # Conserver le lien RSS de la photo avec son titre, sans copier le fichier.
            for media in item:
                if media.tag not in ("enclosure", "{http://search.yahoo.com/mrss/}content"):
                    continue
                lien = media.get("url", "")
                if lien.startswith("https://") and media.get("type", "image/").startswith("image/"):
                    info["photo"] = lien
                    break
        par_source.setdefault(source, []).append(info)

    if editeur:
        return par_source.get(editeur, [])

    # Un premier titre de chaque source, puis un deuxième, et ainsi de suite.
    # Éviter qu'un seul journal remplisse la pluie lorsqu'il publie beaucoup.
    titres = []
    for rang in range(6):
        titres.extend(groupe[rang] for groupe in par_source.values() if rang < len(groupe))
    return titres[:60]


@lru_cache(maxsize=96)
def lire_flux(url, periode):
    # Le numéro de période change toutes les dix minutes et renouvelle le cache.
    requete = Request(url, headers={"User-Agent": "FOCUS/1.0 (UQAM)"})
    with urlopen(requete, timeout=3) as flux:
        return flux.read(2_000_000)


def lire(ville, url, editeur=""):
    try:
        return extraire(lire_flux(url, int(monotonic() // 600)), ville, editeur)
    except (OSError, XML.ParseError, ValueError):
        return []


def chercher(ville, sujet, pays):
    titres = lire(ville, url_flux(ville, sujet, pays))
    if len(titres) < 6:
        presse, monde = RUBRIQUES[sujet]
        with ThreadPoolExecutor(2) as taches:
            a = taches.submit(lire, ville, f"https://www.lapresse.ca/{presse}/rss", "La Presse")
            b = taches.submit(lire, ville, f"https://www.lemonde.fr/{monde}rss_full.xml", "Le Monde")
            titres += a.result() + b.result()
    return titres


def chercher_photos(ville, sujets):
    # Google Actualités fournit surtout du texte. Les éditeurs publient aussi
    # des photos. Une rubrique tirée au sort par média suffit pour la partie.
    presse = RUBRIQUES[random.choice(sujets)][0]
    monde = RUBRIQUES[random.choice(sujets)][1]
    rubrique = random.choice(sujets)
    france = {"tous": "titres", "science": "sciences", "techno": "internet",
              "international": "monde"}.get(rubrique, rubrique)
    flux = {
        "La Presse": f"https://www.lapresse.ca/{presse}/rss",
        "Le Monde": f"https://www.lemonde.fr/{monde}rss_full.xml",
        "franceinfo": f"https://www.franceinfo.fr/{france}.rss",
    }
    if "tous" not in sujets:
        flux["Radio-Canada"] = f"https://ici.radio-canada.ca/info/rss/{random.choice(sujets)}/en-continu"
    with ThreadPoolExecutor(len(flux)) as taches:
        lots = [taches.submit(lire, ville, url, nom) for nom, url in flux.items()]
        photos = [info for lot in lots for info in lot.result() if info.get("photo")]
    random.shuffle(photos)
    # Proposer en priorité les nouvelles de la ville quand il y en a.
    photos.sort(key=lambda info: not info["local"])
    return photos[:32]


class Serveur(SimpleHTTPRequestHandler):
    server_version = "FOCUS/1.0"

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path not in ("/api/manchettes", "/api/photos"):
            return super().do_GET()

        params = parse_qs(url.query)
        ville = " ".join(params.get("ville", [""])[0].split())
        sujet = params.get("sujet", ["tous"])[0]
        pays = params.get("pays", ["CA"])[0]
        sujets = sujet.split(",") if url.path == "/api/photos" else [sujet]
        if (len(sujets) > len(MOTS) or not all(s in MOTS for s in sujets) or pays not in ("CA", "FR", "BE", "CH")
                or len(ville) > 80 or (ville and not normaliser(ville.split(",")[0]))
                or any(c in ville for c in '"<>:()')):
            return self.json(400, {"erreur": "Lieu ou sujet invalide"})
        if url.path == "/api/photos":
            return self.json(200, {"photos": chercher_photos(ville, sujets)})
        titres = chercher(ville, sujet, pays)
        if not titres:
            return self.json(502, {"erreur": "Flux de nouvelles indisponible"})
        self.json(200, {"titres": titres})

    def json(self, statut, donnees):
        contenu = json.dumps(donnees, ensure_ascii=False).encode()
        self.send_response(statut)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(contenu)))
        self.end_headers()
        self.wfile.write(contenu)

    def log_request(self, *args):
        # Ne pas afficher les recherches des joueurs dans le terminal.
        if not getattr(self, "path", "").startswith("/api/"):
            super().log_request(*args)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8077), partial(Serveur, directory=str(DOSSIER))) as serveur:
        print("FOCUS · http://127.0.0.1:8077/ · Ctrl+C pour quitter", flush=True)
        try:
            serveur.serve_forever()
        except KeyboardInterrupt:
            pass
