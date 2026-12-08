/**
 * Règles du formulaire de création d'événement (2026-12-08). Validation
 * côté app = confort seulement : le serveur revalidera tout.
 *
 * Heures : comme le reste de l'app, une date est un ISO UTC qui se lit à
 * l'heure d'Abidjan (UTC+0). Les sélecteurs natifs, eux, travaillent à
 * l'heure du téléphone : l'écran échange donc des « parties » (année, mois,
 * jour, heures, minutes) avec eux, jamais un objet Date tel quel. Sinon, un
 * téléphone réglé sur Paris décalerait l'événement d'une heure.
 */
import type { BrouillonEvenement, ErreurBrouillon } from "../types/creation";
import type { Evenement } from "../types/evenement";

export const TITRE_MIN = 3;
export const TITRE_MAX = 80;
export const DESCRIPTION_MAX = 2000;
export const CAPACITE_MAX = 100_000;

const MS_PAR_MINUTE = 60 * 1000;
const MS_PAR_HEURE = 60 * MS_PAR_MINUTE;
// Durée proposée par défaut entre le début et la fin
const DUREE_PAR_DEFAUT_MS = 2 * MS_PAR_HEURE;

export interface PartiesDate {
  annee: number;
  mois: number; // 0 à 11, comme Date
  jour: number;
  heures: number;
  minutes: number;
}

export function partiesDe(iso: string): PartiesDate {
  const date = new Date(iso);
  return {
    annee: date.getUTCFullYear(),
    mois: date.getUTCMonth(),
    jour: date.getUTCDate(),
    heures: date.getUTCHours(),
    minutes: date.getUTCMinutes(),
  };
}

export function isoDepuisParties(p: PartiesDate): string {
  return new Date(Date.UTC(p.annee, p.mois, p.jour, p.heures, p.minutes)).toISOString();
}

// Change le jour sans toucher à l'heure
export function remplacerJour(iso: string, annee: number, mois: number, jour: number): string {
  return isoDepuisParties({ ...partiesDe(iso), annee, mois, jour });
}

// Change l'heure sans toucher au jour
export function remplacerHeure(iso: string, heures: number, minutes: number): string {
  return isoDepuisParties({ ...partiesDe(iso), heures, minutes });
}

/**
 * Formulaire vierge : début à l'heure pile suivante (au moins une heure
 * devant), fin deux heures plus tard, public, capacité illimitée.
 */
export function brouillonVierge(maintenant: Date = new Date()): BrouillonEvenement {
  const debut = new Date(maintenant.getTime() + MS_PAR_HEURE);
  debut.setUTCMinutes(0, 0, 0);
  if (debut.getTime() - maintenant.getTime() < MS_PAR_HEURE) {
    debut.setTime(debut.getTime() + MS_PAR_HEURE);
  }
  return {
    titre: "",
    dateDebut: debut.toISOString(),
    dateFin: new Date(debut.getTime() + DUREE_PAR_DEFAUT_MS).toISOString(),
    lieu: null,
    description: "",
    categorie: null,
    visibilite: "public",
    capacite: null,
  };
}

/**
 * Nouveau début : la fin suit en gardant la même durée (comme un agenda),
 * pour qu'avancer l'événement d'un jour ne le rende pas invalide.
 */
export function deplacerDebut(brouillon: BrouillonEvenement, nouveauDebut: string): BrouillonEvenement {
  const duree = Date.parse(brouillon.dateFin) - Date.parse(brouillon.dateDebut);
  const dureeGardee = duree > 0 ? duree : DUREE_PAR_DEFAUT_MS;
  return {
    ...brouillon,
    dateDebut: nouveauDebut,
    dateFin: new Date(Date.parse(nouveauDebut) + dureeGardee).toISOString(),
  };
}

/** Toutes les erreurs, dans l'ordre du formulaire. Vide : on peut créer. */
export function erreursBrouillon(
  brouillon: BrouillonEvenement,
  maintenant: Date = new Date(),
): ErreurBrouillon[] {
  const erreurs: ErreurBrouillon[] = [];
  const titre = brouillon.titre.trim();

  if (titre.length < TITRE_MIN) {
    erreurs.push({ champ: "titre", message: "Donne un nom à ton événement." });
  } else if (titre.length > TITRE_MAX) {
    erreurs.push({ champ: "titre", message: `Le nom ne doit pas dépasser ${TITRE_MAX} caractères.` });
  }

  const debut = Date.parse(brouillon.dateDebut);
  const fin = Date.parse(brouillon.dateFin);
  if (Number.isNaN(debut) || Number.isNaN(fin)) {
    erreurs.push({ champ: "dates", message: "Choisis le début et la fin." });
  } else if (debut <= maintenant.getTime()) {
    erreurs.push({ champ: "dates", message: "Le début doit être dans le futur." });
  } else if (fin <= debut) {
    erreurs.push({ champ: "dates", message: "La fin doit être après le début." });
  }

  if (!brouillon.lieu) {
    erreurs.push({ champ: "lieu", message: "Choisis un lieu." });
  }

  if (brouillon.description.length > DESCRIPTION_MAX) {
    erreurs.push({
      champ: "description",
      message: `La description ne doit pas dépasser ${DESCRIPTION_MAX} caractères.`,
    });
  }

  if (!brouillon.categorie) {
    erreurs.push({ champ: "categorie", message: "Choisis une catégorie." });
  }

  const capacite = brouillon.capacite;
  if (capacite !== null && (!Number.isInteger(capacite) || capacite < 1 || capacite > CAPACITE_MAX)) {
    erreurs.push({
      champ: "capacite",
      message: `La capacité doit être un nombre entre 1 et ${CAPACITE_MAX.toLocaleString("fr-FR")}.`,
    });
  }

  return erreurs;
}

/** Remet un événement créé dans le formulaire (modification). */
export function brouillonDepuisEvenement(evenement: Evenement): BrouillonEvenement | null {
  const creation = evenement.creation;
  if (!creation) return null;
  return {
    titre: evenement.titre,
    dateDebut: evenement.dateDebut,
    dateFin: creation.dateFin,
    lieu: evenement.lieu,
    description: evenement.description,
    categorie: evenement.categorie,
    visibilite: creation.visibilite,
    capacite: creation.capacite,
    affiche: typeof evenement.affiche === "string" ? evenement.affiche : undefined,
  };
}

// "Illimitée" ou "120 places"
export function libelleCapacite(capacite: number | null): string {
  if (capacite === null) return "Illimitée";
  return `${capacite.toLocaleString("fr-FR")} place${capacite > 1 ? "s" : ""}`;
}

/**
 * Un événement créé n'apparaît dans les listes publiques (Accueil,
 * Découvrir, Recherche) qu'une fois public ET validé par l'équipe. Les
 * événements de la vitrine (sans `creation`) y sont toujours.
 */
export function estVisiblePubliquement(evenement: Evenement): boolean {
  const creation = evenement.creation;
  if (!creation) return true;
  return creation.visibilite === "public" && creation.statut === "publie";
}

/** Libellé court du statut, pour l'organisateur. */
export function libelleStatut(evenement: Evenement): string | null {
  const creation = evenement.creation;
  if (!creation) return null;
  if (creation.statut === "refuse") return "Refusé";
  if (creation.statut === "en_attente") return "En attente de vérification";
  return creation.visibilite === "prive" ? "Privé · en ligne" : "En ligne";
}
