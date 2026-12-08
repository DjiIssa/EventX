/**
 * Date choisie dans l'en-tête de l'Accueil (feuille Date) : calcul du
 * calendrier et filtre des événements. Fonctions pures, sans React Native.
 *
 * Un jour s'écrit « AAAA-MM-JJ », compté en UTC comme toutes les dates de
 * l'app (lib/format.ts ; Abidjan est à UTC+0 toute l'année).
 */
import type { Evenement } from "../types/evenement";

export type Jour = string; // « AAAA-MM-JJ »

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;

// Événements proposés quand rien n'a lieu à partir du jour choisi
const MAX_PROCHES = 6;

export function jourDe(date: Date): Jour {
  return date.toISOString().slice(0, 10);
}

function dateDuJour(jour: Jour): Date {
  return new Date(`${jour}T00:00:00Z`);
}

export function ajouterJours(jour: Jour, nombre: number): Jour {
  return jourDe(new Date(dateDuJour(jour).getTime() + nombre * MS_PAR_JOUR));
}

/** Mois (de 0 à 11) et année d'un jour : le mois que le calendrier affiche. */
export function moisDuJour(jour: Jour): { annee: number; mois: number } {
  const date = dateDuJour(jour);
  return { annee: date.getUTCFullYear(), mois: date.getUTCMonth() };
}

/** Numéro du jour dans le mois (1 à 31). */
export function numeroDuJour(jour: Jour): number {
  return dateDuJour(jour).getUTCDate();
}

/**
 * Cases d'un mois (mois de 0 à 11), semaine commençant le lundi : null pour
 * les cases vides avant le 1er et après le dernier jour. Toujours un multiple
 * de 7, pour former des rangées complètes.
 */
export function grilleMois(annee: number, mois: number): (Jour | null)[] {
  const premier = new Date(Date.UTC(annee, mois, 1));
  const nombreJours = new Date(Date.UTC(annee, mois + 1, 0)).getUTCDate();
  const videsAvant = (premier.getUTCDay() + 6) % 7; // lundi = 0 … dimanche = 6
  const cases: (Jour | null)[] = Array.from({ length: videsAvant }, () => null);
  for (let numero = 1; numero <= nombreJours; numero++) {
    cases.push(jourDe(new Date(Date.UTC(annee, mois, numero))));
  }
  while (cases.length % 7 !== 0) cases.push(null);
  return cases;
}

/** Mois décalé de `nombre` mois (négatif pour reculer). */
export function decalerMois(annee: number, mois: number, nombre: number) {
  const date = new Date(Date.UTC(annee, mois + nombre, 1));
  return { annee: date.getUTCFullYear(), mois: date.getUTCMonth() };
}

/**
 * Premier jour d'un week-end (vendredi, comme « Ce week-end » de l'Accueil) :
 * celui en cours ou le prochain si `semaines` vaut 0, le suivant pour 1.
 * Un week-end déjà commencé part d'aujourd'hui.
 */
export function debutWeekEnd(maintenant: Date, semaines = 0): Jour {
  const aujourdhui = jourDe(maintenant);
  const jourSemaine = maintenant.getUTCDay(); // dimanche = 0 … samedi = 6
  const dansLeWeekEnd = jourSemaine === 5 || jourSemaine === 6 || jourSemaine === 0;
  const vendredi = dansLeWeekEnd ? aujourdhui : ajouterJours(aujourdhui, 5 - jourSemaine);
  if (semaines === 0) return vendredi;
  // Week-end suivant : toujours un vendredi, même si celui en cours a commencé
  const vendrediCourant = ajouterJours(aujourdhui, -((jourSemaine + 2) % 7));
  return ajouterJours(dansLeWeekEnd ? vendrediCourant : vendredi, 7 * semaines);
}

/**
 * Événements qui ont lieu à partir du jour choisi. S'il n'y en a aucun, les
 * plus proches de ce jour (avant ou après), pour ne jamais laisser l'écran
 * vide quand des événements existent : `approximatif` le signale. Les
 * événements reçus et rendus sont triés du plus proche au plus lointain.
 */
export function evenementsAPartirDe(
  evenements: Evenement[],
  jour: Jour,
): { evenements: Evenement[]; approximatif: boolean } {
  const exacts = evenements.filter((evenement) => jourDe(new Date(evenement.dateDebut)) >= jour);
  if (exacts.length > 0 || evenements.length === 0) {
    return { evenements: exacts, approximatif: false };
  }
  const reference = dateDuJour(jour).getTime();
  const ecart = (evenement: Evenement) =>
    Math.abs(new Date(evenement.dateDebut).getTime() - reference);
  const proches = [...evenements]
    .sort((a, b) => ecart(a) - ecart(b))
    .slice(0, MAX_PROCHES)
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut));
  return { evenements: proches, approximatif: true };
}
