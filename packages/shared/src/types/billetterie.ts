/**
 * Types du parcours d'achat (choix des billets, plan de salle, paiement).
 * PROVISOIRE : aucun backend n'existe encore, ces champs sont une proposition
 * côté frontend à valider avec l'équipe backend avant l'intégration de l'API
 * (noms, formats, unités). Règle d'or : prix, frais, total, disponibilités et
 * statut de paiement viennent du serveur ; l'app les affiche, ne les décide jamais.
 */

export interface CategorieBillet {
  id: string;
  nom: string; // ex. "Carré Or"
  description: string; // ex. "Places assises · accès prioritaire"
  prix: number; // FCFA, entier, par billet
  placesRestantes: number; // 0 = épuisée
  alerteDisponible: boolean; // « M'alerter » proposé quand la catégorie est épuisée
}

export interface OffreBilletterie {
  evenementId: string;
  categories: CategorieBillet[];
  limiteParCommande: number; // hypothèse D10 du design, à confirmer côté produit
}

// --- Panier, devis, réservation ---

// id de catégorie → quantité
export type QuantitesBillets = Record<string, number>;

export interface Panier {
  evenementId: string;
  quantites: QuantitesBillets;
}

export interface LigneDevis {
  libelle: string; // ex. "2 × Carré Or"
  montant: number;
}

// Calculé par le serveur : « total frais compris », figé dès l'étape 1
export interface Devis {
  lignes: LigneDevis[];
  fraisService: number;
  total: number;
  quantiteBillets: number;
  resume: string; // ex. "2 × Carré Or"
}

export interface Reservation {
  reservationId: string;
  evenementId: string;
  devis: Devis;
  expireA: string; // ISO 8601 : fin du blocage des places (décidée par le serveur)
}

// --- Paiement ---

export type MoyenPaiementId = "orange" | "wave" | "mtn" | "moov" | "carte";

export interface MoyenPaiement {
  id: MoyenPaiementId;
  libelle: string;
  detail?: string; // ex. "Confirmation par code USSD"
  abreviation: string; // texte du pictogramme (logo officiel non fourni)
  mobileMoney: boolean; // faux : « Autres moyens » (carte)
}

// Statuts possibles côté serveur. Seul "confirme" a un écran dans ce parcours ;
// les écrans d'attente, de refus, « à vérifier » et d'expiration (B7 à B10 du
// design) sont pris en charge par un autre développeur.
export type StatutCommande =
  | "confirme"
  | "attente"
  | "refuse"
  | "averifier"
  | "expire";

export interface Commande {
  reference: string; // ex. "EVX-8K42-P1"
  statut: StatutCommande;
  evenementId: string;
  resume: string; // ex. "2 × Carré Or"
  montant: number;
  moyenLibelle: string; // ex. "Orange Money"
  recuEnvoyePar: "sms";
}
