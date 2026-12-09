/**
 * Règles d'affichage dérivées d'un événement. Uniquement de la présentation :
 * places restantes et prix viennent du serveur, l'app ne les décide jamais.
 */
import { formaterMontant } from "./format";
import type { Coordonnees, Evenement, Lieu } from "../types/evenement";

// Seuil à partir duquel la rareté est signalée (fraction des places restantes).
// Décision produit du 2026-12-08 : 10 %, et seulement si la capacité est limitée.
export const SEUIL_PRESQUE_COMPLET = 0.1;

export function estComplet(evenement: Evenement): boolean {
  return evenement.placesRestantes <= 0;
}

/**
 * Rareté factuelle, jamais fabriquée : vrai quand la capacité est limitée
 * (`placesTotales` > 0 ; 0 = illimitée, cas d'un événement créé sans limite)
 * et qu'il ne reste plus que 10 % des places au plus, dont au moins une.
 * Avec 15 %, une salle de 7 000 places affichait « Plus que 964 places » :
 * un chiffre qui n'a rien de rare.
 */
export function estPresqueComplet(evenement: Evenement): boolean {
  if (estComplet(evenement) || evenement.placesTotales <= 0) return false;
  return evenement.placesRestantes / evenement.placesTotales <= SEUIL_PRESQUE_COMPLET;
}

// Pourcentage de places vendues, arrondi à l'entier (0 à 100)
export function tauxRemplissage(evenement: Evenement): number {
  if (evenement.placesTotales <= 0) return 0;
  const vendues = evenement.placesTotales - evenement.placesRestantes;
  return Math.round((vendues / evenement.placesTotales) * 100);
}

// "10 000" ou "Gratuit" (à compléter de "FCFA" par l'écran)
export function libellePrix(evenement: Evenement): string {
  return evenement.prixMinimum === 0 ? "Gratuit" : formaterMontant(evenement.prixMinimum);
}

/**
 * Position du lieu si elle est exploitable, sinon `null` : l'écran montre
 * alors l'adresse sans carte, plutôt qu'un point au mauvais endroit. Le
 * (0, 0), au large du Gabon, est la valeur par défaut typique d'un champ mal
 * rempli : on le refuse aussi.
 */
export function coordonneesLieu(lieu: Lieu): Coordonnees | null {
  const position = lieu.coordonnees;
  if (!position) return null;
  const { latitude, longitude } = position;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  if (latitude === 0 && longitude === 0) return null;
  return position;
}

export interface GroupeJour {
  cle: string; // jour UTC, "2026-11-24"
  dateIso: string; // date du premier événement du jour (pour l'en-tête)
  evenements: Evenement[];
}

/**
 * Regroupe les événements par jour (UTC, comme tout l'affichage des dates),
 * dans l'ordre chronologique : « Sélectionné pour vous » de l'Accueil.
 */
export function grouperParJour(evenements: Evenement[]): GroupeJour[] {
  const tries = [...evenements].sort(
    (a, b) => new Date(a.dateDebut).getTime() - new Date(b.dateDebut).getTime(),
  );
  const groupes: GroupeJour[] = [];
  for (const evenement of tries) {
    // toISOString : jour UTC, même si le serveur envoie un décalage (+01:00)
    const cle = new Date(evenement.dateDebut).toISOString().slice(0, 10);
    const dernier = groupes.at(-1);
    if (dernier?.cle === cle) dernier.evenements.push(evenement);
    else groupes.push({ cle, dateIso: evenement.dateDebut, evenements: [evenement] });
  }
  return groupes;
}

// Lien d'itinéraire universel (app Google Maps si installée, sinon navigateur) :
// la position exacte si on l'a, sinon une recherche par adresse
export function lienItineraire(lieu: Lieu): string {
  const position = coordonneesLieu(lieu);
  const destination = position
    ? `${position.latitude},${position.longitude}`
    : `${lieu.nom}, ${lieu.quartier}, ${lieu.ville}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
}
