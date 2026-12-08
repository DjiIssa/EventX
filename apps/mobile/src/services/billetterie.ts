/**
 * Billetterie : offre, plan de salle, devis, blocage des places et paiement.
 *
 * SIMULATION : aucune API de billetterie ni de paiement n'existe. Ce module
 * imite les réponses du serveur à partir de donnees/demonstration.ts, pour que
 * les écrans soient développés contre les bonnes signatures. Le jour de
 * l'intégration, seul ce fichier change. Rappels de sécurité : prix, frais,
 * total, blocage des places et statut du paiement sont décidés par le serveur ;
 * un paiement n'est jamais « confirmé » côté mobile.
 */
import { DONNEES_DEMONSTRATION_ACTIVES } from "@/constants/fonctionnalites";
import { OFFRES_DEMO } from "@/donnees/demonstration";
import { nombreDeBillets } from "@eventx/shared/utils/panier";
import { enregistrerAchat } from "@/services/mesBillets";
import type {
  Commande,
  Devis,
  MoyenPaiement,
  MoyenPaiementId,
  OffreBilletterie,
  Panier,
  Reservation,
} from "@eventx/shared/types/billetterie";

const LATENCE_MS = 500;
const DUREE_BLOCAGE_MS = 10 * 60 * 1000; // exemple : le serveur fixe la vraie durée
const TAUX_FRAIS_SERVICE = 0.03; // exemple : barème décidé côté serveur

function attendre(signal?: AbortSignal, duree = LATENCE_MS): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Error("Annulé"));
    const minuteur = setTimeout(resolve, duree);
    signal?.addEventListener("abort", () => {
      clearTimeout(minuteur);
      reject(new Error("Annulé"));
    });
  });
}

function verifierDisponible() {
  if (!DONNEES_DEMONSTRATION_ACTIVES) {
    throw new Error("Billetterie indisponible : API non branchée");
  }
}

export async function recupererOffre(
  evenementId: string,
): Promise<OffreBilletterie | null> {
  verifierDisponible();
  await attendre();
  return OFFRES_DEMO[evenementId] ?? null;
}

// Devis « frais compris » : le total est connu dès le choix des billets
export async function calculerDevis(panier: Panier): Promise<Devis> {
  verifierDisponible();
  await attendre(undefined, 150);

  const offre = OFFRES_DEMO[panier.evenementId];
  const lignes: Devis["lignes"] = [];

  for (const [categorieId, quantite] of Object.entries(panier.quantites)) {
    const categorie = offre?.categories.find((c) => c.id === categorieId);
    if (categorie && quantite > 0) {
      lignes.push({
        libelle: `${quantite} × ${categorie.nom}`,
        montant: categorie.prix * quantite,
      });
    }
  }

  const sousTotal = lignes.reduce((somme, ligne) => somme + ligne.montant, 0);
  const fraisService = Math.round(sousTotal * TAUX_FRAIS_SERVICE);
  return {
    lignes,
    fraisService,
    total: sousTotal + fraisService,
    quantiteBillets: nombreDeBillets(panier),
    resume: lignes.map((ligne) => ligne.libelle).join(" · "),
  };
}

// Réservations en mémoire (simulation du blocage serveur)
const reservations = new Map<string, Reservation>();
const paniersReserves = new Map<string, Panier>();
const commandes = new Map<string, Commande>();
// Une réservation ne se paie qu'une fois : un second appel (double tap, rejeu)
// renvoie la même commande, comme une clé d'idempotence côté serveur.
const commandeParReservation = new Map<string, Commande>();

/** Bloque les places : démarre une seule fois, au tap sur « Continuer ». */
export async function bloquerPlaces(panier: Panier): Promise<Reservation> {
  verifierDisponible();
  const devis = await calculerDevis(panier);
  await attendre();
  const reservation: Reservation = {
    reservationId: `RES-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    evenementId: panier.evenementId,
    devis,
    expireA: new Date(Date.now() + DUREE_BLOCAGE_MS).toISOString(),
  };
  reservations.set(reservation.reservationId, reservation);
  paniersReserves.set(reservation.reservationId, panier);
  return reservation;
}

export async function recupererReservation(
  reservationId: string,
): Promise<Reservation | null> {
  verifierDisponible();
  await attendre(undefined, 150);
  return reservations.get(reservationId) ?? null;
}

export function recupererMoyensPaiement(): MoyenPaiement[] {
  return [
    { id: "orange", libelle: "Orange Money", abreviation: "OM", mobileMoney: true },
    { id: "wave", libelle: "Wave", abreviation: "W", mobileMoney: true },
    {
      id: "mtn",
      libelle: "MTN MoMo",
      detail: "Confirmation par code USSD",
      abreviation: "MoMo",
      mobileMoney: true,
    },
    { id: "moov", libelle: "Moov Money", abreviation: "Moov", mobileMoney: true },
    { id: "carte", libelle: "Carte bancaire", abreviation: "▭", mobileMoney: false },
  ];
}

/**
 * Lance le paiement. Simulation : toujours confirmé. En vrai, le serveur
 * répond « attente » puis confirme par webhook signé du fournisseur ; les
 * autres statuts ont leurs écrans (B7 à B10 du design).
 */
export async function payer(
  reservationId: string,
  moyen: MoyenPaiementId,
  _numeroADebiter: string,
  signal?: AbortSignal,
): Promise<Commande> {
  verifierDisponible();
  const dejaPayee = commandeParReservation.get(reservationId);
  if (dejaPayee) return dejaPayee;
  await attendre(signal, 1500);
  // Réévalué après l'attente : un autre appel a pu aboutir entre-temps
  const entretemps = commandeParReservation.get(reservationId);
  if (entretemps) return entretemps;

  const reservation = reservations.get(reservationId);
  if (!reservation) throw new Error("Réservation introuvable ou expirée");

  const libelle =
    recupererMoyensPaiement().find((m) => m.id === moyen)?.libelle ?? "Paiement";
  const commande: Commande = {
    reference: `EVX-${Math.random().toString(36).slice(2, 6).toUpperCase()}-P1`,
    statut: "confirme",
    evenementId: reservation.evenementId,
    resume: reservation.devis.resume,
    montant: reservation.devis.total,
    moyenLibelle: libelle,
    recuEnvoyePar: "sms",
  };
  commandes.set(commande.reference, commande);
  commandeParReservation.set(reservationId, commande);
  // Simulation : les billets achetés apparaissent dans l'onglet « Billets »
  const panier = paniersReserves.get(reservationId);
  if (panier) enregistrerAchat(commande.reference, panier);
  return commande;
}

// La confirmation est relue auprès du serveur (jamais passée par l'écran
// précédent) : on n'affiche « Paiement confirmé » que sur statut serveur.
export async function recupererCommande(reference: string): Promise<Commande | null> {
  verifierDisponible();
  await attendre(undefined, 150);
  return commandes.get(reference) ?? null;
}

// Numéro connu du compte, pré-rempli au paiement. SIMULATION : viendra de la
// session (profil renvoyé par l'API), jamais saisi en dur dans l'app.
export function recupererNumeroPaiementDemo(): string {
  return "+225 07 58 42 19 03";
}
