#!/bin/zsh
# Démarrage depuis le Finder, même si le dossier du projet a été déplacé.
cd -- "${0:A:h}" || exit 1
adresse=http://127.0.0.1:8078/
if entetes=$(/usr/bin/curl --silent --head --max-time 2 "$adresse"); then
    if [[ "$entetes" == *"Server: FOCUS/"* ]]; then
        exec /usr/bin/open "$adresse"
    fi
    print "Le port 8078 est occupé. Fermez l’ancien serveur avant de lancer FOCUS."
    exit 1
fi
(sleep 1 && /usr/bin/open "$adresse") &
exec python3 -B serveur.py
