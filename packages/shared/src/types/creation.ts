/**
 * Création d'un événement par un utilisateur (2026-12-08, d'après
 * context/design/CreaEvent.mp4). PROVISOIRE : aucune API de création
 * n'existe ; ces champs sont une proposition à valider avec le backend.
 * Gratuit seulement en V1 : aucun champ de prix.
 */
import type { CategorieEvenement, Lieu, Visibilite } from "./evenement";

export interface BrouillonEvenement {
  titre: string;
  dateDebut: string; // ISO 8601 UTC (heure d'Abidjan, UTC+0)
  dateFin: string; // ISO 8601 UTC
  lieu: Lieu | null;
  description: string;
  categorie: CategorieEvenement | null;
  visibilite: Visibilite;
  capacite: number | null; // null : illimitée
  // Photo choisie sur le téléphone (URI locale). Absente : affiche générée.
  affiche?: string;
}

// Champ du formulaire concerné par une erreur (pour le signaler à l'écran)
export type ChampBrouillon = "titre" | "dates" | "lieu" | "categorie" | "capacite" | "description";

export interface ErreurBrouillon {
  champ: ChampBrouillon;
  message: string;
}
