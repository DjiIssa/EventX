/**
 * DONNÉES DE DÉMONSTRATION : événements « vitrine » pour développer et montrer
 * les écrans tant que l'API Django n'expose pas d'événements. Rien ici n'est
 * réel (artistes, lieux, prix, places). À supprimer, avec le drapeau
 * DONNEES_DEMONSTRATION_ACTIVES (constants/fonctionnalites.ts), le jour de
 * l'intégration de l'API. Elles ne sont lues que par services/evenements.ts
 * et services/billetterie.ts.
 */

import type { OffreBilletterie } from "@eventx/shared/types/billetterie";
import type { Evenement } from "@eventx/shared/types/evenement";

// Dates relatives au jour du lancement : la démo reste « à venir » quel que
// soit le jour où on l'ouvre. Heure en UTC (Abidjan est à UTC+0).
export function dansJours(jours: number, heure: number, minutes = 0): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + jours);
  date.setUTCHours(heure, minutes, 0, 0);
  return date.toISOString();
}

export const EVENEMENTS_DEMO: Evenement[] = [
  {
    id: "didi-b-mood-tour",
    titre: "Didi B Au Mood Tour Abidjan",
    organisateur: "Akwaba Prod",
    artistes: ["Didi B"],
    categorie: "concert",
    genres: ["Rap ivoire"],
    dateDebut: dansJours(5, 20),
    ouverturePortes: dansJours(5, 18, 30),
    lieu: {
      nom: "Palais des Sports",
      quartier: "Treichville",
      ville: "Abidjan",
      pays: "CI",
      capacite: 12000,
      // Position relevée sur OpenStreetMap (objet du lieu lui-même, octobre 2026)
      coordonnees: { latitude: 5.2980673, longitude: -4.0054538 },
    },
    prixMinimum: 12000,
    placesTotales: 12000,
    placesRestantes: 964,
    description:
      "Didi B revient à Abidjan pour la clôture du Mood Tour, avec l'orchestre complet et trois invités surprise. Première partie à 19h15.",
    couleurAmbiance: "#B8860B",
    // Affiche réelle d'un autre événement retirée le 2026-12-08 (refonte P0 :
    // droits non acquis, texte contraire à la fiche) : affiche générée à la
    // place. Fichier archivé dans fonc_obsolete/photos/.
    aLaUne: false,
  },
  {
    id: "nuit-coupe-decale",
    titre: "Nuit du Coupé Décalé",
    artistes: ["Molare", "Debordo", "Kedjevara", "DJ Lewis"],
    categorie: "concert",
    genres: ["Coupé-décalé"],
    dateDebut: dansJours(4, 22),
    ouverturePortes: dansJours(4, 20, 30),
    lieu: {
      nom: "Palais de la Culture",
      quartier: "Treichville",
      ville: "Abidjan",
      pays: "CI",
      capacite: 5000,
      // Position relevée sur OpenStreetMap (objet du lieu lui-même, octobre 2026)
      coordonnees: { latitude: 5.312254, longitude: -4.0125803 },
    },
    prixMinimum: 10000,
    placesTotales: 5000,
    placesRestantes: 84,
    description:
      "Une nuit entière de coupé décalé avec les figures du genre. Sol debout, bars sur place.",
    couleurAmbiance: "#C2410C",
    // Affiche réelle d'un autre événement retirée le 2026-12-08 (refonte P0 :
    // droits non acquis, texte contraire à la fiche) : affiche générée à la
    // place. Fichier archivé dans fonc_obsolete/photos/.
    aLaUne: true,
  },
  {
    id: "asec-africa-sports",
    titre: "ASEC Mimosas VS Africa Sports",
    artistes: [],
    categorie: "sport",
    genres: ["Football"],
    dateDebut: dansJours(2, 16),
    ouverturePortes: dansJours(2, 14),
    lieu: {
      nom: "Stade Félix Houphouët-Boigny",
      quartier: "Plateau",
      ville: "Abidjan",
      pays: "CI",
      capacite: 35000,
      // Position relevée sur OpenStreetMap (objet du lieu lui-même, octobre 2026)
      coordonnees: { latitude: 5.3283047, longitude: -4.0185225 },
    },
    prixMinimum: 5000,
    placesTotales: 35000,
    placesRestantes: 12400,
    description:
      "Le derby abidjanais. Places assises numérotées en tribunes, choix du siège sur le plan.",
    couleurAmbiance: "#15803D",
    // Affiche réelle d'un autre événement retirée le 2026-12-08 (refonte P0 :
    // droits non acquis, texte contraire à la fiche) : affiche générée à la
    // place. Fichier archivé dans fonc_obsolete/photos/.
    aLaUne: false,
  },
  {
    id: "festival-akwaba-jour-1",
    titre: "Festival Akwaba · Jour 1",
    organisateur: "Akwaba Prod",
    artistes: ["Plateau Live", "Kora Band"],
    categorie: "festival",
    genres: ["Festival"],
    dateDebut: dansJours(11, 19),
    ouverturePortes: dansJours(11, 17, 30),
    lieu: {
      nom: "Parc des Expositions",
      quartier: "Port-Bouët",
      ville: "Abidjan",
      pays: "CI",
      capacite: 8000,
    },
    prixMinimum: 5000,
    placesTotales: 8000,
    placesRestantes: 4784,
    description:
      "Une soirée en plein air avec plusieurs scènes. Places sans siège : choisis ta zone sur le plan du parc, espace public compris.",
    couleurAmbiance: "#7C3AED",
    aLaUne: false,
  },
  // Hors d'Abidjan : montre le choix de ville de l'accueil
  {
    id: "festival-gbeke",
    titre: "Festival Gbêkê Vibes",
    organisateur: "Centre Culturel de Bouaké",
    artistes: ["Serge Beynaud", "Josey", "Himra"],
    categorie: "festival",
    genres: ["Musiques urbaines"],
    dateDebut: dansJours(12, 17),
    ouverturePortes: dansJours(12, 15),
    lieu: {
      nom: "Place de la Paix",
      quartier: "Centre",
      ville: "Bouaké",
      pays: "CI",
      capacite: 8000,
    },
    prixMinimum: 5000,
    placesTotales: 8000,
    placesRestantes: 5200,
    description:
      "Deux scènes en plein air au cœur de Bouaké, des stands de cuisine locale et une fin de soirée DJ.",
    couleurAmbiance: "#7C3AED",
    aLaUne: false,
  },
];

