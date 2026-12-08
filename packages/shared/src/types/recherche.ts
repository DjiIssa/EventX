/**
 * Types de la recherche d'événements (maquettes A4, A6, A7).
 * PROVISOIRE, comme types/evenement.ts : aucun endpoint de recherche n'existe
 * encore ; noms et formats à valider avec le backend (contrat d'API, ARC-04).
 */
import type { CategorieEvenement, Evenement } from "./evenement";

export type PeriodeRecherche = "ce-soir" | "ce-week-end" | "cette-semaine" | "ce-mois-ci";

export interface FiltresRecherche {
  periode: PeriodeRecherche | null; // un seul choix
  categories: CategorieEvenement[]; // plusieurs choix possibles
  prixMaximum: number | null; // en FCFA : billet le moins cher ≤ ce montant
  communes: string[]; // ex. "Treichville" (Lieu.quartier)
}

export interface CriteresRecherche {
  texte: string; // recherche validée (pas la saisie en cours)
  filtres: FiltresRecherche;
}

export interface ResultatsRecherche {
  evenements: Evenement[];
  total: number;
}

export interface SuggestionArtiste {
  nom: string;
  datesAVenir: number;
}

export interface SuggestionLieu {
  nom: string;
  quartier: string;
  evenements: number;
}

/** Résultats typés affichés pendant la saisie (A4). */
export interface SuggestionsRecherche {
  texte: string; // saisie à laquelle ces suggestions répondent
  artistes: SuggestionArtiste[];
  evenements: Evenement[];
  lieux: SuggestionLieu[];
  total: number; // nombre d'événements trouvés pour cette saisie
}
