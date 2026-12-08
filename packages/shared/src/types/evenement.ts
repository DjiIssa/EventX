/**
 * Types des événements affichés dans l'app acheteur.
 * PROVISOIRE : aucun backend n'existe encore, ces champs sont une proposition
 * côté frontend à valider avec le développeur backend avant l'intégration de
 * l'API Django (noms, formats, unités).
 */
import type { CodePays } from "../donnees/pays";

export type CategorieEvenement =
  | "concert"
  | "festival"
  | "sport"
  | "humour"
  | "theatre"
  | "conference";

// Position GPS en degrés décimaux (WGS 84, comme le GPS et les cartes)
export interface Coordonnees {
  latitude: number;
  longitude: number;
}

export interface Lieu {
  nom: string; // ex. "Palais de la Culture"
  quartier: string; // ex. "Treichville"
  ville: string; // ex. "Abidjan"
  pays: CodePays; // code ISO 3166-1 à deux lettres, ex. "CI"
  capacite: number;
  // Facultatif : sans position fiable, pas de carte (adresse + itinéraire)
  coordonnees?: Coordonnees;
}

export interface Evenement {
  id: string;
  titre: string;
  organisateur?: string; // ex. "Akwaba Prod" (affiché « Organisé par … »)
  artistes: string[];
  categorie: CategorieEvenement;
  genres: string[]; // étiquettes affichées, ex. ["Zouglou"]
  dateDebut: string; // ISO 8601 UTC (Abidjan est à UTC+0 toute l'année)
  ouverturePortes: string; // ISO 8601 UTC
  lieu: Lieu;
  prixMinimum: number; // en FCFA, entier ; 0 = gratuit
  placesTotales: number;
  placesRestantes: number; // fourni par le serveur, jamais calculé par l'app
  description: string;
  couleurAmbiance: string; // teinte dominante de l'affiche (halos, dégradés)
  // Affiche de l'organisateur : URL fournie par l'API, ou ressource locale
  // (require) pour les données de démonstration. Absente : affiche générée.
  affiche?: string | number;
  aLaUne: boolean;
  // Présent seulement pour un événement créé dans EventX par un utilisateur
  // (création du 2026-12-08, voir types/creation.ts)
  creation?: InfosCreation;
}

// Public : dans l'Accueil, Découvrir et la Recherche, après validation par
// l'équipe EventX. Privé : en ligne tout de suite, accessible par lien seulement.
export type Visibilite = "public" | "prive";

// Modération (décision du 2026-12-08) : un événement public attend la
// validation d'un admin ; un privé est publié tout de suite.
export type StatutModeration = "en_attente" | "publie" | "refuse";

export interface InfosCreation {
  creePar: string; // identifiant du profil qui l'a créé
  visibilite: Visibilite;
  statut: StatutModeration;
  dateFin: string; // ISO 8601 UTC
  capacite: number | null; // null : illimitée
}
