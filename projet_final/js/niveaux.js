// VU OU LU · Brèves fictives. « preuve » désigne la phrase à relire après la réponse.
// Une seule question est tirée à la fin de chaque lecture.
const niveaux = [
    {
        duree: 15, ambiance: "Bruit léger", delai: 1.75, limite: 4, rythme: 0.88,
        titre: "Un canard prend le bus",
        phrases: [
            "À Montréal, un canard est monté dans le 55 devant le marché Jean-Talon.",
            "Le chauffeur lui a offert du pain, sans succès.",
            "Une passagère l’a fait descendre en imitant le cri d’une cane."
        ],
        questions: [
            { question: "Qui a fait descendre le canard ?", reponse: "Une passagère", preuve: 2,
              autres: ["Le chauffeur", "Un contrôleur", "Une marchande"] },
            { question: "Où le canard est-il monté ?", reponse: "Au marché Jean-Talon", preuve: 0,
              autres: ["Au marché Atwater", "Au parc Jarry", "À la gare Centrale"] },
            { question: "Qu’a tenté le chauffeur ?", reponse: "Offrir du pain", preuve: 1,
              autres: ["Imiter une cane", "Klaxonner", "Ouvrir une fenêtre"] }
        ]
    },
    {
        duree: 15, ambiance: "Du bruit en coulisses", delai: 1.42, limite: 6, rythme: 0.96,
        titre: "Concerts de minuit à Sherbrooke",
        phrases: [
            "Depuis trois nuits, du piano résonne dans l’ancienne gare.",
            "La caméra de l’entrée montre un chat endormi.",
            "Celle de la scène a filmé le pianiste, un raton laveur qui cherchait du maïs soufflé entre les touches."
        ],
        questions: [
            { question: "Que voit-on à l’entrée de la gare ?", reponse: "Un chat endormi", preuve: 1,
              autres: ["Un raton laveur", "Un gardien assoupi", "Un piano renversé"] },
            { question: "Que cherchait le pianiste ?", reponse: "Du maïs soufflé", preuve: 2,
              autres: ["Des arachides", "Des miettes de pain", "Des graines de tournesol"] },
            { question: "Depuis combien de nuits entend-on le piano ?", reponse: "Trois nuits", preuve: 0,
              autres: ["Deux nuits", "Quatre nuits", "Sept nuits"] }
        ]
    },
    {
        duree: 20, ambiance: "Ça déborde", delai: 1.16, limite: 8, rythme: 1.02,
        titre: "Un film à dormir debout",
        phrases: [
            "À Trois-Rivières, un cinéma a offert une place gratuite à quiconque resterait éveillé pendant un film de six heures sur les ronds-points.",
            "Sur les trente spectateurs, seuls deux ont tenu jusqu’au générique.",
            "Le projectionniste, lui, s’est endormi dès la deuxième bande-annonce."
        ],
        questions: [
            { question: "Quand le projectionniste s’est-il endormi ?", reponse: "Pendant les bandes-annonces", preuve: 2,
              autres: ["À la première scène", "À l’entracte", "Pendant le générique"] },
            { question: "Combien de spectateurs ont gagné une place ?", reponse: "Deux", preuve: 1,
              autres: ["Six", "Trente", "Aucun"] },
            { question: "Quel était le sujet du film ?", reponse: "Les ronds-points", preuve: 0,
              autres: ["Les pistes cyclables", "Les stationnements", "Les feux de circulation"] }
        ]
    },
    {
        duree: 20, ambiance: "Avis de rafales", delai: 0.92, limite: 11, rythme: 1.11,
        titre: "La course la plus lente de Québec",
        phrases: [
            "À Québec, le dernier cycliste à franchir la ligne gagne, à condition de ne jamais poser le pied au sol.",
            "Alice a terminé en huit minutes, Malik en onze et Zoé en neuf.",
            "Le jury a disqualifié Malik pour avoir pris appui sur un lampadaire."
        ],
        questions: [
            { question: "Qui a remporté la course après la décision du jury ?", reponse: "Zoé", preuve: 1,
              explication: "Malik est disqualifié. Avec neuf minutes contre huit pour Alice, Zoé arrive la dernière et gagne.",
              autres: ["Alice", "Malik", "Personne"] },
            { question: "Pourquoi Malik a-t-il été disqualifié ?", reponse: "Il s’est appuyé sur un poteau", preuve: 2,
              autres: ["Il a posé le pied au sol", "Il a coupé le parcours", "Il est parti trop tôt"] },
            { question: "Quel temps a réalisé Alice ?", reponse: "Huit minutes", preuve: 1,
              autres: ["Neuf minutes", "Dix minutes", "Onze minutes"] }
        ]
    },
    {
        duree: 25, ambiance: "Tempête de nouvelles", delai: 0.70, limite: 14, rythme: 1.2,
        titre: "Un chef-d’œuvre disparaît deux fois",
        phrases: [
            "À la Nuit des musées de Montréal, une visiteuse a oublié son gant rouge sur un socle vide à 18 h.",
            "À 19 h, un gardien l’a déposé aux objets trouvés.",
            "À 20 h, le conservateur a exposé une copie en laine bleue.",
            "À la fermeture, la visiteuse a récupéré l’original et acheté la copie."
        ],
        questions: [
            { question: "Qu’y avait-il sur le socle à 19 h 30 ?", reponse: "Rien", preuve: 1,
              explication: "Le gardien a retiré le gant à 19 h. La copie n’a pris sa place qu’à 20 h.",
              autres: ["Le gant rouge", "Le gant bleu", "Les deux gants"] },
            { question: "Quel objet la visiteuse a-t-elle payé ?", reponse: "La copie bleue", preuve: 3,
              explication: "La visiteuse a récupéré son gant rouge et acheté la copie en laine bleue.",
              autres: ["Le gant rouge", "Les deux gants", "Le socle vide"] },
            { question: "Qui a remis un gant sur le socle ?", reponse: "Le conservateur", preuve: 2,
              autres: ["Le gardien", "La visiteuse", "Le guide"] }
        ]
    }
];
