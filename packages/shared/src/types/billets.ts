/**
 * Types de l'onglet « Billets » et de l'écran « Mon billet ».
 * PROVISOIRE : aucun backend de billets n'existe encore, ces champs sont une
 * proposition côté frontend à valider avec l'équipe backend (noms, formats).
 * Le statut d'un billet, son QR et son porteur sont décidés par le serveur ;
 * un QR n'est qu'une référence, jamais une preuve de validité.
 */

export type StatutGroupeBillets = "valide" | "utilise" | "annule" | "non-utilise";

export interface BilletDetenu {
  id: string;
  code: string; // 8 caractères lisibles sous le QR, ex. "EVX-8K42-P1-01"
  categorie: string; // ex. "Carré Or"
  porte: string; // ex. "B"
  titulaire: string;
  jetonQr: string; // jeton signé par le serveur, encodé dans le QR (statique)
}

// Résumé de l'événement tel qu'affiché dans « Billets » (copie serveur)
export interface EvenementDeBillet {
  id: string;
  titre: string;
  dateDebut: string; // ISO 8601 UTC
  ouverturePortes: string;
  lieuNom: string;
  lieuQuartier: string;
  couleurAmbiance: string;
}

// Les billets d'une même commande, pour un même événement
export interface GroupeBillets {
  commande: string; // référence de commande, ex. "CMD-7Q4M2K81"
  evenement: EvenementDeBillet;
  resume: string; // ex. "2 × Carré Or" ou "2 sièges · B-02, B-03"
  statut: StatutGroupeBillets;
  detailScan?: string; // ex. "Scannés à 20:41 et 20:42 · Porte A" (billets utilisés)
  billets: BilletDetenu[];
}

export interface MesBillets {
  aVenir: GroupeBillets[]; // du plus proche au plus lointain
  passes: GroupeBillets[]; // du plus récent au plus ancien
  // Numéro lié au compte, rappelé dans l'état vide (« les billets achetés avec le… »)
  numero: string | null;
}
