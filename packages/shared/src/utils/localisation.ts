/**
 * Localisation choisie par l'acheteur (feuille Localisation, en-tête de
 * l'Accueil, Découvrir) : un pays, puis une ville de ce pays ou « Tout ».
 * Fonctions pures, sans React Native.
 *
 * Tous les pays du monde sont proposés (ambition mondiale). Une ville n'est
 * proposée que si EventX la distingue : sans ville, un pays affiche « Tout »
 * (tous ses événements). Le panneau admin ajoutera les villes quand il y aura
 * assez de données sur elles (décision du 2026-12-07) : jamais de liste de
 * villes inventée ici.
 */
import { PAYS, type CodePays } from "../donnees/pays";
import type { Evenement } from "../types/evenement";

export interface Localisation {
  pays: CodePays;
  ville: string | null; // null : « Tout » le pays
}

// Villes distinguées, par pays. Liste fixe tant que l'API (panneau admin) ne
// les fournit pas.
export const VILLES_PAR_PAYS: Partial<Record<CodePays, readonly string[]>> = {
  CI: ["Abidjan", "Bouaké", "Yamoussoukro", "San-Pédro", "Korhogo", "Daloa"],
};

export const LOCALISATION_PAR_DEFAUT: Localisation = { pays: "CI", ville: "Abidjan" };

const NOMS_PAYS = new Map<string, string>(PAYS.map((pays) => [pays.code, pays.nom]));

export function estCodePays(valeur: unknown): valeur is CodePays {
  return typeof valeur === "string" && NOMS_PAYS.has(valeur);
}

export function nomPays(code: CodePays): string {
  return NOMS_PAYS.get(code) ?? code;
}

export function villesDuPays(code: CodePays): readonly string[] {
  return VILLES_PAR_PAYS[code] ?? [];
}

/** Nom affiché : la ville, ou le pays entier quand « Tout » est choisi. */
export function libelleLocalisation(localisation: Localisation): string {
  return localisation.ville ?? nomPays(localisation.pays);
}

/** Les pays où EventX distingue des villes d'abord, puis tous les autres. */
export function paysOrdonnes(): { code: CodePays; nom: string }[] {
  const enAvant = PAYS.filter((pays) => villesDuPays(pays.code).length > 0);
  const autres = PAYS.filter((pays) => villesDuPays(pays.code).length === 0);
  return [...enAvant, ...autres];
}

export function estDansLocalisation(evenement: Evenement, localisation: Localisation): boolean {
  if (evenement.lieu.pays !== localisation.pays) return false;
  return localisation.ville === null || evenement.lieu.ville === localisation.ville;
}

/**
 * Localisation relue sur le téléphone : gardée seulement si elle existe
 * toujours (pays connu, ville encore proposée pour ce pays). Sinon null.
 */
export function lireLocalisationValide(valeur: unknown): Localisation | null {
  if (typeof valeur !== "object" || valeur === null) return null;
  const { pays, ville } = valeur as { pays?: unknown; ville?: unknown };
  if (!estCodePays(pays)) return null;
  if (ville === null) return { pays, ville: null };
  if (typeof ville === "string" && villesDuPays(pays).includes(ville)) return { pays, ville };
  return null;
}
