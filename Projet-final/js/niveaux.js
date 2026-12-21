// FOCUS · Cinq manchettes fictives, écrites pour le jeu.
// Chaque question porte sur un détail du texte. Les quatre choix sont mélangés à l’écran.
// Le délai règle le temps entre deux titres de la pluie quand on reste dans le cadre.
const niveaux = [
    {
        duree: 15, ambiance: "Pluie légère", delai: 2.4, limite: 3, rythme: 0.68,
        titre: "À Montréal, les transports en commun seront gratuits tous les dimanches de juillet",
        question: "Quel jour pourra-t-on voyager gratuitement ?",
        reponse: "Le dimanche",
        autres: ["Le mercredi", "Le vendredi", "Le samedi"]
    },
    {
        duree: 15, ambiance: "La pluie s’accélère", delai: 1.9, limite: 5, rythme: 0.77,
        titre: "À Sherbrooke, les concerts du midi quittent le parc pour s’installer dans une ancienne gare",
        question: "Où auront lieu les concerts du midi ?",
        reponse: "Dans une ancienne gare",
        autres: ["Dans un parc", "Dans une église", "Dans une bibliothèque"]
    },
    {
        duree: 20, ambiance: "La pluie de manchettes", delai: 1.5, limite: 8, rythme: 0.85,
        titre: "À Trois-Rivières, le cinéma en plein air attire deux fois plus de spectateurs depuis que les séances commencent une heure plus tôt",
        question: "Quel changement a attiré plus de spectateurs ?",
        reponse: "Des séances plus tôt",
        autres: ["Des films plus courts", "Des billets moins chers", "Des séances plus tard"]
    },
    {
        duree: 20, ambiance: "Les titres se superposent", delai: 1.05, limite: 12, rythme: 1,
        titre: "À Québec, 18 écoles se partagent 600 vélos, dont 120 sont réservés aux élèves qui habitent à plus de trois kilomètres",
        question: "Combien de vélos sont réservés aux élèves les plus éloignés ?",
        reponse: "120 vélos",
        autres: ["18 vélos", "480 vélos", "600 vélos"]
    },
    {
        duree: 25, ambiance: "La pluie atteint son maximum", delai: 0.62, limite: 16, rythme: 1.15,
        titre: "Pour la Nuit des musées à Montréal, les ateliers de gravure ouvriront à 18 h et les réserves de photos à 21 h. Les visites des toits sont annulées.",
        question: "Quelle visite reste prévue à 21 h ?",
        reponse: "Les réserves de photos",
        autres: ["Les ateliers de gravure", "Les toits du musée", "Les salles de peinture"]
    }
];
