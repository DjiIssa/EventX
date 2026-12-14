/**
 * DONNÉES DE DÉMONSTRATION des billets détenus (onglet « Billets »). Rien ici
 * n'est réel (noms, codes, jetons QR). À supprimer avec le drapeau
 * DONNEES_DEMONSTRATION_ACTIVES le jour de l'intégration de l'API. Voir aussi
 * donnees/demonstration.ts.
 */

import { dansJours } from "@/donnees/demonstration";
import { avecCouleurPhoto } from "@/lib/photosLocales";
import type { GroupeBillets } from "@eventx/shared/types/billets";

// Mettre à false pour voir les états « aucun billet » et « visiteur » sans
// rien supprimer ; les achats simulés de la session s'ajoutent toujours.
export const BILLETS_DEMO_PRESENTS = true;

export const NUMERO_DEMO = "+225 07 58 42 19 03";
export const TITULAIRE_DEMO = "Aya Koné";

const DIDI_B = avecCouleurPhoto({
  id: "didi-b-mood-tour",
  titre: "Didi B Au Mood Tour Abidjan",
  dateDebut: dansJours(5, 20),
  ouverturePortes: dansJours(5, 18, 30),
  lieuNom: "Palais des Sports",
  lieuQuartier: "Treichville",
  couleurAmbiance: "#B8860B",
});

const GAZO = avecCouleurPhoto({
  id: "gazo-abidjan",
  titre: "Gazo en concert",
  dateDebut: dansJours(8, 21),
  ouverturePortes: dansJours(8, 19),
  lieuNom: "Hôtel Ivoire",
  lieuQuartier: "Cocody",
  couleurAmbiance: "#52525B",
});

function billet(
  id: string,
  code: string,
  categorie: string,
  porte: string,
) {
  // Faux jeton : en vrai, il est signé par le serveur (HMAC/Ed25519) et le
  // scanner le vérifie auprès du serveur. Ne prouve rien côté mobile.
  return {
    id,
    code,
    categorie,
    porte,
    titulaire: TITULAIRE_DEMO,
    jetonQr: `DEMO.${code}.signature-simulee`,
  };
}

export const GROUPES_DEMO: GroupeBillets[] = [
  {
    commande: "CMD-7Q4M2K81",
    evenement: DIDI_B,
    resume: "1 × Carré Or",
    statut: "valide",
    billets: [billet("b1", "EVX-8K42-P1-01", "Carré Or", "B")],
  },
  {
    commande: "CMD-6G4Z0V27",
    evenement: GAZO,
    resume: "2 × Fosse debout",
    statut: "valide",
    billets: [
      billet("b8", "EVX-6G4Z-FD-01", "Fosse debout", "C"),
      billet("b9", "EVX-6G4Z-FD-02", "Fosse debout", "C"),
    ],
  },
  {
    commande: "CMD-1A2B3C4D",
    evenement: {
      id: "festival-akwaba-j2",
      titre: "Festival Akwaba · Jour 2",
      dateDebut: "2026-09-26T19:00:00Z",
      ouverturePortes: "2026-09-26T17:30:00Z",
      lieuNom: "Parc des Expositions",
      lieuQuartier: "Port-Bouët",
      couleurAmbiance: "#7C3AED",
    },
    resume: "2 billets · Pelouse",
    statut: "utilise",
    detailScan: "Scannés à 20:41 et 20:42 · Porte A",
    billets: [billet("b5", "EVX-1A2B-PE-01", "Pelouse", "A")],
  },
  {
    commande: "CMD-9Z8Y7X6W",
    evenement: {
      id: "stand-up-hotel-ivoire",
      titre: "Stand-up à l'Hôtel Ivoire",
      dateDebut: "2026-09-11T20:00:00Z",
      ouverturePortes: "2026-09-11T19:00:00Z",
      lieuNom: "Hôtel Ivoire",
      lieuQuartier: "Cocody",
      couleurAmbiance: "#BE185D",
    },
    resume: "1 billet",
    statut: "annule",
    billets: [billet("b6", "EVX-9Z8Y-SU-01", "Standard", "A")],
  },
  {
    commande: "CMD-5E6F7G8H",
    evenement: {
      id: "asec-stella",
      titre: "ASEC Mimosas VS Stella",
      dateDebut: "2026-08-23T16:00:00Z",
      ouverturePortes: "2026-08-23T14:00:00Z",
      lieuNom: "Stade Félix Houphouët-Boigny",
      lieuQuartier: "Plateau",
      couleurAmbiance: "#15803D",
    },
    resume: "1 billet · Tribune",
    statut: "non-utilise",
    billets: [billet("b7", "EVX-5E6F-TR-01", "Tribune", "C")],
  },
];
