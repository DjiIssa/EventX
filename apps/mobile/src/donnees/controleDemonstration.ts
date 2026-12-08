/**
 * DONNÉES DE DÉMONSTRATION du mode contrôle. Rien ici n'est réel. À supprimer
 * avec le drapeau DONNEES_DEMONSTRATION_ACTIVES le jour de l'intégration de
 * l'API : l'invitation, les portes, les compteurs et les verdicts viendront
 * du serveur.
 */
import type { MissionControle } from "@eventx/shared/types/controle";

// Seule invitation valide de la démonstration : eventxapp://controle/demo
export const INVITATION_DEMO = "demo";
export const NUMERO_CONTROLEUR_DEMO = "+225 05 44 21 09 87";

export const MISSION_DEMO: MissionControle = {
  invitation: INVITATION_DEMO,
  evenementTitre: "Didi B Au Mood Tour Abidjan",
  evenementDate: "2026-10-17T20:00:00Z",
  lieuNom: "Palais des Sports",
  organisateur: "Akwaba Prod",
  portes: [
    { lettre: "A", libelle: "Pelouse" },
    { lettre: "B", libelle: "Carré Or · VIP" },
    { lettre: "C", libelle: "Tribune" },
  ],
  billetsEnregistres: 4812,
  synchroniseeA: "17:44",
};

// Porte attendue pour chaque catégorie de billets de la démonstration
export const PORTE_PAR_CATEGORIE: Record<string, string> = {
  "Carré Or": "B",
  "Gradin VIP": "B",
  "Fosse debout": "A",
  Pelouse: "A",
  "Tribune Est": "C",
  "Tribune B": "C",
};

// Compteurs de départ de chaque porte (le serveur les tient à jour)
export const COMPTEURS_DEPART_DEMO = { A: { entres: 988, refuses: 3 }, B: { entres: 1204, refuses: 7 }, C: { entres: 640, refuses: 2 } } as const;