export const OFFRES_DEMO: Record<string, OffreBilletterie> = {
  "didi-b-mood-tour": {
    evenementId: "didi-b-mood-tour",
    limiteParCommande: 6,
    categories: [
      {
        id: "carre-or",
        nom: "Carré Or",
        description: "Places assises · accès prioritaire",
        prix: 45000,
        placesRestantes: 84,
        alerteDisponible: false,
      },
      {
        id: "gradin-vip",
        nom: "Gradin VIP",
        description: "Vue centrale · boisson offerte",
        prix: 25000,
        placesRestantes: 312,
        alerteDisponible: false,
      },
      {
        id: "fosse-debout",
        nom: "Fosse debout",
        description: "Accès libre, sans place assise",
        prix: 12000,
        placesRestantes: 568,
        alerteDisponible: false,
      },
      {
        id: "tribune-est",
        nom: "Tribune Est",
        description: "Épuisé · alerte disponible",
        prix: 18000,
        placesRestantes: 0,
        alerteDisponible: true,
      },
    ],
  },
  "nuit-coupe-decale": {
    evenementId: "nuit-coupe-decale",
    limiteParCommande: 6,
    categories: [
      {
        id: "carre-or",
        nom: "Carré Or",
        description: "Zone réservée · bar dédié",
        prix: 25000,
        placesRestantes: 84,
        alerteDisponible: false,
      },
      {
        id: "pelouse",
        nom: "Pelouse debout",
        description: "Accès libre, sans place assise",
        prix: 10000,
        placesRestantes: 0,
        alerteDisponible: true,
      },
    ],
  },
  "festival-akwaba-jour-1": {
    evenementId: "festival-akwaba-jour-1",
    limiteParCommande: 6,
    categories: [
      {
        id: "carre-or",
        nom: "Carré Or",
        description: "Espace réservé devant la scène",
        prix: 25000,
        placesRestantes: 84,
        alerteDisponible: false,
      },
      {
        id: "fosse",
        nom: "Fosse · accès public",
        description: "Devant la scène, sans place assise",
        prix: 10000,
        placesRestantes: 1500,
        alerteDisponible: false,
      },
      {
        id: "pelouse",
        nom: "Pelouse · accès public",
        description: "Espace ouvert, sans place assise",
        prix: 5000,
        placesRestantes: 3200,
        alerteDisponible: false,
      },
    ],
  },
  "festival-gbeke": {
    evenementId: "festival-gbeke",
    limiteParCommande: 6,
    categories: [
      {
        id: "pass-vip",
        nom: "Pass VIP",
        description: "Espace réservé · accès backstage",
        prix: 20000,
        placesRestantes: 150,
        alerteDisponible: false,
      },
      {
        id: "entree-simple",
        nom: "Entrée simple",
        description: "Accès aux deux scènes",
        prix: 5000,
        placesRestantes: 5050,
        alerteDisponible: false,
      },
    ],
  },
  "asec-africa-sports": {
    evenementId: "asec-africa-sports",
    limiteParCommande: 6,
    categories: [
      {
        id: "tribune-ouest",
        nom: "Tribune Ouest · Loge",
        description: "Places assises · accès prioritaire",
        prix: 25000,
        placesRestantes: 420,
        alerteDisponible: false,
      },
      {
        id: "tribune-est",
        nom: "Tribune Est",
        description: "Places assises · vue latérale",
        prix: 15000,
        placesRestantes: 2600,
        alerteDisponible: false,
      },
      {
        id: "tribune-nord-sud",
        nom: "Tribunes Nord et Sud",
        description: "Places assises derrière les buts",
        prix: 10000,
        placesRestantes: 5400,
        alerteDisponible: false,
      },
      {
        id: "virage",
        nom: "Virages",
        description: "Places debout, ambiance supporters",
        prix: 5000,
        placesRestantes: 4400,
        alerteDisponible: false,
      },
    ],
  },
};
