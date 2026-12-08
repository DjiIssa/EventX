/**
 * Types du mode contrôle (billets contrôlés à l'entrée).
 * PROVISOIRE : aucune API de contrôle n'existe, ces champs sont une proposition
 * côté frontend à valider avec l'équipe backend. Règles non négociables : le
 * verdict est RENDU PAR LE SERVEUR, l'écran ne fait qu'en rendre compte ; un
 * QR décodé n'est jamais une preuve ; un compte non désigné ne valide rien.
 */

export interface Porte {
  lettre: string; // "A", "B", "C"
  libelle: string; // ex. "Carré Or · VIP"
}

// Mission confiée par l'organisateur (invitation rattachée à un événement)
export interface MissionControle {
  invitation: string;
  evenementTitre: string;
  evenementDate: string; // ISO 8601 UTC
  lieuNom: string;
  organisateur: string;
  portes: Porte[];
  billetsEnregistres: number; // taille de la liste synchronisée
  synchroniseeA: string; // heure affichée, ex. "17:44"
}

export interface CompteursPorte {
  entres: number;
  refuses: number;
}

export type MotifRefus =
  | "autre-evenement"
  | "code-inconnu"
  | "billet-annule"
  | "commande-remboursee";

export type VerdictControle =
  | {
      type: "valide";
      categorie: string;
      porte: string;
      titulaire: string;
      code: string;
      rang: string; // ex. "billet 1 sur 2"
    }
  | {
      type: "deja-scanne";
      categorie: string;
      code: string;
      premierPassage: { heure: string; porte: string };
    }
  | { type: "refuse"; motif: MotifRefus; detail?: string }
  | { type: "autre-porte"; porteAttendue: string; categorie: string };

export interface ResultatControle {
  verdict: VerdictControle;
  compteurs: CompteursPorte; // renvoyés par le serveur avec chaque verdict
}

export interface ScanRecent {
  id: string;
  code: string; // peut être "inconnu"
  heure: string;
  verdict: VerdictControle["type"];
}
